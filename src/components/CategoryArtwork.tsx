import {
  BookOpen,
  Code2,
  Database,
  Globe,
  Music,
  Palette,
} from 'lucide-react';
import { SkillCategory } from '../types/skillswap';

export const CATEGORY_STYLE: Record<
  SkillCategory,
  {
    surface: string;
    cardTint: string;
    icon: typeof Code2;
    subtitle: string;
  }
> = {
  Programming: {
    surface: '#FFE18A',
    cardTint: '#FFF9E8',
    icon: Code2,
    subtitle: 'Python, Java, C++, and modern Web Development',
  },
  Design: {
    surface: '#F5B9CC',
    cardTint: '#FDF1F5',
    icon: Palette,
    subtitle: 'UI/UX wireframing, Figma prototyping, and visual craft',
  },
  'Data Science': {
    surface: '#C8E5C2',
    cardTint: '#F2F9F0',
    icon: Database,
    subtitle: 'Data Analysis, Excel workflows, and ML fundamentals',
  },
  Languages: {
    surface: '#F5B9CC',
    cardTint: '#FFF9F3',
    icon: Globe,
    subtitle: 'Conversational fluency and structured communication',
  },
  Music: {
    surface: '#FFE18A',
    cardTint: '#FFF9E8',
    icon: Music,
    subtitle: 'Acoustic guitar chords, strumming, and rhythm practice',
  },
  'Academic Skills': {
    surface: '#C8E5C2',
    cardTint: '#F2F9F0',
    icon: BookOpen,
    subtitle: 'Public speaking, pitches, and study frameworks',
  },
};

interface CategoryIllustrationProps {
  category: SkillCategory;
  size?: 'sm' | 'md';
}

export function CategoryIllustration({
  category,
  size = 'md',
}: CategoryIllustrationProps) {
  const style = CATEGORY_STYLE[category];
  const width = size === 'sm' ? 68 : 88;
  const height = size === 'sm' ? 52 : 66;

  return (
    <div
      className="rounded-lg flex items-center justify-center shrink-0 border border-[#202124]/15"
      style={{
        backgroundColor: style.surface,
        width: size === 'sm' ? 76 : 104,
        height: size === 'sm' ? 60 : 80,
      }}
      aria-hidden="true"
    >
      {category === 'Programming' && (
        <svg width={width} height={height} viewBox="0 0 88 66" fill="none">
          <rect x="8" y="8" width="72" height="50" rx="6" fill="#FFFFFF" stroke="#202124" strokeWidth="1.6" />
          <rect x="8" y="8" width="72" height="11" rx="6" fill="#202124" />
          <circle cx="16" cy="13.5" r="1.8" fill="#F5B9CC" />
          <circle cx="22" cy="13.5" r="1.8" fill="#FFE18A" />
          <circle cx="28" cy="13.5" r="1.8" fill="#C8E5C2" />
          <path d="M24 31L18 36.5L24 42" stroke="#202124" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 31L42 36.5L36 42" stroke="#202124" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 29L28 44" stroke="#202124" strokeWidth="2" strokeLinecap="round" />
          <rect x="49" y="31" width="21" height="4" rx="2" fill="#F5B9CC" />
          <rect x="49" y="39" width="14" height="4" rx="2" fill="#C8E5C2" />
        </svg>
      )}

      {category === 'Design' && (
        <svg width={width} height={height} viewBox="0 0 88 66" fill="none">
          <rect x="10" y="10" width="48" height="44" rx="6" fill="#FFFFFF" stroke="#202124" strokeWidth="1.6" />
          <rect x="17" y="18" width="18" height="14" rx="3" fill="#FFE18A" stroke="#202124" strokeWidth="1.4" />
          <circle cx="44" cy="25" r="6" fill="#C8E5C2" stroke="#202124" strokeWidth="1.4" />
          <rect x="17" y="38" width="34" height="6" rx="2" fill="#F5B9CC" />
          <path d="M62 16L74 28L60 50L52 42L62 16Z" fill="#202124" stroke="#202124" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="63" cy="29" r="2.2" fill="#FFF9F3" />
        </svg>
      )}

      {category === 'Data Science' && (
        <svg width={width} height={height} viewBox="0 0 88 66" fill="none">
          <rect x="10" y="10" width="68" height="46" rx="6" fill="#FFFFFF" stroke="#202124" strokeWidth="1.6" />
          <rect x="20" y="33" width="8" height="15" rx="2" fill="#F5B9CC" stroke="#202124" strokeWidth="1.3" />
          <rect x="33" y="25" width="8" height="23" rx="2" fill="#202124" />
          <rect x="46" y="29" width="8" height="19" rx="2" fill="#FFE18A" stroke="#202124" strokeWidth="1.3" />
          <rect x="59" y="19" width="8" height="29" rx="2" fill="#C8E5C2" stroke="#202124" strokeWidth="1.3" />
          <path d="M22 25L37 18L50 22L63 14" stroke="#202124" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="63" cy="14" r="2.5" fill="#F5B9CC" stroke="#202124" strokeWidth="1.2" />
        </svg>
      )}

      {category === 'Languages' && (
        <svg width={width} height={height} viewBox="0 0 88 66" fill="none">
          <rect x="10" y="12" width="42" height="26" rx="6" fill="#FFFFFF" stroke="#202124" strokeWidth="1.6" />
          <path d="M20 38L18 45L27 38" fill="#FFFFFF" stroke="#202124" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="18" y="20" width="24" height="4" rx="2" fill="#202124" />
          <rect x="18" y="28" width="16" height="3.5" rx="1.75" fill="#C8E5C2" />
          <rect x="38" y="28" width="40" height="24" rx="6" fill="#FFE18A" stroke="#202124" strokeWidth="1.6" />
          <rect x="46" y="36" width="22" height="3.5" rx="1.75" fill="#202124" />
          <rect x="46" y="43" width="14" height="3.5" rx="1.75" fill="#FFFFFF" />
        </svg>
      )}

      {category === 'Music' && (
        <svg width={width} height={height} viewBox="0 0 88 66" fill="none">
          <rect x="12" y="10" width="64" height="46" rx="6" fill="#FFFFFF" stroke="#202124" strokeWidth="1.6" />
          <circle cx="31" cy="40" r="6.5" fill="#F5B9CC" stroke="#202124" strokeWidth="1.6" />
          <circle cx="54" cy="36" r="6.5" fill="#C8E5C2" stroke="#202124" strokeWidth="1.6" />
          <path d="M37.5 40V20L60.5 16V36" stroke="#202124" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M37.5 25.5L60.5 21.5" stroke="#202124" strokeWidth="2" />
        </svg>
      )}

      {category === 'Academic Skills' && (
        <svg width={width} height={height} viewBox="0 0 88 66" fill="none">
          <path d="M14 16C24 14 34 15 44 20V52C34 47 24 46 14 48V16Z" fill="#FFFFFF" stroke="#202124" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M74 16C64 14 54 15 44 20V52C54 47 64 46 74 48V16Z" fill="#FFF9F3" stroke="#202124" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="20" y="25" width="16" height="3.5" rx="1.75" fill="#202124" />
          <rect x="20" y="33" width="13" height="3.5" rx="1.75" fill="#F5B9CC" />
          <rect x="52" y="25" width="16" height="3.5" rx="1.75" fill="#202124" />
          <rect x="52" y="33" width="13" height="3.5" rx="1.75" fill="#FFE18A" />
        </svg>
      )}
    </div>
  );
}
