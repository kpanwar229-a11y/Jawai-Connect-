import {
  Binoculars,
  Bird,
  BookOpen,
  Building2,
  Bus,
  CalendarDays,
  Camera,
  Car,
  Clock,
  Compass,
  Droplets,
  FileText,
  Globe,
  Info,
  Landmark,
  Mail,
  Map,
  MapPin,
  Mountain,
  Plane,
  PlusCircle,
  Route,
  ShieldCheck,
  Sun,
  Tent,
  Train,
  Users,
  Wallet,
} from 'lucide-react';

interface TopicIconProps {
  topic: string;
  className?: string;
}

/**
 * Returns a consistent, topic-matched Lucide icon for any guide slug,
 * section heading, article topic, or navigation label across the site.
 */
export function TopicIcon({ topic, className = 'w-4 h-4 shrink-0' }: TopicIconProps) {
  const key = topic.toLowerCase();

  if (/fly|flight|air|airport|international|usa|uk|canada|australia|visa|golden-triangle/.test(key)) {
    return <Plane className={className} aria-hidden="true" />;
  }
  if (/train|rail|falna|jwb|station|irctc/.test(key)) {
    return <Train className={className} aria-hidden="true" />;
  }
  if (/bus|coach|highway|circuit|desert|udaipur-to-jawai|ranakpur-kumbhalgarh/.test(key)) {
    return <Bus className={className} aria-hidden="true" />;
  }
  if (/how-to-reach|route|direction|transfer|getting there|reach/.test(key)) {
    return <Route className={className} aria-hidden="true" />;
  }
  if (/car|driver|cab|drive|parking|fuel|road/.test(key)) {
    return <Car className={className} aria-hidden="true" />;
  }
  if (/bird|flamingo|crane|migratory|avian/.test(key)) {
    return <Bird className={className} aria-hidden="true" />;
  }
  if (/dam|water|gauge|spillway|monsoon|reservoir|lake|wetland/.test(key)) {
    return <Droplets className={className} aria-hidden="true" />;
  }
  if (/camp|tent|glamp/.test(key)) {
    return <Tent className={className} aria-hidden="true" />;
  }
  if (/hotel|resort|stay|lodge|room|accommodation|list-property|claim/.test(key)) {
    return <Building2 className={className} aria-hidden="true" />;
  }
  if (/leopard|safari|wildlife|sighting|gypsy|track|spotted|big cat|ranthambore/.test(key)) {
    return <Binoculars className={className} aria-hidden="true" />;
  }
  if (/rabari|heritage|culture|temple|fort|village|marwari|phrase|history/.test(key)) {
    return <Landmark className={className} aria-hidden="true" />;
  }
  if (/photo|gallery|camera|lens|frame|dawn|sunset|golden hour/.test(key)) {
    return <Camera className={className} aria-hidden="true" />;
  }
  if (/best-time|season|weather|temperature|summer|winter|climate/.test(key)) {
    return <Sun className={className} aria-hidden="true" />;
  }
  if (/timing|hour|clock|schedule|morning|evening|sunrise|sunset/.test(key)) {
    return <Clock className={className} aria-hidden="true" />;
  }
  if (/itinerary|day-trip|3-day|10-day|2-week|plan|trip-pass|calendar|month/.test(key)) {
    return <CalendarDays className={className} aria-hidden="true" />;
  }
  if (/safe|safety|essential|packing|health|medical|emergency|solo|privacy|disclaimer|legal|terms/.test(key)) {
    return <ShieldCheck className={className} aria-hidden="true" />;
  }
  if (/budget|cost|price|fee|rate|currency|money|usd|inr|gbp/.test(key)) {
    return <Wallet className={className} aria-hidden="true" />;
  }
  if (/review|community|guest|traveler|testimonial|story/.test(key)) {
    return <Users className={className} aria-hidden="true" />;
  }
  if (/contact|inquiry|email|correction/.test(key)) {
    return <Mail className={className} aria-hidden="true" />;
  }
  if (/add|list|register|submit/.test(key)) {
    return <PlusCircle className={className} aria-hidden="true" />;
  }
  if (/map|location|gps|coord|area|nearby/.test(key)) {
    return <Map className={className} aria-hidden="true" />;
  }
  if (/place|bera|perwa|sena|bijapur|bisalpur|sumerpur|nana/.test(key)) {
    return <MapPin className={className} aria-hidden="true" />;
  }
  if (/about-jawai|hill|granite|aravalli|rock|landscape/.test(key)) {
    return <Mountain className={className} aria-hidden="true" />;
  }
  if (/article|journal|blog|guide|chapter|faq|tip/.test(key)) {
    return <BookOpen className={className} aria-hidden="true" />;
  }
  if (/country|world|global|overseas/.test(key)) {
    return <Globe className={className} aria-hidden="true" />;
  }
  if (/about|info/.test(key)) {
    return <Info className={className} aria-hidden="true" />;
  }
  if (/policy|note/.test(key)) {
    return <FileText className={className} aria-hidden="true" />;
  }
  return <Compass className={className} aria-hidden="true" />;
}
