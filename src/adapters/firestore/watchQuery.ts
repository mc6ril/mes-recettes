import { type DocumentData, onSnapshot, type Query, type QueryDocumentSnapshot } from 'firebase/firestore';
import type { AppError } from '@/core/shared/errors';
import { toSyncFailure } from './firestoreErrors';

/**
 * Écoute une requête en temps réel. Un résultat vide venu du seul cache n'est pas annoncé : sur un
 * nouvel appareil, il veut dire « pas encore chargé », pas « rien ».
 */
export const watchQuery = <T>(
  query: Query,
  read: (document: QueryDocumentSnapshot<DocumentData>) => T,
  onChange: (items: T[]) => void,
  onError: (error: AppError) => void,
): (() => void) =>
  onSnapshot(
    query,
    { includeMetadataChanges: true },
    (snapshot) => {
      const waiting = snapshot.empty && snapshot.metadata.fromCache;
      const onlyMetadata = snapshot.docChanges().length === 0 && !snapshot.empty;
      if (!waiting && !onlyMetadata) {
        onChange(snapshot.docs.map(read));
      }
    },
    (error) => onError(toSyncFailure(error).error),
  );
