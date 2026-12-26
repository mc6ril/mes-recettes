import Callout from '@/ui/components/atoms/display/Callout';
import RichText from '@/ui/components/atoms/text/RichText';
import Title from '@/ui/components/atoms/text/Title';
import { t } from '@/ui/locales/t';

const VariantSteps = ({ steps }: { steps: string[] }) =>
  steps.length === 0 ? null : (
    <Callout as="section" tone="variant" className="flex flex-col gap-3 p-4">
      <Title level={3} size="group" tone="inherit">
        {t('variant.steps')}
      </Title>
      <ul className="flex flex-col gap-2">
        {steps.map((step, index) => (
          <li key={index}>
            <RichText text={step} />
          </li>
        ))}
      </ul>
    </Callout>
  );

export default VariantSteps;
