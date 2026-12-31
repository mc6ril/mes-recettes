import type { RecipeEdit } from '@/core/domain/recipe/model';
import Text from '@/ui/components/atoms/text/Text';
import { changeLabel, editLabel } from '@/ui/labels/history';

const EditHistory = ({ history }: { history: RecipeEdit[] }) => (
  <div className="max-w-3xl border-t">
    {[...history].reverse().map((edit, index) => (
      <details key={`${edit.at}-${index}`} open={index === 0} className="border-b py-3">
        <summary className="cursor-pointer">
          <Text as="span" variant="label">
            {editLabel(edit)}
          </Text>
        </summary>
        <ul className="flex list-disc flex-col gap-1 pt-2 pl-8">
          {edit.changes.map((change, position) => (
            <li key={position}>
              <Text>{changeLabel(change)}</Text>
            </li>
          ))}
        </ul>
      </details>
    ))}
  </div>
);

export default EditHistory;
