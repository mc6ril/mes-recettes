import { useHiddenRecipes } from '@/hooks/household/useHiddenRecipes';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';
import Panel from './Panel';

const HiddenRecipesPanel = () => {
  const { hidden, show } = useHiddenRecipes();
  return hidden.length === 0 ? null : (
    <Panel title={t('household.hidden.title')} text={t('household.hidden.text')}>
      <ul className="w-full">
        {hidden.map(({ id, title }) => (
          <li key={id} className="flex min-h-12 items-center justify-between gap-3 border-b">
            <Text as="span" variant="label">
              {title}
            </Text>
            <Button variant="ghost" onClick={() => show(id)} label={t('household.hidden.showOne', { title })}>
              {t('household.hidden.show')}
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  );
};

export default HiddenRecipesPanel;
