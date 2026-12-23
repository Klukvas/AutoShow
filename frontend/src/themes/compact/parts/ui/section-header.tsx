import { cn } from '@/lib/cn';
import { sectionTitle } from './styles';

/** A section's serif title with an optional action on the right, over a fine rule. */
export function SectionHeader({
  title,
  titleId,
  action,
  className,
}: {
  title: string;
  titleId?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-2', className)}>
      <h2 id={titleId} className={sectionTitle}>
        {title}
      </h2>
      {action}
    </div>
  );
}
