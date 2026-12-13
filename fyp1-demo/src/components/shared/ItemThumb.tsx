// Item thumbnail shared by claimant and staff screens. Renders an emoji
// placeholder unless an unlocked photo is explicitly passed in — never pulls
// `photo` off a FoundItemRecord itself, so claimant callers can't leak it by
// accident (spec-general.md §11). Staff always has full detail, so staff
// callers simply always pass the photo.
import { useState } from 'react';
import { emojiForItemType } from '@/lib/itemMeta';
import { cn } from '@/lib/utils';

interface ItemThumbProps {
  itemType: string;
  /** Only pass this once the item's photo is allowed to be shown to the viewer. */
  unlockedPhoto?: string;
  className?: string;
}

export function ItemThumb({ itemType, unlockedPhoto, className }: ItemThumbProps) {
  const [failed, setFailed] = useState(false);

  if (unlockedPhoto && !failed) {
    return (
      <img
        src={unlockedPhoto}
        alt={itemType}
        className={cn('h-full w-full rounded-xl object-cover', className)}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div
      className={cn(
        'flex h-full w-full items-center justify-center rounded-xl bg-accent text-2xl',
        className,
      )}
      aria-hidden
    >
      {emojiForItemType(itemType)}
    </div>
  );
}
