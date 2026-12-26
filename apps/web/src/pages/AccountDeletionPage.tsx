import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { isValidEmail } from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../api/client';
import type { AccountDeletionHandover } from '../api/client';
import {
  useAcceptAccountDeletionHandover, useAccountDeletionImpact,
  useAccountDeletionRequest, useCancelAccountDeletionRequest,
  useCurrentUser, useRequestAccountDeletion, useUpdateAccountDeletionHandover,
} from '../api/queries';
import { DeletionImpactCard, PendingDeletionCard } from '../features/account-deletion';
import { failedRead, QueryFailure, QueryLoading } from '../features/query-feedback';
import { useI18n } from '../i18n/I18nContext';
import { Alert, Button, Card, CardBody, Container, Modal, PageHeader, Stack, Text } from '../components/ui';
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
  const [deletedSelf, setDeletedSelf] = useState(false);

  const acceptanceRedirect = (() => {
    const params = new URLSearchParams();
    if (requestId) params.set('requestId', requestId);
    if (handoverId) params.set('handoverId', handoverId);
    return `/account/deletion${params.size ? `?${params.toString()}` : ''}`;
  })();

  if (failedRead(me)) return <QueryFailure query={me} />;
  if (me.isLoading) return <QueryLoading />;
  if (!me.data) {
    if (deletedSelf) {
      return <Container size="md"><Alert tone="success">{a.selfDeletionComplete}</Alert></Container>;
    }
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

  if (requestId && handoverId) {
    const accept = () => {
      setError('');
      setFeedback('');
      acceptHandover.mutate({ requestId, handoverId }, {
        onSuccess: (result) =>
          setFeedback(result.deletionCompleted ? a.deletionComplete : a.acceptedFeedback),
        onError: (err) => setError(failureMessage(err, a.acceptFailed, a.lastAdmin)),
      });
    };
    return (
      <Container size="md"><Stack gap={5}>
        <PageHeader eyebrow="Pitcheetah" title={a.title} subtitle={a.subtitle} />
        <Card><CardBody><Stack gap={3}>
          <Text>{a.acceptancePrompt}</Text>
          <Button variant="primary" loading={acceptHandover.isPending} onClick={accept}>{a.acceptButton}</Button>
        </Stack></CardBody></Card>
        {error && <Alert tone="danger">{error}</Alert>}
        {feedback && <Alert tone="success">{feedback}</Alert>}
      </Stack></Container>
    );
  }

  const failedQuery = [impact, deletion].find((q) => failedRead(q));
  if (failedQuery) {
    return (
      <Container size="md"><Stack gap={5}>
        <PageHeader eyebrow="Pitcheetah" title={a.title} subtitle={a.subtitle} />
        <QueryFailure query={failedQuery} />
      </Stack></Container>
    );
  }
  if (impact.isLoading || deletion.isLoading) return <QueryLoading />;

  const pending = deletion.data?.request ?? null;
  const requiredItems = impact.data?.items ?? [];
  const allSuccessorsValid = requiredItems.every((item) =>
    isValidEmail(successors[`${item.scopeId}:${item.role}`]?.trim() ?? ''),
  );

  const startDeletion = () => {
    setError('');
    setFeedback('');
    const handovers = requiredItems.map((item) => ({
      scopeId: item.scopeId,
      role: item.role,
      successorEmail: successors[`${item.scopeId}:${item.role}`]?.trim() ?? '',
    }));
    if (handovers.some((item) => !isValidEmail(item.successorEmail))) {
      setError(a.requestFailed);
      return;
    }
    createRequest.mutate(handovers, {
      onSuccess: (result) => {
        setConfirmOpen(false);
        if ('deletionCompleted' in result && result.deletionCompleted) {
          setDeletedSelf(true);
          setFeedback(a.selfDeletionComplete);
        } else {
          setFeedback(a.requestCreated);
        }
      },
      onError: (err) => setError(failureMessage(err, a.requestFailed, a.lastAdmin)),
    });
  };

  const saveReplacement = (handover: AccountDeletionHandover) => {
    const successorEmail = (replacementDrafts[handover.id] ?? handover.successorEmail).trim();
    if (!pending || !isValidEmail(successorEmail)) return;
    setError('');
    replaceSuccessor.mutate({ requestId: pending.id, handoverId: handover.id, successorEmail }, {
      onSuccess: () => setFeedback(a.requestCreated),
      onError: (err) => setError(failureMessage(err, a.requestFailed, a.lastAdmin)),
    });
  };

  return (
    <Container size="md"><Stack gap={5}>
      <PageHeader eyebrow="Pitcheetah" title={a.title} subtitle={a.subtitle} />
      {error && !confirmOpen && <Alert tone="danger">{error}</Alert>}
      {feedback && <Alert tone="success">{feedback}</Alert>}
      {pending ? (
        <PendingDeletionCard
          pending={pending}
          replacementDrafts={replacementDrafts}
          setReplacementDrafts={setReplacementDrafts}
          savingHandoverId={replaceSuccessor.variables?.handoverId}
          replacePending={replaceSuccessor.isPending}
          cancelPending={cancelRequest.isPending}
          onSaveReplacement={saveReplacement}
          onCancelRequest={() =>
            cancelRequest.mutate(undefined, {
              onError: (err) => setError(failureMessage(err, a.requestFailed, a.lastAdmin)),
            })
          }
        />
      ) : (
        <DeletionImpactCard
          requiredItems={requiredItems}
          successors={successors}
          setSuccessors={setSuccessors}
          allSuccessorsValid={allSuccessorsValid}
          submitting={createRequest.isPending}
          confirmOpen={confirmOpen}
          onRequestClick={() => {
            setError('');
            if (requiredItems.length === 0) setConfirmOpen(true);
            else startDeletion();
          }}
        />
      )}
      <Modal
        open={confirmOpen}
        title={a.confirmTitle}
        closeLabel={a.cancelConfirm}
        onClose={() => { if (!createRequest.isPending) setConfirmOpen(false); }}
        busy={createRequest.isPending}
        footer={
          <div className={styles.modalActions}>
            <Button variant="secondary" disabled={createRequest.isPending} onClick={() => setConfirmOpen(false)}>{a.cancelConfirm}</Button>
            <Button variant="danger" loading={createRequest.isPending} onClick={startDeletion}>{a.confirmButton}</Button>
          </div>
        }
      >
        <Stack gap={3}>
          <Text>{a.confirmBody}</Text>
          {error && <Alert tone="danger">{error}</Alert>}
        </Stack>
      </Modal>
    </Stack></Container>
  );
}
