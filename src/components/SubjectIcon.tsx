import {
  Activity,
  BookOpen,
  BookOpenCheck,
  Calculator,
  Compass,
  Feather,
  Globe,
  Languages,
  MoonStar,
  Music,
  Palette,
  ScrollText,
  Shield,
  Sprout,
} from 'lucide-react';

export function SubjectIcon({ id, className = 'w-6 h-6' }: { id: string; className?: string }) {
  switch (id) {
    case 'pai':
      return <MoonStar className={className} />;
    case 'pancasila':
      return <Shield className={className} />;
    case 'bindo':
      return <Feather className={className} />;
    case 'mtk':
      return <Calculator className={className} />;
    case 'ipas':
      return <Sprout className={className} />;
    case 'pjok':
      return <Activity className={className} />;
    case 'seni':
      return <Palette className={className} />;
    case 'senimusik':
      return <Music className={className} />;
    case 'bing':
      return <Languages className={className} />;
    case 'bjawa':
      return <ScrollText className={className} />;
    case 'btq':
      return <BookOpenCheck className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'compass':
      return <Compass className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}
