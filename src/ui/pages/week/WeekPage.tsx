import { BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useWeek } from '@/hooks/week/useWeek';
import Button from '@/ui/components/atoms/action/Button';
import PageLoader from '@/ui/components/atoms/loading/PageLoader';
import Title from '@/ui/components/atoms/text/Title';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import Notice from '@/ui/components/molecules/feedback/Notice';
import WeekBoard from '@/ui/components/organisms/week/WeekBoard';
import { errorMessage } from '@/ui/errorMessages';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const WeekContent = () => {
  const { days, unplaced, empty, loading, error, today, shown, setShown, move, remove, markCooked } =
    useWeek();
  const navigate = useNavigate();
  if (error) {
    return <Notice tone="error">{errorMessage(error)}</Notice>;
  }
  if (loading) {
    return <PageLoader />;
  }
  if (empty) {
    return (
      <EmptyState
        seed="semaine"
        title={t('week.emptyTitle')}
        text={t('week.emptyText')}
        action={
          <Button variant="primary" icon={BookOpen} onClick={() => navigate(paths.recipes)}>
            {t('shopping.choose')}
          </Button>
        }
      />
    );
  }
  return (
    <WeekBoard
      days={days}
      unplaced={unplaced}
      today={today}
      shown={shown}
      onShow={setShown}
      onMove={move}
      onCooked={markCooked}
      onRemove={remove}
    />
  );
};

const WeekPage = () => (
  <div className="flex flex-col gap-6">
    <Title level={1} size="hero">
      {t('week.title')}
    </Title>
    <WeekContent />
  </div>
);

export default WeekPage;
