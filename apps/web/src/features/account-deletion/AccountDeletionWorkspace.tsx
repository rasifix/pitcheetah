import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isValidEmail } from '@pitcheetah/shared/domain/validation';
import { HttpApiError } from '../../api/client';
import type { AccountDeletionHandover } from '../../api/client';
import {
  useAcceptAccountDeletionHandover,
  useAccountDeletionImpact,
  useAccountDeletionRequest,
  useCancelAccountDeletionRequest,
  useCurrentUser,
  useRequestAccountDeletion,
  useUpdateAccountDeletionHandover,
} from '../../api/queries';
import { failedRead, QueryFailure, QueryLoading } from '../query-feedback';
import { useI18n } from '../../i18n/I18nContext';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Container,
  Modal,
  PageHeader,
  Stack,
  Text,
} from '../../components/ui';
import { DeletionImpactCard } from './DeletionImpactCard';
import { PendingDeletionCard } from './PendingDeletionCard';
import styles from './AccountDeletion.module.css';

function failureMessage(error: unknown, fallback: string, lastAdmin: string): string {
  if (error instanceof HttpApiError && error.code === 'LAST_PLATFORM_ADMIN') return lastAdmin;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function AccountDeletionWorkspace({
  requestId,
  handoverId,
}: {
  requestId: string | null;
  handoverId: string | null;
}) {
  const { t } = useI18n();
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
      return <Container size="md"><Alert tone="success">{t.accountDeletion.selfDeletionComplete}</Alert></Container>;
    }
    return (
      <Container size="md">
        <Card><CardBody><Stack gap={3}>
          <Text>{t.accountDeletion.signInRequired}</Text>
          <Link to={`/login?redirect=${encodeURIComponent(acceptanceRedirect)}`}>
            <Button variant="primary">{t.actions.signIn}</Button>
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
          setFeedback(result.deletionCompleted ? t.accountDeletion.deletionComplete : t.accountDeletion.acceptedFeedback),
        onError: (err) => setError(failureMessage(err, t.accountDeletion.acceptFailed, t.accountDeletion.lastAdmin)),
      });
    };
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[
            { to: '/profile', label: t.profile.title },
            { label: t.actions.deleteAccount },
          ]}
          title={t.actions.deleteAccount}
          subtitle={t.accountDeletion.subtitle}
        />
        <Container size="md"><Stack gap={5}>
          <Card><CardBody><Stack gap={3}>
            <Text>{t.accountDeletion.acceptancePrompt}</Text>
            <Button variant="primary" loading={acceptHandover.isPending} onClick={accept}>{t.accountDeletion.acceptButton}</Button>
          </Stack></CardBody></Card>
          {error && <Alert tone="danger">{error}</Alert>}
          {feedback && <Alert tone="success">{feedback}</Alert>}
        </Stack></Container>
      </>
    );
  }

  const failedQuery = [impact, deletion].find((q) => failedRead(q));
  if (failedQuery) {
    return (
      <>
        <PageHeader
          variant="banner"
          containerSize="md"
          breadcrumbs={[
            { to: '/profile', label: t.profile.title },
            { label: t.actions.deleteAccount },
          ]}
          title={t.actions.deleteAccount}
          subtitle={t.accountDeletion.subtitle}
        />
        <Container size="md"><Stack gap={5}>
          <QueryFailure query={failedQuery} />
        </Stack></Container>
      </>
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
      setError(t.accountDeletion.requestFailed);
      return;
    }
    createRequest.mutate(handovers, {
      onSuccess: (result) => {
        setConfirmOpen(false);
        if ('deletionCompleted' in result && result.deletionCompleted) {
          setDeletedSelf(true);
          setFeedback(t.accountDeletion.selfDeletionComplete);
        } else {
          setFeedback(t.accountDeletion.requestCreated);
        }
      },
      onError: (err) => setError(failureMessage(err, t.accountDeletion.requestFailed, t.accountDeletion.lastAdmin)),
    });
  };

  const saveReplacement = (handover: AccountDeletionHandover) => {
    const successorEmail = (replacementDrafts[handover.id] ?? handover.successorEmail).trim();
    if (!pending || !isValidEmail(successorEmail)) return;
    setError('');
    replaceSuccessor.mutate({ requestId: pending.id, handoverId: handover.id, successorEmail }, {
      onSuccess: () => setFeedback(t.accountDeletion.requestCreated),
      onError: (err) => setError(failureMessage(err, t.accountDeletion.requestFailed, t.accountDeletion.lastAdmin)),
    });
  };

  return (
    <>
      <PageHeader
        variant="banner"
        containerSize="md"
        breadcrumbs={[
          { to: '/profile', label: t.profile.title },
          { label: t.actions.deleteAccount },
        ]}
        title={t.actions.deleteAccount}
        subtitle={t.accountDeletion.subtitle}
      />
      <Container size="md"><Stack gap={5}>
        {error && !confirmOpen && <Alert tone="danger">{error}</Alert>}
      {feedback && <Alert tone="success">{feedback}</Alert>}
      {pending ? (
        <PendingDeletionCard
          pending={pending}
          replacement={{
            drafts: replacementDrafts,
            onDraftChange: (id, email) =>
              setReplacementDrafts((current) => ({ ...current, [id]: email })),
            savingHandoverId: replaceSuccessor.variables?.handoverId,
            isPending: replaceSuccessor.isPending,
            onSave: saveReplacement,
          }}
          cancel={{
            isPending: cancelRequest.isPending,
            onCancel: () =>
              cancelRequest.mutate(undefined, {
                onError: (err) => setError(failureMessage(err, t.accountDeletion.requestFailed, t.accountDeletion.lastAdmin)),
              }),
          }}
        />
      ) : (
        <DeletionImpactCard
          requiredItems={requiredItems}
          draft={{
            successors,
            onChange: (key, email) =>
              setSuccessors((current) => ({ ...current, [key]: email })),
            allValid: allSuccessorsValid,
          }}
          submit={{
            submitting: createRequest.isPending,
            confirmOpen,
            onRequestClick: () => {
              setError('');
              if (requiredItems.length === 0) setConfirmOpen(true);
              else startDeletion();
            },
          }}
        />
      )}
      <Modal
        open={confirmOpen}
        title={t.accountDeletion.confirmTitle}
        closeLabel={t.actions.close}
        onClose={() => { if (!createRequest.isPending) setConfirmOpen(false); }}
        busy={createRequest.isPending}
        footer={
          <div className={styles.modalActions}>
            <Button variant="secondary" disabled={createRequest.isPending} onClick={() => setConfirmOpen(false)}>{t.actions.cancel}</Button>
            <Button variant="danger" loading={createRequest.isPending} onClick={startDeletion}>{t.actions.deleteAccount}</Button>
          </div>
        }
      >
        <Stack gap={3}>
          <Text>{t.accountDeletion.confirmBody}</Text>
          {error && <Alert tone="danger">{error}</Alert>}
        </Stack>
      </Modal>
      </Stack></Container>
    </>
  );
}
