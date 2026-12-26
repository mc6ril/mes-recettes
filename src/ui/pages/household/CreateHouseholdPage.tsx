import { type FormEvent, useState } from 'react';
import { userLabel } from '@/core/auth/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useCurrentUser, useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import { Input } from '@/ui/components/atoms/form/fields';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import WelcomeLayout from '@/ui/components/templates/WelcomeLayout';

const CreateHouseholdPage = () => {
  const { household, auth } = useContainer();
  const user = useCurrentUser();
  const [name, setName] = useState('');
  const { pending, error, run } = useFormAction();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(() => household.create(name));
  };

  return (
    <WelcomeLayout
      title={`Bienvenue ${userLabel(user)}`}
      text="Crée votre foyer : les recettes et les courses y seront partagées. Si quelqu’un t’a invité dans son foyer, ouvre plutôt le lien reçu."
      footer={<TextLink onClick={() => void auth.signOut()}>Utiliser un autre compte</TextLink>}
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Nom du foyer">
          <Input value={name} onChange={setName} placeholder="Chez nous" />
        </Field>
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" variant="primary" loading={pending}>
          Créer le foyer
        </Button>
      </form>
    </WelcomeLayout>
  );
};

export default CreateHouseholdPage;
