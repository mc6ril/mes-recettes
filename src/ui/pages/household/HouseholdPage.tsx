import { LogOut } from 'lucide-react';
import type { ThemePreference } from '@/core/shared/ports';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useTheme } from '@/hooks/app/useTheme';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import Segmented from '@/ui/components/atoms/action/Segmented';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import Notice from '@/ui/components/molecules/feedback/Notice';
import BaseAdoptionPanel from '@/ui/components/organisms/household/BaseAdoptionPanel';
import ExportPanel from '@/ui/components/organisms/household/ExportPanel';
import FriendsPanel from '@/ui/components/organisms/household/FriendsPanel';
import HiddenRecipesPanel from '@/ui/components/organisms/household/HiddenRecipesPanel';
import ImportPanel from '@/ui/components/organisms/household/ImportPanel';
import InstallPanel from '@/ui/components/organisms/household/InstallPanel';
import MembersPanel from '@/ui/components/organisms/household/MembersPanel';
import Panel from '@/ui/components/organisms/household/Panel';
import { paths } from '@/ui/routing/paths';

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'auto', label: 'Automatique' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
];

const HouseholdPage = () => {
  const { auth } = useContainer();
  const user = useCurrentUser();
  const { admin } = useKitchen();
  const { theme, setTheme } = useTheme();
  const { pending, error, run } = useFormAction();
  return (
    <div className="flex flex-col">
      <Title level={1} size="hero" className="pb-8">
        Foyer
      </Title>
      <MembersPanel />
      <FriendsPanel />
      <Panel title="Sauvegarder" text="Toutes vos recettes et vos notes dans un fichier à garder de côté.">
        <ExportPanel />
      </Panel>
      <Panel title="Importer des recettes" text="Aucun doublon : une recette déjà présente est reconnue.">
        <ImportPanel replaceable />
      </Panel>
      <BaseAdoptionPanel />
      <HiddenRecipesPanel />
      {admin && (
        <Panel
          title="Base commune"
          text="Les recettes d’origine, visibles par tous les foyers. Elles se gèrent à part des vôtres."
        >
          <TextLink to={paths.base}>Gérer la base commune</TextLink>
        </Panel>
      )}
      <Panel
        title="Installer l’app"
        text="Une icône parmi tes applications, et le carnet s’ouvre en plein écran, même sans réseau."
      >
        <InstallPanel />
      </Panel>
      <Panel title="Apparence" text="Ce réglage ne concerne que cet appareil.">
        <Segmented label="Apparence" value={theme} onChange={setTheme} options={THEMES} />
      </Panel>
      <Panel title="Mon compte">
        <Text>{user.email}</Text>
        <Button icon={LogOut} onClick={() => void run(auth.signOut)} loading={pending}>
          Se déconnecter
        </Button>
        {error && <Notice tone="error">{error}</Notice>}
        <Text variant="caption">Version {__APP_VERSION__}</Text>
      </Panel>
    </div>
  );
};

export default HouseholdPage;
