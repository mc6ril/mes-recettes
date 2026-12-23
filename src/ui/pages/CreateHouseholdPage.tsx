import { type FormEvent, useState } from 'react';
import { userLabel } from '@/core/auth/model';
import { useCurrentUser, useFormAction } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useContainer';
import Button from '@/ui/components/atoms/Button';
import { Input } from '@/ui/components/atoms/fields';
import Field from '@/ui/components/molecules/Field';
import Notice from '@/ui/components/molecules/Notice';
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
      text="Crée votre foyer : les recettes et les courses y seront partagées. Si quelqu’un t’a invité, ouvre plutôt le lien reçu."
      footer={
        <button
          type="button"
          className="font-medium text-accent hover:underline"
          onClick={() => void auth.signOut()}
        >
          Utiliser un autre compte
        </button>
      }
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
