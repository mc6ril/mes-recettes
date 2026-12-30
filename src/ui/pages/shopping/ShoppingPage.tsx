import { BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useShoppingList } from '@/hooks/shopping/useShoppingList';
import Button from '@/ui/components/atoms/action/Button';
import Title from '@/ui/components/atoms/text/Title';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import AddExtraForm from '@/ui/components/organisms/shopping/AddExtraForm';
import SelectedRecipes from '@/ui/components/organisms/shopping/SelectedRecipes';
import ShoppingAisles from '@/ui/components/organisms/shopping/ShoppingAisles';
import ShoppingProgress from '@/ui/components/organisms/shopping/ShoppingProgress';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const ShoppingPage = () => {
  const list = useShoppingList();
  const { selection } = useKitchen().shopping;
  const navigate = useNavigate();
  const empty = list.total === 0 && list.pantry.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <Title level={1} size="hero">
        {t('shopping.title')}
      </Title>
      {selection.length > 0 && <SelectedRecipes />}
      <AddExtraForm />
      {empty ? (
        <EmptyState
          seed="panier"
          title={t('shopping.emptyTitle')}
          text={t('shopping.emptyText')}
          action={
            <Button variant="primary" icon={BookOpen} onClick={() => navigate(paths.recipes)}>
              {t('shopping.choose')}
            </Button>
          }
        />
      ) : (
        <>
          <ShoppingProgress done={list.done} total={list.total} />
          <ShoppingAisles list={list} />
        </>
      )}
    </div>
  );
};

export default ShoppingPage;
