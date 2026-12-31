import { fail, ok, type Result } from '@/core/shared/errors';
import { SyncMonitor } from '@/core/store/SyncMonitor';

const pendingWrite = () => {
  let finish: (result: Result<void>) => void = () => {};
  const sending = new Promise<Result<void>>((resolve) => {
    finish = resolve;
  });
  return { sending, finish };
};

describe('suivi des envois', () => {
  it('compte les écritures en attente et prévient à chaque changement', async () => {
    const monitor = new SyncMonitor();
    const seen: number[] = [];
    monitor.subscribe(() => seen.push(monitor.getSnapshot().pending));
    const first = pendingWrite();
    const second = pendingWrite();
    monitor.track(first.sending);
    monitor.track(second.sending);
    first.finish(ok(undefined));
    await first.sending;
    second.finish(ok(undefined));
    await second.sending;
    expect(seen).toEqual([1, 2, 1, 0]);
    expect(monitor.getSnapshot().error).toBeNull();
  });

  it('garde l’erreur d’un envoi refusé jusqu’à ce qu’elle soit lue', async () => {
    const monitor = new SyncMonitor();
    const { sending, finish } = pendingWrite();
    monitor.track(sending);
    finish(fail('sync-pending-writes'));
    await sending;
    expect(monitor.getSnapshot()).toMatchObject({ pending: 0, error: { code: 'sync-pending-writes' } });
    monitor.clearError();
    expect(monitor.getSnapshot().error).toBeNull();
  });

  it('attend la fin des envois, ou abandonne après le délai', async () => {
    const monitor = new SyncMonitor();
    expect(await monitor.flush(0)).toEqual(ok(undefined));
    const { sending, finish } = pendingWrite();
    monitor.track(sending);
    expect(await monitor.flush(1)).toMatchObject({ error: { code: 'sync-pending-writes' } });
    const flushed = monitor.flush(1000);
    finish(ok(undefined));
    expect(await flushed).toEqual(ok(undefined));
  });

  it('ne prévient que si l’état du réseau change', () => {
    const monitor = new SyncMonitor();
    let calls = 0;
    monitor.subscribe(() => {
      calls += 1;
    });
    monitor.setOnline(true);
    monitor.setOnline(false);
    expect(calls).toBe(1);
    expect(monitor.getSnapshot().online).toBe(false);
  });
});
