import { AppInstall } from '@/core/domain/install/AppInstall';
import type { InstallDeviceInterface, InstallPlatform, InstallPrompt } from '@/core/domain/install/interface';

const device = (platform: InstallPlatform, installed = false) => {
  let offer: (prompt: InstallPrompt) => void = () => {};
  let finish: () => void = () => {};
  const port: InstallDeviceInterface = {
    installed: () => installed,
    platform: () => platform,
    onPrompt: (listener) => {
      offer = listener;
    },
    onInstalled: (listener) => {
      finish = listener;
    },
  };
  return { port, offer: (prompt: InstallPrompt) => offer(prompt), finish: () => finish() };
};

it('reconnaît l’app déjà ouverte comme une app', () => {
  expect(new AppInstall(device('ios', true).port).getSnapshot()).toBe('installed');
});

it('sans proposition du navigateur, donne la marche à suivre de l’appareil', () => {
  expect(new AppInstall(device('ios').port).getSnapshot()).toBe('iosSteps');
  expect(new AppInstall(device('macSafari').port).getSnapshot()).toBe('macSafariSteps');
  expect(new AppInstall(device('other').port).getSnapshot()).toBe('browserSteps');
});

it('devient installable dès que le navigateur le propose, et prévient l’écran', () => {
  const { port, offer } = device('other');
  const install = new AppInstall(port);
  const listener = vi.fn();
  install.subscribe(listener);
  offer(async () => 'accepted');
  expect(install.getSnapshot()).toBe('ready');
  expect(listener).toHaveBeenCalledOnce();
});

it('est installée une fois la proposition acceptée', async () => {
  const { port, offer } = device('other');
  const install = new AppInstall(port);
  offer(async () => 'accepted');
  await install.install();
  expect(install.getSnapshot()).toBe('installed');
});

it('un refus consomme la proposition, une nouvelle la remplace', async () => {
  const { port, offer } = device('other');
  const install = new AppInstall(port);
  offer(async () => 'dismissed');
  await install.install();
  expect(install.getSnapshot()).toBe('browserSteps');
  offer(async () => 'accepted');
  expect(install.getSnapshot()).toBe('ready');
});

it('garde une proposition reçue pendant la réponse à la précédente', async () => {
  const { port, offer } = device('other');
  const install = new AppInstall(port);
  offer(async () => {
    offer(async () => 'accepted');
    return 'dismissed';
  });
  await install.install();
  expect(install.getSnapshot()).toBe('ready');
});

it('suit une installation faite depuis le menu du navigateur', () => {
  const { port, finish } = device('other');
  const install = new AppInstall(port);
  finish();
  expect(install.getSnapshot()).toBe('installed');
});
