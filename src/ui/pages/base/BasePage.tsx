import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Recipe } from '@/core/recettes/model';
import { useBaseShelf } from '@/hooks/base/useBaseShelf';
import { useBrowse } from '@/hooks/recipes/useBrowse';
import Button from '@/ui/components/atoms/action/Button';
import { SearchInput } from '@/ui/components/atoms/form/fields';
import BackLink from '@/ui/components/atoms/link/BackLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import BaseCandidatesDialog from '@/ui/components/organisms/base/BaseCandidatesDialog';
import BaseRecipeRow from '@/ui/components/organisms/base/BaseRecipeRow';
import ImportPanel from '@/ui/components/organisms/household/ImportPanel';
import Panel from '@/ui/components/organisms/household/Panel';
import { foundLabel, withdrawalLabel } from '@/ui/labels/recipe';
import { paths } from '@/ui/routing/paths';

const BasePage = () => {
  const { baseText, setBaseText } = useBrowse();
  const { total, visible, isOwned, withdraw } = useBaseShelf(baseText);
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [withdrawing, setWithdrawing] = useState<Recipe | null>(null);

  return (
    <div className="flex flex-col gap-8">
      <BackLink to={paths.household} className="self-start">
        Foyer
      </BackLink>
      <div className="flex flex-col gap-2">
        <Title level={1} size="hero">
          Base commune
        </Title>
        <Text>
          Les recettes d’origine, visibles par tous les foyers. Les versions propres à votre foyer
          n’apparaissent pas ici.
        </Text>
      </div>
      <div>
        <Panel
          title="Ajouter"
          text="Depuis votre foyer ou un fichier. Variantes, notes et dates de cuisson ne sont jamais publiées."
        >
          <Button icon={Plus} onClick={() => setAdding(true)}>
            Ajouter une recette du foyer
          </Button>
          <ImportPanel target="base" />
          <Text variant="caption">Un fichier remplace les recettes déjà dans la base.</Text>
        </Panel>
      </div>
      <section aria-label="Recettes de la base" className="flex flex-col gap-4">
        <SearchInput
          value={baseText}
          onChange={setBaseText}
          label="Chercher dans la base"
          placeholder="Titre, ingrédient, catégorie…"
        />
        <Text variant="muted" live>
          {foundLabel(visible.length, total)}
        </Text>
        {visible.length > 0 && (
          <ul className="border-t">
            {visible.map((recipe) => (
              <BaseRecipeRow key={recipe.id} title={recipe.title} category={recipe.category}>
                <Button
                  variant="ghost"
                  icon={Pencil}
                  compact
                  label={`Modifier ${recipe.title}`}
                  onClick={() => navigate(paths.editBase(recipe.id))}
                >
                  Modifier
                </Button>
                <Button
                  variant="ghost"
                  icon={Trash2}
                  compact
                  label={`Retirer ${recipe.title}`}
                  onClick={() => setWithdrawing(recipe)}
                >
                  Retirer
                </Button>
              </BaseRecipeRow>
            ))}
          </ul>
        )}
      </section>
      <BaseCandidatesDialog open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog
        open={withdrawing !== null}
        title="Retirer de la base commune ?"
        message={withdrawing ? withdrawalLabel(withdrawing.title, isOwned(withdrawing.id)) : ''}
        confirmLabel="Retirer de la base"
        onConfirm={() => withdrawing && void withdraw(withdrawing.id)}
        onClose={() => setWithdrawing(null)}
      />
    </div>
  );
};

export default BasePage;
