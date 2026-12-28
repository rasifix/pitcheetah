import type {
  SfvCategory,
  SfvRegionalAssociation,
} from '@pitcheetah/shared/domain/types';
import { useI18n } from '../../i18n/I18nContext';
import { Button, Text } from '../../components/ui';
import styles from './DirectoryDefaultNotice.module.css';

type Props = {
  association?: SfvRegionalAssociation;
  categories?: SfvCategory[];
  showResetActions?: boolean;
  onClearAssociation?: () => void;
  onClearCategories?: () => void;
};

export function DirectoryDefaultNotice({
  association,
  categories = [],
  showResetActions = false,
  onClearAssociation,
  onClearCategories,
}: Props) {
  const { t } = useI18n();
  if (!association && categories.length === 0) return null;

  return (
    <div className={styles.notices}>
      {association && (
        <div className={styles.notice}>
          {showResetActions && onClearAssociation && (
            <Button variant="ghost" size="sm" onClick={onClearAssociation}>
              {t.directory.showAllAssociations}
            </Button>
          )}
        </div>
      )}
      {categories.length > 0 && (
        <div className={styles.notice}>
          {showResetActions && onClearCategories && (
            <Button variant="ghost" size="sm" onClick={onClearCategories}>
              {t.directory.showAllCategories}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
