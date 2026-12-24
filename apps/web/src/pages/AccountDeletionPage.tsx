import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HttpApiError } from '../api/client';
import {
  useAcceptAccountDeletionHandover,
  useAccountDeletionImpact,
  useAccountDeletionRequest,
  useCancelAccountDeletionRequest,
  useCurrentUser,
  useRequestAccountDeletion,
  useUpdateAccountDeletionHandover,
} from '../api/queries';
import { useI18n } from '../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  Input,
  Modal,
  PageHeader,
  Stack,
  Text,
} from '../components/ui';
import type { AccountDeletionHandover } from '../api/client';
import styles from './AccountDeletionPage.module.css';

function failureMessage(error: unknown, fallback: string, lastAdmin: string): string {
  if (error instanceof HttpApiError && error.code === 'LAST_PLATFORM_ADMIN') return lastAdmin;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function AccountDeletionPage() {
  const { s2 } = useI18n();
  const a = s2.accountDeletion;
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get('requestId');
  const handoverId = searchParams.get('handoverId');
  const me = useCurrentUser();
  const impact = useAccountDeletionImpact(Boolean(me.data));
  const deletion = useAccountDeletionRequest(Boolean(me.data));
  const createRequest = useRequestAccountDeletion();
  const cancelRequest = useCancelAccountDeletionRequest();
  const replaceSuccessor = useUpdateAccountDeletionHandover();
  const acceptHandover = useAcceptAccountDeletionHandover();

  const [successors, setSuccessors] = useState<Record<string, string>>({});
  const [replacementDrafts, setReplacementDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const acceptanceRedirect = (() => {
    const params = new URLSearchParams();
    if (requestId) params.set('requestId', requestId);
    if (handoverId) params.set('handoverId', handoverId);
    return `/account/deletion${params.size ? `?${params.toString()}` : ''}`;
  })();

  if (me.isLoading) {
    return <Container size="md"><Text tone="muted">{s2.loadingDirectory}</Text></Container>;
  }
  if (!me.data) {
    if (deleted) return <Container size="md"><Alert tone="success">{a.deletionComplete}</Alert></Container>;
    return (
      <Container size="md">
        <Card><CardBody><Stack gap={3}>
          <Text>{a.signInRequired}</Text>
          <Link to={`/login?redirect=${encodeURIComponent(acceptanceRedirect)}`}>
            <Button variant="primary">{s2.organizer.signInBtn}</Button>
          </Link>
        </Stack></CardBody></Card>
      </Container>
    );
  }

  const pending = deletion.data?.request ?? null;
  const loading = impact.isLoading || deletion.isLoading;

  const startDeletion = () => {
    setError('');
    setFeedback('');
    const items = impact.data?.items ?? [];
    const handovers = items.map((item) => ({
      scopeId: item.scopeId,
      role: item.role,
      successorEmail: successors[`${item.scopeId}:${item.role}`]?.trim() ?? '',
    }));
    if (handovers.some((item) => !item.successorEmail)) {
      setError(a.requestFailed);
      return;
    }
    createRequest.mutate(handovers, {
      onSuccess: (result) => {
        if ('deletionCompleted' in result && result.deletionCompleted) {
          setDeleted(true);
          setFeedback(a.deletionComplete);
        } else {
          setFeedback(a.requestCreated);
        }
      },
      onError: (mutationError) => setError(failureMessage(mutationError, a.requestFailed, a.lastAdmin)),
    });
  };

  const accept = () => {
    if (!requestId || !handoverId) return;
    setError('');
    setFeedback('');
    acceptHandover.mutate({ requestId, handoverId }, {
      onSuccess: (result) => {
        if (result.deletionCompleted) setDeleted(true);
        setFeedback(result.deletionCompleted ? a.deletionComplete : a.acceptedFeedback);
      },
      onError: (mutationError) => setError(failureMessage(mutationError, a.acceptFailed, a.lastAdmin)),
    });
  };

  const saveReplacement = (handover: AccountDeletionHandover) => {
    const successorEmail = replacementDrafts[handover.id]?.trim() ?? '';
    if (!pending || !successorEmail) return;
    setError('');
    replaceSuccessor.mutate({ requestId: pending.id, handoverId: handover.id, successorEmail }, {
      onSuccess: () => setFeedback(a.requestCreated),
      onError: (mutationError) => setError(failureMessage(mutationError, a.requestFailed, a.lastAdmin)),
    });
  };

  if (loading) return <Container size="md"><Text tone="muted">{s2.loadingDirectory}</Text></Container>;

  if (requestId && handoverId) {
    return <Container size="md"><Stack gap={5}>
      <PageHeader eyebrow="Pitcheetah" title={a.title} subtitle={a.subtitle} />
      <Card><CardBody><Stack gap={3}>
        <Text>{a.acceptancePrompt}</Text>
        <Button variant="primary" loading={acceptHandover.isPending} onClick={accept}>{a.acceptButton}</Button>
      </Stack></CardBody></Card>
      {error && <Alert tone="danger">{error}</Alert>}
      {feedback && <Alert tone="success">{feedback}</Alert>}
    </Stack></Container>;
  }

  return <Container size="md"><Stack gap={5}>
    <PageHeader eyebrow="Pitcheetah" title={a.title} subtitle={a.subtitle} />
    {impact.isError || deletion.isError ? <Alert tone="danger">{a.loadFailed}</Alert> : null}
    {error && <Alert tone="danger">{error}</Alert>}
    {feedback && <Alert tone="success">{feedback}</Alert>}
    {pending ? <>
      <Alert tone="info">{a.activeUntilAccepted}</Alert>
      <Card><CardBody><Stack gap={4}>
        <Text weight="semibold">{a.impactHeading}</Text>
        {pending.handovers.map((handover) => <div className={styles.handover} key={handover.id}>
          <div className={styles.handoverHeading}>
            <div>
              <Text weight="semibold">{handover.scopeName ?? handover.scopeId}</Text>
              <Text size="sm" tone="muted">{handover.role === 'ORGANIZER' ? a.roleOrganizer : a.roleTrainer}</Text>
            </div>
            <span className={handover.status === 'ACCEPTED' ? styles.accepted : styles.pending}>
              {handover.status === 'ACCEPTED' ? a.accepted : a.pending}
            </span>
          </div>
          {handover.status === 'PENDING' && <form className={styles.replacement} onSubmit={(event) => { event.preventDefault(); saveReplacement(handover); }}>
            <Input label={a.successorEmail} type="email" required value={replacementDrafts[handover.id] ?? handover.successorEmail} onChange={(event) => setReplacementDrafts((current) => ({ ...current, [handover.id]: event.target.value }))} />
            <Button size="sm" loading={replaceSuccessor.isPending} type="submit">{a.replaceButton}</Button>
          </form>}
          {handover.status === 'ACCEPTED' && <Text size="sm" tone="muted">{handover.successorEmail}</Text>}
        </div>)}
        <Button variant="secondary" loading={cancelRequest.isPending} onClick={() => cancelRequest.mutate(undefined, { onError: (mutationError) => setError(failureMessage(mutationError, a.requestFailed, a.lastAdmin)) })}>{a.cancelRequest}</Button>
      </Stack></CardBody></Card>
    </> : <>
      <Alert tone="info">{a.activeUntilAccepted}</Alert>
      <Card><CardBody><Stack gap={4}>
        <Text weight="semibold">{a.impactHeading}</Text>
        {(impact.data?.items.length ?? 0) === 0 ? <Text>{a.noHandover}</Text> : <>
          {impact.data?.items.map((item) => {
            const key = `${item.scopeId}:${item.role}`;
            return <div className={styles.requirement} key={key}>
              <div>
                <Text weight="semibold">{item.scopeName}</Text>
                <Text size="sm" tone="muted">{item.role === 'ORGANIZER' ? a.roleOrganizer : a.roleTrainer}</Text>
              </div>
              <Input label={a.successorEmail} type="email" required value={successors[key] ?? ''} onChange={(event) => setSuccessors((current) => ({ ...current, [key]: event.target.value }))} />
            </div>;
          })}
          <Text size="sm" tone="muted">{a.cancelledTournamentNote}</Text>
        </>}
        <Button variant="danger" loading={createRequest.isPending} onClick={() => {
          if ((impact.data?.items.length ?? 0) === 0) setConfirmOpen(true);
          else startDeletion();
        }}>{a.requestButton}</Button>
      </Stack></CardBody></Card>
    </>}
    <Modal open={confirmOpen} title={a.confirmTitle} closeLabel={a.cancelConfirm} onClose={() => setConfirmOpen(false)} busy={createRequest.isPending} footer={<div className={styles.modalActions}>
      <Button variant="secondary" disabled={createRequest.isPending} onClick={() => setConfirmOpen(false)}>{a.cancelConfirm}</Button>
      <Button variant="danger" loading={createRequest.isPending} onClick={() => { setConfirmOpen(false); startDeletion(); }}>{a.confirmButton}</Button>
    </div>}>
      <Text>{a.confirmBody}</Text>
    </Modal>
  </Stack></Container>;
}
