import styles from './Tabs.module.css';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  fullWidth?: boolean;
}

export function Tabs<T extends string = string>({
  items,
  activeId,
  onChange,
  fullWidth = false,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`${styles.tabList} ${fullWidth ? styles.fullWidth : ''}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`${styles.tab} ${isActive ? styles.active : ''}`}
            onClick={() => onChange(item.id)}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className={styles.count}>({item.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
