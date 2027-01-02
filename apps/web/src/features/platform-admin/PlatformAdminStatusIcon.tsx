import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faXmark } from '@fortawesome/free-solid-svg-icons';
import styles from './PlatformAdminTabs.module.css';

export function PlatformAdminStatusIcon({
  enabled,
  label,
  yes,
  no,
}: {
  enabled: boolean;
  label: string;
  yes: string;
  no: string;
}) {
  return (
    <span
      className={`${styles.statusIcon} ${enabled ? styles.statusOn : styles.statusOff}`}
      role="img"
      aria-label={`${label}: ${enabled ? yes : no}`}
      title={`${label}: ${enabled ? yes : no}`}
    >
      <FontAwesomeIcon icon={enabled ? faCheck : faXmark} aria-hidden="true" />
    </span>
  );
}
