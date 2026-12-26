import CheckMark from '@/ui/components/atoms/form/CheckMark';
import Text from '@/ui/components/atoms/text/Text';

type CheckboxProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

const Checkbox = ({ label, checked, onChange }: CheckboxProps) => (
  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-accent">
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="sr-only"
    />
    <CheckMark checked={checked} />
    <Text as="span" variant="label">
      {label}
    </Text>
  </label>
);

export default Checkbox;
