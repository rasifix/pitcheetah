import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import styles from './NavigationBar.module.css';

export interface NavLinkItem {
  to: string;
  label: string;
  active?: boolean;
}

export interface NavigationBarBrand {
  to: string;
  name: string;
  areaTag?: string;
}

export interface NavigationBarProps {
  tone?: 'public' | 'desk';
  brand: NavigationBarBrand;
  links?: NavLinkItem[];
  rightSlot?: ReactNode;
  mobileMenuFooter?: (closeMenu: () => void) => ReactNode;
  menuLabels?: {
    open: string;
    close: string;
  };
}

export function NavigationBar({
  tone = 'public',
  brand,
  links = [],
  rightSlot,
  mobileMenuFooter,
  menuLabels,
}: NavigationBarProps) {
  const { to: brandTo, name: brandName, areaTag } = brand;
  const menuOpenLabel = menuLabels?.open ?? 'Menü öffnen';
  const menuCloseLabel = menuLabels?.close ?? 'Menü schliessen';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const toneClass = tone === 'desk' ? styles.toneDesk : styles.tonePublic;
  const logoSrc = tone === 'public' ? '/pitcheetah.svg' : '/pitcheetah-dark.svg';
  const markSrc =
    tone === 'public' ? '/pitcheetah-mark.svg' : '/pitcheetah-mark-dark.svg';
  const hasMobileMenu =
    links.length > 0 || Boolean(mobileMenuFooter) || Boolean(rightSlot);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <nav className={`${styles.nav} ${toneClass}`} aria-label="Area navigation">
      <div className={styles.bar}>
        <div className={styles.inner}>
          <div className={styles.left}>
            <Link
              to={brandTo}
              className={styles.brand}
              aria-label={brandName}
              onClick={closeMenu}
            >
              <span className={styles.brandLogoWrap}>
                <picture>
                  <source media="(max-width: 767px)" srcSet={markSrc} />
                  <img
                    src={logoSrc}
                    alt={brandName}
                    className={styles.brandLogo}
                  />
                </picture>
              </span>
              {areaTag && <span className={styles.areaTag}>{areaTag}</span>}
            </Link>

            {links.length > 0 && (
              <div className={styles.desktopLinks}>
                {links.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={item.active ? 'page' : undefined}
                    className={`${styles.link} ${item.active ? styles.linkActive : ''}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {rightSlot && <div className={styles.desktopRight}>{rightSlot}</div>}

          {hasMobileMenu && (
            <button
              ref={toggleRef}
              type="button"
              className={styles.menuToggle}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? menuCloseLabel : menuOpenLabel}
              data-testid="nav-menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="square"
                  aria-hidden="true"
                >
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="19" y1="5" x2="5" y2="19" />
                </svg>
              ) : (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="square"
                  aria-hidden="true"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {hasMobileMenu && menuOpen && (
        <>
          <div
            className={styles.mobileBackdrop}
            aria-hidden="true"
            onClick={closeMenu}
          />
          <div
            id={menuId}
            className={styles.mobileMenu}
            data-testid="nav-mobile-menu"
          >
            {links.length > 0 && (
              <div className={styles.mobileLinks}>
                {links.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={item.active ? 'page' : undefined}
                    className={`${styles.mobileLink} ${item.active ? styles.mobileLinkActive : ''}`}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}

            {(mobileMenuFooter || rightSlot) && (
              <div className={styles.mobileFooter}>
                {mobileMenuFooter ? mobileMenuFooter(closeMenu) : rightSlot}
              </div>
            )}
          </div>
        </>
      )}
    </nav>
  );
}
