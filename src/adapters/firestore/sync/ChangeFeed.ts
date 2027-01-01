import {
  type CollectionReference,
  type DocumentData,
  onSnapshot,
  type QueryDocumentSnapshot,
  type QuerySnapshot,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import { toSyncFailure } from '@/adapters/firestore/documents/firestoreErrors';
import type { AppError } from '@/core/shared/errors';
import type { ChangeFeedInterface, SyncMark, SyncMarksInterface } from './interface';

const FULL_READ_EVERY_MS = 30 * 24 * 3600 * 1000;
const MAX_FOLLOWED = 20;

type StoredDocument = QueryDocumentSnapshot<DocumentData>;

export class ChangeFeed implements ChangeFeedInterface {
  readonly #source: CollectionReference;
  readonly #marks: SyncMarksInterface;
  readonly #now: () => Date;
  readonly #onChange: (documents: StoredDocument[]) => void;
  readonly #onError: (error: AppError) => void;
  #local: StoredDocument[] | null = null;
  #confirmed = false;
  #stopLocal = () => {};
  #stopServer = () => {};

  constructor(
    source: CollectionReference,
    marks: SyncMarksInterface,
    now: () => Date,
    onChange: (documents: StoredDocument[]) => void,
    onError: (error: AppError) => void,
  ) {
    this.#source = source;
    this.#marks = marks;
    this.#now = now;
    this.#onChange = onChange;
    this.#onError = onError;
  }

  start(): void {
    this.#stopLocal = onSnapshot(
      this.#source,
      { source: 'cache' },
      ({ docs }) => {
        const opening = this.#local === null;
        const mark = opening ? this.#knownMark(docs.length) : null;
        this.#local = docs;
        // Même ancien, un repère dit que l'appareil a déjà tout reçu : on l'affiche, puis on relit.
        this.#confirmed ||= mark !== null;
        if (docs.length > 0 || this.#confirmed) {
          this.#announce();
        }
        if (opening) {
          this.#follow(mark && this.#isRecent(mark) ? mark : null);
        }
      },
      (error) => this.#onError(toSyncFailure(error).error),
    );
  }

  stop(): void {
    this.#stopLocal();
    this.#stopServer();
  }

  #announce() {
    this.#onChange(this.#local ?? []);
  }

  /** Repère de la dernière lecture, si l'appareil a encore tout ce qu'il avait reçu. */
  #knownMark(cachedCount: number): SyncMark | null {
    const mark = this.#marks.read(this.#source.path);
    return mark && cachedCount >= mark.count ? mark : null;
  }

  #isRecent({ completeAt }: SyncMark): boolean {
    return this.#now().getTime() - completeAt < FULL_READ_EVERY_MS;
  }

  #follow(mark: SyncMark | null) {
    this.#stopServer();
    const changes = mark
      ? query(this.#source, where('updatedAt', '>', new Timestamp(mark.seconds, mark.nanoseconds)))
      : this.#source;
    this.#stopServer = onSnapshot(
      changes,
      { includeMetadataChanges: true },
      (snapshot) => this.#receive(snapshot, mark),
      (error) => this.#onError(toSyncFailure(error).error),
    );
  }

  #receive(snapshot: QuerySnapshot, from: SyncMark | null) {
    if (snapshot.metadata.fromCache) {
      return;
    }
    const first = !this.#confirmed;
    this.#confirmed = true;
    if (first && snapshot.empty && this.#local?.length === 0) {
      this.#announce();
    }
    if (snapshot.metadata.hasPendingWrites) {
      return;
    }
    const mark = this.#markAfter(snapshot, from);
    this.#marks.save(this.#source.path, mark);
    if (snapshot.size > MAX_FOLLOWED) {
      this.#follow(mark);
    }
  }

  #markAfter({ docs, size }: QuerySnapshot, from: SyncMark | null): SyncMark {
    const start = new Timestamp(from?.seconds ?? 0, from?.nanoseconds ?? 0);
    const { seconds, nanoseconds } = docs
      .map((document): unknown => document.get('updatedAt'))
      .filter((date) => date instanceof Timestamp)
      .reduce((latest, date) => (date.valueOf() > latest.valueOf() ? date : latest), start);
    const known = (this.#local ?? []).filter(({ metadata }) => !metadata.hasPendingWrites).length;
    return {
      seconds,
      nanoseconds,
      count: Math.max(size, known),
      completeAt: from?.completeAt ?? this.#now().getTime(),
    };
  }
}
