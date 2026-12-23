import { useTranslations } from 'next-intl';
import { MediaPicture } from '@/components/ui/media-picture';
import { MediaPlaceholder } from '@/components/ui/media-placeholder';
import type { PublicMedia } from '@/lib/api/types';

/** The images of a listing in gallery order: the cover first, then by position. */
export function orderedImages(media: readonly PublicMedia[]): PublicMedia[] {
  const images = media.filter((item) => item.type === 'image');
  const byPosition = [...images].sort((a, b) => a.position - b.position);
  const cover = byPosition.find((item) => item.isCover);
  const rest = byPosition.filter((item) => item !== cover);
  return cover ? [cover, ...rest] : rest;
}

type CarPhotoProps = Readonly<{
  media: PublicMedia | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
}>;

/**
 * One photo filling its positioned parent, with the disclosure the dealer owes the
 * buyer when the image was edited by AI. No photo: a neutral placeholder, never a
 * broken image.
 */
export function CarPhoto({ media, alt, sizes, priority }: CarPhotoProps) {
  const t = useTranslations('listing');
  if (!media) return <MediaPlaceholder ariaLabel={alt} className="absolute inset-0" />;
  return (
    <>
      <MediaPicture media={media} alt={alt} fill sizes={sizes} priority={priority} />
      {media.aiEdited && (
        <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-chip bg-surface/95 px-2 py-1 text-[0.75rem] font-semibold text-ink">
          {t(media.sceneAltered ? 'sceneAltered' : 'aiEdited')}
        </span>
      )}
    </>
  );
}
