import { useLoading } from '@/hooks/app/useLoading';

/** Garde la place d'une page en attente. */
const PageLoader = () => {
  useLoading(true, 'page');
  return <div className="min-h-[60dvh]" />;
};

export default PageLoader;
