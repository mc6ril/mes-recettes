import type { InstallState } from '@/core/install/interface';

export const INSTALL_LABELS: Record<InstallState, string> = {
  installed: 'L’app est installée sur cet appareil.',
  ready: 'Le navigateur te demandera de confirmer.',
  iosSteps:
    'Touche Partager (parfois rangé dans le menu « … »), puis « Sur l’écran d’accueil ». À la première ouverture, il faudra te reconnecter.',
  macSafariSteps:
    'Dans Safari, ouvre le menu Fichier, puis « Ajouter au Dock ». À la première ouverture, il faudra peut-être te reconnecter.',
  browserSteps:
    'Ouvre le menu du navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Si rien n’apparaît, l’app est déjà installée, ou ce navigateur ne le permet pas : essaie avec Chrome ou Edge.',
};
