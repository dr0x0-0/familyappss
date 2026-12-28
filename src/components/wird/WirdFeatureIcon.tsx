import {
  Bell,
  BookOpen,
  CalendarDays,
  CircleDot,
  Clock,
  Compass,
  Eye,
  Headphones,
  HeartHandshake,
  Languages,
  LayoutGrid,
  BookMarked,
  SunMoon,
  WifiOff,
} from 'lucide-react';
import type { WirdFeatureItem } from '../../data/wirdHqData';

export function WirdFeatureIcon({
  icon,
  className = 'h-5 w-5',
}: {
  icon: WirdFeatureItem['icon'];
  className?: string;
}) {
  switch (icon) {
    case 'book-open':
      return <BookOpen className={className} strokeWidth={1.65} />;
    case 'headphones':
      return <Headphones className={className} strokeWidth={1.65} />;
    case 'clock':
      return <Clock className={className} strokeWidth={1.65} />;
    case 'bell':
      return <Bell className={className} strokeWidth={1.65} />;
    case 'compass':
      return <Compass className={className} strokeWidth={1.65} />;
    case 'sun-moon':
      return <SunMoon className={className} strokeWidth={1.65} />;
    case 'circle-dot':
      return <CircleDot className={className} strokeWidth={1.65} />;
    case 'heart-handshake':
      return <HeartHandshake className={className} strokeWidth={1.65} />;
    case 'sparkles':
      return <BookMarked className={className} strokeWidth={1.65} />;
    case 'calendar-days':
      return <CalendarDays className={className} strokeWidth={1.65} />;
    case 'layout-grid':
      return <LayoutGrid className={className} strokeWidth={1.65} />;
    case 'languages':
      return <Languages className={className} strokeWidth={1.65} />;
    case 'eye':
      return <Eye className={className} strokeWidth={1.65} />;
    case 'wifi-off':
      return <WifiOff className={className} strokeWidth={1.65} />;
  }
}
