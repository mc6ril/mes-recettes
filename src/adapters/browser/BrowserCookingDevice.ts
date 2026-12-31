import type { CookingDeviceInterface } from '@/core/domain/device/interface';

const BEEPS = [0, 0.35, 0.7];

const beep = () => {
  const audio = new AudioContext();
  for (const delay of BEEPS) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0.25, audio.currentTime + delay);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + delay + 0.25);
    tone.connect(volume).connect(audio.destination);
    tone.start(audio.currentTime + delay);
    tone.stop(audio.currentTime + delay + 0.26);
  }
  setTimeout(() => void audio.close(), 1500);
};

export class BrowserCookingDevice implements CookingDeviceInterface {
  keepAwake(): () => void {
    let active = true;
    let lock: WakeLockSentinel | null = null;
    // Le navigateur rend la main quand l'onglet passe à l'arrière-plan : on redemande au retour.
    const request = async () => {
      if (!active || document.visibilityState !== 'visible' || !('wakeLock' in navigator)) {
        return;
      }
      try {
        lock = await navigator.wakeLock.request('screen');
        if (!active) {
          void lock.release();
        }
      } catch {
        // Refusé (batterie faible) : l'écran s'éteindra comme d'habitude.
      }
    };
    const onVisible = () => void request();
    document.addEventListener('visibilitychange', onVisible);
    void request();
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => {});
    };
  }

  ring(): void {
    try {
      navigator.vibrate?.([200, 100, 200]);
      beep();
    } catch {
      // Son bloqué par le navigateur : le minuteur terminé reste visible à l'écran.
    }
  }
}
