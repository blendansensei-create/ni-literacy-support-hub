import { BookBand } from '../data/bookBands';
import { BOOK_COVER_SVG_STYLES } from '../data/readingPassages';

interface PassageIllustrationProps {
  passageId: string;
  band: BookBand;
  title: string;
}

/**
 * 100% offline, lightweight pastel inline SVG storybook illustrations matched
 * to each starter Running Record passage, plus a cheerful band-coloured
 * storybook emblem for AI-generated passages.
 */
export function PassageIllustration({
  passageId,
  band,
  title,
}: PassageIllustrationProps) {
  const palette = BOOK_COVER_SVG_STYLES[band.id];

  switch (passageId) {
    // Green — Pip the Robin (robin on a wooden gate beside green grass & apple bough)
    case 'passage-green-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#EFFDF5" />
          {/* Soft morning sky & sun */}
          <circle cx="146" cy="24" r="13" fill="#FEF08A" />
          <path d="M0 84 Q45 76 90 82 T180 80 L180 112 L0 112 Z" fill="#BBF7D0" />
          {/* Wooden garden gate */}
          <rect x="28" y="54" width="124" height="7" rx="3" fill="#D9A066" />
          <rect x="28" y="72" width="124" height="7" rx="3" fill="#D9A066" />
          <rect x="40" y="48" width="9" height="44" rx="3" fill="#C48A52" />
          <rect x="85" y="48" width="9" height="44" rx="3" fill="#C48A52" />
          <rect x="131" y="48" width="9" height="44" rx="3" fill="#C48A52" />
          {/* Apple tree branch top-left */}
          <path d="M0 24 Q24 28 42 18" stroke="#9A6B42" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="22" cy="18" rx="9" ry="5" fill="#86EFAC" />
          <circle cx="34" cy="25" r="5" fill="#FCA5A5" />
          {/* Pip the Robin perched on the gate */}
          <g transform="translate(68, 22)">
            {/* Tail */}
            <path d="M12 24 L2 32 L10 34 Z" fill="#78563A" />
            {/* Legs */}
            <line x1="21" y1="30" x2="20" y2="37" stroke="#78563A" strokeWidth="2" strokeLinecap="round" />
            <line x1="27" y1="30" x2="28" y2="37" stroke="#78563A" strokeWidth="2" strokeLinecap="round" />
            {/* Body */}
            <ellipse cx="24" cy="22" rx="14" ry="11" fill="#8B684C" />
            {/* Bright red breast */}
            <ellipse cx="30" cy="23" rx="8.5" ry="8" fill="#EF4444" />
            {/* Wing */}
            <ellipse cx="19" cy="22" rx="7" ry="4.5" fill="#6B4C35" transform="rotate(-12 19 22)" />
            {/* Head */}
            <circle cx="33" cy="12" r="8" fill="#8B684C" />
            <circle cx="35.5" cy="11" r="1.8" fill="#1E293B" />
            <circle cx="36.2" cy="10.4" r="0.6" fill="#FFFFFF" />
            {/* Beak */}
            <path d="M40 12 L47 14 L40 16 Z" fill="#F59E0B" />
          </g>
        </svg>
      );

    // Orange — The Rainy Breaktime Fort (cosy fort, cushions, picture books & rainy window)
    case 'passage-orange-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#FFF7ED" />
          {/* Rainy classroom window */}
          <rect x="114" y="14" width="50" height="38" rx="6" fill="#E0F2FE" stroke="#FDBA74" strokeWidth="3" />
          <line x1="139" y1="14" x2="139" y2="52" stroke="#FDBA74" strokeWidth="2" />
          <line x1="114" y1="33" x2="164" y2="33" stroke="#FDBA74" strokeWidth="2" />
          {/* Pastel raindrops */}
          <line x1="124" y1="20" x2="122" y2="27" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="150" y1="21" x2="148" y2="28" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="129" y1="38" x2="127" y2="45" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="155" y1="39" x2="153" y2="46" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          {/* Floor */}
          <rect x="0" y="88" width="180" height="24" fill="#FED7AA" />
          {/* Foam block fort pillars + cosy blanket roof */}
          <rect x="22" y="52" width="16" height="40" rx="4" fill="#FB923C" />
          <rect x="86" y="52" width="16" height="40" rx="4" fill="#FB923C" />
          <path d="M14 54 L62 24 L110 54 Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" strokeLinejoin="round" />
          {/* Cushions inside */}
          <ellipse cx="52" cy="84" rx="14" ry="8" fill="#FDA4AF" />
          <ellipse cx="72" cy="85" rx="12" ry="7" fill="#93C5FD" />
          {/* Open storybook */}
          <path d="M118 82 Q130 76 142 82 Q154 76 166 82 L166 96 Q154 90 142 96 Q130 90 118 96 Z" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2" />
          <line x1="142" y1="82" x2="142" y2="96" stroke="#EA580C" strokeWidth="1.5" />
        </svg>
      );

    // Turquoise — The Missing Brass Whistle (magpie, goalpost & shining brass whistle)
    case 'passage-turquoise-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#F0FDFA" />
          {/* Grass pitch */}
          <path d="M0 82 Q90 76 180 82 L180 112 L0 112 Z" fill="#99F6E4" />
          {/* Goalpost */}
          <path d="M22 86 L22 36 L82 36 L82 86" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M22 36 L82 36" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="3 3" />
          {/* Magpie perched on crossbar */}
          <g transform="translate(36, 12)">
            <path d="M8 18 L-4 28 L6 26 Z" fill="#1E293B" />
            <ellipse cx="18" cy="18" rx="11" ry="7" fill="#1E293B" />
            <ellipse cx="20" cy="20" rx="6.5" ry="4" fill="#FFFFFF" />
            <circle cx="27" cy="12" r="5.5" fill="#1E293B" />
            <circle cx="28.5" cy="11" r="1.1" fill="#FFFFFF" />
            <path d="M32 12 L38 14 L32 15 Z" fill="#64748B" />
          </g>
          {/* Gleaming brass whistle on grass */}
          <g transform="translate(106, 56)">
            <circle cx="18" cy="22" r="11" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
            <rect x="24" y="14" width="22" height="11" rx="4" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
            <circle cx="18" cy="22" r="4" fill="#FEF3C7" />
            {/* Sparkles */}
            <path d="M44 4 L46 9 L51 11 L46 13 L44 18 L42 13 L37 11 L42 9 Z" fill="#FACC15" />
          </g>
        </svg>
      );

    // Purple — Lanterns by the Lough (glowing paper lanterns, twilight water & white swan)
    case 'passage-purple-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#312E81" />
          {/* Soft purple twilight glow */}
          <rect width="180" height="68" rx="16" fill="#4C1D95" fillOpacity="0.6" />
          {/* Stars */}
          <circle cx="24" cy="18" r="1.6" fill="#FEF08A" />
          <circle cx="152" cy="22" r="2" fill="#FEF08A" />
          <circle cx="122" cy="14" r="1.4" fill="#E9D5FF" />
          {/* Lough water */}
          <rect x="0" y="66" width="180" height="46" fill="#1E3A8A" />
          <path d="M16 80 Q32 77 48 80 M112 86 Q132 83 152 86" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" fill="none" />
          {/* Three glowing willow paper lanterns */}
          <g>
            <line x1="40" y1="0" x2="40" y2="28" stroke="#E9D5FF" strokeWidth="1.5" />
            <circle cx="40" cy="36" r="11" fill="#FDE047" fillOpacity="0.3" />
            <circle cx="40" cy="36" r="8" fill="#FBBF24" />
            <line x1="76" y1="0" x2="76" y2="22" stroke="#E9D5FF" strokeWidth="1.5" />
            <circle cx="76" cy="30" r="10" fill="#FB923C" fillOpacity="0.3" />
            <circle cx="76" cy="30" r="7" fill="#FDBA74" />
            <line x1="108" y1="0" x2="108" y2="30" stroke="#E9D5FF" strokeWidth="1.5" />
            <circle cx="108" cy="38" r="11" fill="#FDE047" fillOpacity="0.28" />
            <circle cx="108" cy="38" r="7.5" fill="#FDE68A" />
          </g>
          {/* White swan on lough */}
          <g transform="translate(108, 60)">
            <ellipse cx="26" cy="24" rx="16" ry="8" fill="#FFFFFF" />
            <path d="M14 22 Q10 8 18 6 Q23 5 22 11" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M22 9 L27 11 L22 12 Z" fill="#F97316" />
          </g>
        </svg>
      );

    // Gold — The Secret of the Orchard Map (parchment map, compass rose & apple trees)
    case 'passage-gold-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#FEFCE8" />
          {/* Folded cream parchment map */}
          <rect x="20" y="16" width="140" height="80" rx="8" fill="#FEF3C7" stroke="#CA8A04" strokeWidth="2" />
          <line x1="66" y1="16" x2="66" y2="96" stroke="#D97706" strokeWidth="1.2" strokeOpacity="0.35" />
          <line x1="114" y1="16" x2="114" y2="96" stroke="#D97706" strokeWidth="1.2" strokeOpacity="0.35" />
          {/* Dotted trail to X */}
          <path d="M40 74 Q68 58 92 64 T132 46" stroke="#92400E" strokeWidth="2.2" strokeDasharray="4 4" fill="none" strokeLinecap="round" />
          {/* Mini orchard trees */}
          <circle cx="44" cy="40" r="10" fill="#86EFAC" />
          <rect x="42" y="48" width="4" height="10" fill="#92400E" />
          <circle cx="84" cy="36" r="10" fill="#86EFAC" />
          <rect x="82" y="44" width="4" height="10" fill="#92400E" />
          {/* Crisp X mark */}
          <path d="M126 40 L138 52 M138 40 L126 52" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
          {/* Tiny compass bottom-right */}
          <circle cx="138" cy="76" r="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.8" />
          <path d="M138 69 L140.5 76 L138 83 L135.5 76 Z" fill="#CA8A04" />
        </svg>
      );

    // White — Bridge Builders of Room Nine (rolled paper truss bridge & metal washers)
    case 'passage-white-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#F1F5F9" />
          {/* Two classroom desks */}
          <rect x="8" y="64" width="32" height="40" rx="4" fill="#CBD5E1" />
          <rect x="140" y="64" width="32" height="40" rx="4" fill="#CBD5E1" />
          {/* Rolled newspaper bridge deck */}
          <rect x="28" y="54" width="124" height="10" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          {/* Triangular paper supports underneath */}
          <path d="M40 64 L60 86 L80 64 L100 86 L120 64 L140 86" stroke="#64748B" strokeWidth="3" strokeLinejoin="round" fill="none" />
          {/* Masking tape accents */}
          <rect x="55" y="52" width="12" height="14" rx="2" fill="#FEF08A" fillOpacity="0.85" />
          <rect x="113" y="52" width="12" height="14" rx="2" fill="#FEF08A" fillOpacity="0.85" />
          {/* Stacked metal washers in centre */}
          <rect x="78" y="45" width="24" height="5" rx="2" fill="#64748B" />
          <rect x="80" y="38" width="20" height="5" rx="2" fill="#94A3B8" />
          <rect x="82" y="31" width="16" height="5" rx="2" fill="#64748B" />
        </svg>
      );

    // Lime — Night Watch on the Causeway Coast (basalt stones, Rathlin lighthouse beam & stars)
    case 'passage-lime-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#1E293B" />
          {/* Constellations */}
          <circle cx="28" cy="20" r="1.8" fill="#FEF08A" />
          <circle cx="48" cy="14" r="1.5" fill="#FFFFFF" />
          <circle cx="64" cy="26" r="1.6" fill="#FEF08A" />
          <line x1="28" y1="20" x2="48" y2="14" stroke="#94A3B8" strokeWidth="0.8" strokeOpacity="0.6" />
          <line x1="48" y1="14" x2="64" y2="26" stroke="#94A3B8" strokeWidth="0.8" strokeOpacity="0.6" />
          {/* Lighthouse beam */}
          <path d="M138 38 L24 26 L24 54 Z" fill="#FEF9C3" fillOpacity="0.22" />
          {/* Atlantic water */}
          <rect x="0" y="68" width="180" height="44" fill="#0F4C81" />
          {/* Distant island + lighthouse */}
          <path d="M116 70 Q138 56 164 70 Z" fill="#334155" />
          <rect x="135" y="40" width="8" height="22" rx="2" fill="#F8FAFC" />
          <circle cx="139" cy="39" r="3.5" fill="#FDE047" />
          {/* Basalt stepping stones foreground */}
          <rect x="10" y="84" width="22" height="28" rx="3" fill="#475569" stroke="#64748B" strokeWidth="1.5" />
          <rect x="34" y="76" width="24" height="36" rx="3" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
          <rect x="60" y="88" width="22" height="24" rx="3" fill="#475569" stroke="#64748B" strokeWidth="1.5" />
        </svg>
      );

    // Grey — The Clockmaker’s Apprentice (clock face, interlocking brass gears & lens)
    case 'passage-grey-1':
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Story illustration for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill="#F1F5F9" />
          {/* Warm wooden workbench top */}
          <rect x="0" y="84" width="180" height="28" fill="#E2C6A6" />
          {/* Town clockface */}
          <circle cx="62" cy="54" r="30" fill="#FFFBEB" stroke="#475569" strokeWidth="3.5" />
          <circle cx="62" cy="54" r="24" fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="2 5" />
          <line x1="62" y1="54" x2="62" y2="36" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <line x1="62" y1="54" x2="76" y2="54" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="62" cy="54" r="3" fill="#CA8A04" />
          {/* Brass gears */}
          <circle cx="122" cy="48" r="15" fill="#FDE68A" stroke="#B45309" strokeWidth="3" strokeDasharray="5 3" />
          <circle cx="122" cy="48" r="5" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
          <circle cx="144" cy="70" r="10" fill="#FCD34D" stroke="#92400E" strokeWidth="2.5" strokeDasharray="4 2.5" />
          <circle cx="144" cy="70" r="3.5" fill="#FFFBEB" />
          {/* Magnifying lens */}
          <circle cx="110" cy="70" r="11" fill="#E0F2FE" fillOpacity="0.6" stroke="#475569" strokeWidth="2.5" />
          <line x1="118" y1="78" x2="128" y2="90" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    // Cheerful Book-Band-Coloured Storybook Badge for AI-generated passages
    default:
      return (
        <svg
          viewBox="0 0 180 112"
          className="w-full h-full"
          role="img"
          aria-label={`Storybook emblem for ${title}`}
        >
          <rect width="180" height="112" rx="16" fill={palette.coverFill} />
          {/* Subtle decorative sparkles */}
          <circle cx="28" cy="26" r="4" fill={palette.accentFill} />
          <circle cx="152" cy="28" r="5" fill={palette.accentFill} />
          <path
            d="M142 74 L144.5 80 L150.5 82.5 L144.5 85 L142 91 L139.5 85 L133.5 82.5 L139.5 80 Z"
            fill={palette.ribbonFill}
            fillOpacity="0.45"
          />
          {/* Open storybook */}
          <g transform="translate(38, 22)">
            <path
              d="M52 16 C38 8 18 8 4 14 L4 64 C18 58 38 58 52 66 C66 58 86 58 100 64 L100 14 C86 8 66 8 52 16 Z"
              fill="#FFFFFF"
              stroke={palette.spineFill}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="52" y1="16" x2="52" y2="66" stroke={palette.spineFill} strokeWidth="2" />
            <line x1="16" y1="28" x2="40" y2="28" stroke={palette.accentFill} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="16" y1="38" x2="36" y2="38" stroke={palette.accentFill} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="16" y1="48" x2="32" y2="48" stroke={palette.accentFill} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="64" y1="28" x2="88" y2="28" stroke={palette.ribbonFill} strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.55" />
            <line x1="64" y1="38" x2="84" y2="38" stroke={palette.accentFill} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="64" y1="48" x2="80" y2="48" stroke={palette.accentFill} strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </svg>
      );
  }
}
