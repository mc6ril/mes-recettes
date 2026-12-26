import { useState } from 'react';
import { useIngredientBook } from '@/hooks/nutrition/useNutrition';
import { SearchInput } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import CiqualSource from '@/ui/components/molecules/nutrition/CiqualSource';
import IngredientBookRow from '@/ui/components/organisms/ingredients/IngredientBookRow';
import { t } from '@/ui/locales/t';

const IngredientsPage = () => {
  const [text, setText] = useState('');
  const sheets = useIngredientBook(text);
  return (
    <div className="flex flex-col gap-6">
      <Title level={1} size="hero">
        {t('ingredients.title')}
      </Title>
      <SearchInput
        value={text}
        onChange={setText}
        label={t('ingredients.search')}
        placeholder={t('ingredients.searchPlaceholder')}
      />
      <div className="flex flex-col gap-1">
        <Text variant="muted" live>
          {t('ingredients.count', { count: sheets.length })}
        </Text>
        <CiqualSource />
      </div>
      {sheets.length > 0 ? (
        <ul className="border-t">
          {sheets.map((sheet) => (
            <IngredientBookRow key={sheet.id} {...sheet} />
          ))}
        </ul>
      ) : (
        <Text>{t('ingredients.noMatch')}</Text>
      )}
    </div>
  );
};

export default IngredientsPage;
