import type { RuleExternalReference } from '@pitcheetah/shared/domain/types';
import { Alert } from '../../components/ui';

export function isExplanationRedundant(
  summary: string | undefined,
  explanation: string,
): boolean {
  if (!summary) return false;
  const norm = (value: string) =>
    value.trim().replace(/\s+/g, ' ').replace(/\.$/, '').toLowerCase();
  return norm(summary) === norm(explanation);
}

export function ExternalRefAlert({
  reference,
  categoryPrefix,
  excludedNote,
}: {
  reference: RuleExternalReference;
  categoryPrefix?: string;
  excludedNote?: string;
}) {
  return (
    <Alert tone="info">
      {categoryPrefix ? <strong>{categoryPrefix}: </strong> : null}
      {reference.notice ? `${reference.notice} ` : ''}
      <a href={reference.url} target="_blank" rel="noreferrer">
        <strong>{reference.label} ↗</strong>
      </a>
      {excludedNote ? ` (${excludedNote})` : null}
    </Alert>
  );
}
