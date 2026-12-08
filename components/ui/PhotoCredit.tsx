import type { Media } from '@/lib/cms/types'

// Kleiner Bildnachweis in der Ecke eines Fotos („Foto: …“), nur wenn das Bild einen credit hat.
// Das Elternelement braucht position: relative (oder absolute); die Ecke steuert className.
export default function PhotoCredit({ image, className = 'right-1.5 bottom-1.5' }: { image?: Media; className?: string }) {
  if (!image?.credit) return null
  return (
    <span className={`pointer-events-none absolute z-10 rounded-[0.25rem] bg-navy/60 px-1.5 py-0.5 text-[10px]/4 font-medium text-white/90 backdrop-blur-sm ${className}`}>
      Foto: {image.credit}
    </span>
  )
}
