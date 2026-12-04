import Image from 'next/image'
import PhotoCredit from '@/components/ui/PhotoCredit'
import { Section, SectionHeading } from '@/components/ui/Section'
import type { GalleryBlock } from '@/lib/cms/types'

// Bilderstrecke zum seitlichen Durchwischen. Alle Bilder gleich hoch, Breite nach Seitenverhältnis.
// Reines CSS (Scroll-Snap): per Touch, Trackpad, Scrollleiste oder Pfeiltasten bedienbar.
export default function Gallery({ block }: { block: GalleryBlock }) {
  return (
    <Section tone={block.tone}>
      <SectionHeading eyebrow={block.eyebrow} title={block.title} text={block.text} />
      <ul
        tabIndex={0}
        aria-label={`Bilder: ${block.title}`}
        className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto px-6 pb-4 lg:-mx-8 lg:scroll-px-8 lg:px-8"
      >
        {block.items.map((item) => (
          <li key={item.image.url} className="shrink-0 snap-start">
            <figure className="w-min">
              <div className="relative">
                <Image
                  src={item.image.url}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(min-width: 640px) 36rem, 85vw"
                  style={{ objectPosition: item.image.focus }}
                  className="h-64 w-auto max-w-[85vw] object-cover sm:h-80 sm:max-w-none"
                />
                <PhotoCredit image={item.image} />
              </div>
              {(item.meta || item.title || item.text) && (
                <figcaption className="mt-3 min-w-56 text-sm/6">
                  {item.meta && <span className="block text-xs font-semibold tracking-[0.15em] text-red uppercase">{item.meta}</span>}
                  {item.title && <span className="mt-1 block font-extrabold text-navy">{item.title}</span>}
                  {item.text && <span className="mt-1 block text-slate-blue">{item.text}</span>}
                </figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  )
}
