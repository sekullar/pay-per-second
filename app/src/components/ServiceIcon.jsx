import { memo } from 'react'
import { BookOpen, Bot, BrainCircuit, Brush, Film, Music, Newspaper, Palette, Tv, TrendingUp } from 'lucide-react'
import { siApplemusic, siApplepodcasts, siClaude, siGithubcopilot, siMedium, siNetflix, siSpotify, siYoutube } from 'simple-icons'

// Gerçek marka logoları (simple-icons). Pakette olmayan markalar için marka renginde lucide ikonu.
// Kontratta ikon alanı yok, bu yüzden isimle eşliyoruz.
const BRAND = [
  [/netflix/i, { si: siNetflix }],
  [/youtube/i, { si: siYoutube }],
  [/spotify/i, { si: siSpotify }],
  [/claude/i, { si: siClaude }],
  [/copilot/i, { si: siGithubcopilot, color: '#7aa7ff' }],
  [/podcast/i, { si: siApplepodcasts, color: '#b36bff' }],
  [/apple music/i, { si: siApplemusic }],
  [/medium/i, { si: siMedium, color: '#E8EAE6' }],
  [/disney/i, { Icon: Tv, color: '#4f7dff' }],
  [/chatgpt|gpt|openai/i, { Icon: Bot, color: '#10c797' }],
  [/midjourney/i, { Icon: Palette, color: '#c78cff' }],
  [/bloomberg/i, { Icon: TrendingUp, color: '#ffb020' }],
  [/economist/i, { Icon: Newspaper, color: '#ff3b30' }],
  [/kitap|book|kindle/i, { Icon: BookOpen, color: '#7eb88a' }],
]
const BY_CAT = {
  Video: { Icon: Film, color: '#ff6b7a' },
  AI: { Icon: BrainCircuit, color: '#5df2c4' },
  Music: { Icon: Music, color: '#4ade80' },
  News: { Icon: Newspaper, color: '#fbbf24' },
}

function resolve(name = '', category = '') {
  for (const [re, spec] of BRAND) {
    if (re.test(name)) {
      if (spec.si) return { si: spec.si, color: spec.color || `#${spec.si.hex}` }
      return spec
    }
  }
  return BY_CAT[category] || { Icon: Brush, color: '#B8E05A' }
}

const ServiceIcon = memo(function ServiceIcon({ name, category, size = 'md' }) {
  const spec = resolve(name, category)
  const { color } = spec
  const box = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-lg'
  const px = size === 'sm' ? 16 : 20
  return (
    <span
      className={`relative grid shrink-0 place-items-center bg-white/[0.04] ${box}`}
      style={{ color }}
    >
      {spec.si ? (
        <svg role="img" aria-label={spec.si.title} viewBox="0 0 24 24" width={px} height={px} fill="currentColor">
          <path d={spec.si.path} />
        </svg>
      ) : (
        <spec.Icon size={px} strokeWidth={2} />
      )}
    </span>
  )
})

export default ServiceIcon
