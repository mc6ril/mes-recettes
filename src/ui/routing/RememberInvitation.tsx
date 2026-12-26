import { Navigate, useParams } from 'react-router';
import { useContainer } from '@/hooks/app/useContainer';
import { paths } from './paths';

type RememberInvitationProps = { kind: 'pendingInvitation' | 'pendingFriendInvitation' };

/** Lien d'invitation ouvert sans être connecté : gardé, puis retrouvé après la connexion. */
const RememberInvitation = ({ kind }: RememberInvitationProps) => {
  const { token } = useParams();
  const container = useContainer();
  if (token) {
    container[kind].remember(token);
  }
  return <Navigate to={paths.signIn} replace />;
};

export default RememberInvitation;
