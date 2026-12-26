import { useState } from 'react';
import { useIngredientBook } from '@/hooks/nutrition/useNutrition';
import { SearchInput } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import CiqualSource from '@/ui/components/molecules/nutrition/CiqualSource';
import IngredientBookRow from '@/ui/components/organisms/ingredients/IngredientBookRow';

const IngredientsPage = () => {
  const [text, setText] = useState('');
  const sheets = useIngredientBook(text);
  return (
    <div className="flex flex-col gap-6">
      <Title level={1} size="hero">
        Ingrédients
      </Title>
      <SearchInput
        value={text}
        onChange={setText}
        label="Chercher un ingrédient"
        placeholder="Courgette, farine, comté…"
      />
      <div className="flex flex-col gap-1">
        <Text variant="muted" live>
          {sheets.length > 1 ? `${sheets.length} ingrédients` : `${sheets.length} ingrédient`}, apports pour
          100 g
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
        <Text>Aucun ingrédient ne correspond. Essaie un mot plus court.</Text>
      )}
    </div>
  );
};

export default IngredientsPage;
