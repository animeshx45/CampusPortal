import { Hexagon } from 'lucide-react';

const SIZE_STYLES = {
  sm: {
    badge: 'w-6 h-6 rounded-md',
    icon: 'w-3.5 h-3.5',
    text: 'text-[15.5px]',
    gap: 'gap-2',
  },
  md: {
    badge: 'w-7 h-7 rounded-lg',
    icon: 'w-4 h-4',
    text: 'text-[17px]',
    gap: 'gap-2',
  },
  lg: {
    badge: 'w-8 h-8 rounded-lg',
    icon: 'w-4 h-4',
    text: 'text-[22px]',
    gap: 'gap-2.5',
  },
};

export default function CampusPortalLogo({ size = 'sm', showWordmark = true, className = '' }) {
  const styles = SIZE_STYLES[size] || SIZE_STYLES.sm;

  return (
    <span className={`inline-flex items-center ${styles.gap} ${className}`}>
      <span
        className={`${styles.badge} bg-zinc-950 text-white dark:bg-white dark:text-black flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <Hexagon className={`${styles.icon} fill-current`} />
      </span>
      {showWordmark && (
        <span className={`${styles.text} font-bold tracking-tight text-zinc-950 dark:text-white`}>
          CampusPortal
        </span>
      )}
    </span>
  );
}
