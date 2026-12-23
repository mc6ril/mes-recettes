import { Navigate, useParams } from 'react-router';
import { useContainer } from '@/hooks/useContainer';
import { paths } from './paths';

/** Lien d'invitation ouvert sans être connecté : gardé, puis retrouvé après la connexion. */
const RememberInvitation = () => {
  const { token } = useParams();
  const { pendingInvitation } = useContainer();
  if (token) {
    pendingInvitation.remember(token);
  }
  return <Navigate to={paths.signIn} replace />;
};

export default RememberInvitation;
