import { type ReactNode, useId } from 'react';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';

type FormSectionProps = { title: string; hint?: string; children: ReactNode };

const FormSection = ({ title, hint, children }: FormSectionProps) => {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-6 border-t pt-10 first:border-t-0 first:pt-0"
    >
      <div className="flex flex-col gap-1">
        <Title level={2} size="title" id={titleId}>
          {title}
        </Title>
        {hint && <Text variant="muted">{hint}</Text>}
      </div>
      {children}
    </section>
  );
};

export default FormSection;
