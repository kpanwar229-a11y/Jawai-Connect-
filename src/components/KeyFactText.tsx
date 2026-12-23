import { Fragment, type ReactNode } from 'react';

/**
 * Reusable bold hard-red underlined emphasis for genuinely important,
 * high-value traveler facts (timings, distances, prices, stations, rules, safety).
 */
export function KeyFact({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <strong
      className={`font-semibold text-[#B91C1C] underline decoration-[#B91C1C] decoration-2 underline-offset-[3px] ${className}`.trim()}
    >
      {children}
    </strong>
  );
}

/**
 * Curated, high-precision patterns matching only genuinely important &
 * informative Jawai travel facts. Ordered longest/most-specific first.
 */
const IMPORTANT_FACT_PATTERN = new RegExp(
  [
    // Official station / airport / highway identifiers
    'Udaipur Maharana Pratap Airport\\s*\\(UDR\\)',
    'Jodhpur Airport\\s*\\(JDH\\)',
    'Jawai Bandh\\s*\\(JWB\\)',
    'Falna Junction\\s*\\(FA\\)',
    'Mori Bera\\s*\\(MOI\\)',
    '\\b(?:UDR|JDH|JWB|MOI|DEL|BOM)\\s*(?:airport|junction|station)?\\b(?=\\)|,|\\.|\\s|$)',
    '\\bNH\\s*62\\b',

    // Dam specifications & wildlife baseline facts
    '\\b61\\.25\\s*ft\\b',
    '\\b13\\s+spillway\\s+gates\\b',
    '\\b55\\+\\s*(?:free-roaming\\s+)?leopards?\\b',
    '\\bfree-roaming\\s+leopards?\\b',
    '\\bno\\s+fenced\\s+lottery\\s+gates\\b',
    '\\bno\\s+single\\s+government\\s+(?:safari\\s+)?gate\\b',
    '\\bno\\s+middlemen\\b',
    '\\bzero\\s+middlemen\\b',
    '\\bopen\\s+4[x×]4\\s+(?:Maruti\\s+)?(?:Gypsy|Thar)\\b',
    '\\bsince\\s+1957\\b',

    // Currency & price ranges (USD, GBP, EUR, CAD, AUD, INR)
    '(?:~|₹|\\$|£|€|USD\\s*|GBP\\s*|CAD\\s*|AUD\\s*|EUR\\s*)\\d[\\d,]*(?:\\.\\d+)?(?:\\s*[–\\-]\\s*(?:₹|\\$|£|€)?\\d[\\d,]*(?:\\.\\d+)?\\+?\\s*(?:USD|GBP|CAD|AUD|EUR|INR|\\/drive|\\/night|per\\s+drive|per\\s+night)?|\\+?\\s*(?:USD|GBP|CAD|AUD|EUR|INR|\\/drive|\\/night))',

    // Exact clock windows & safari timings (e.g. 5:30–8:30 AM, 4:00 PM)
    '\\b\\d{1,2}:\\d{2}(?:\\s*[–\\-]\\s*\\d{1,2}:\\d{2})?\\s*(?:AM|PM|IST)\\b',

    // Peak seasons & month ranges
    '\\b(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\s*(?:to|–|\\-)\\s*(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\b',

    // Exact distances, durations & numeric measurements
    '~?\\b\\d+(?:\\.\\d+)?(?:\\s*[–\\-]\\s*\\d+(?:\\.\\d+)?)?\\s*(?:km|ft|hrs?|hours?|minutes?|mins?|MCFT|°C|°F)\\b',
    '\\b\\d+(?:\\.\\d+)?\\-hour\\s+(?:drive|route|safari|transfer)\\b',

    // Visa, safety, verification & booking rules
    '\\bIndian\\s+e-Visa\\b',
    '\\be-Visa\\b',
    '\\b6\\s+months?\\s+validity\\b',
    '\\bvalid\\s+passport\\b',
    '\\b100%\\s+[Ff]ree\\b',
    '\\bdo\\s+not\\s+process\\s+payments\\b',
    '\\bdoes\\s+not\\s+process\\s+payments(?:\\s+or\\s+set\\s+tariffs)?\\b',
    '\\balways\\s+agree\\s+on\\s+safari\\s+hours\\b',
    '\\bkeep\\s+a\\s+safe\\s+distance\\b',
    '\\bdo\\s+not\\s+feed\\b',
    '\\bnever\\s+use\\s+flash\\b',
    '\\bflash\\s+photography\\b',
    '\\bpre-booked\\s+(?:private\\s+)?transfers?\\b',
    '\\bATMs?\\b',
  ].join('|'),
  'gi'
);

interface HighlightImportantTextProps {
  text: string;
  /** Cap highlights per text block so prose stays clean and scannable. */
  maxHighlights?: number;
}

/**
 * Safely scans plain text and wraps only the most important & informative facts
 * in bold hard-red underlined <KeyFact> elements without ever using raw HTML.
 */
export function HighlightImportantText({
  text,
  maxHighlights = 4,
}: HighlightImportantTextProps) {
  if (!text) return null;

  const nodes: ReactNode[] = [];
  const regex = new RegExp(IMPORTANT_FACT_PATTERN.source, 'gi');
  let lastIndex = 0;
  let matchCount = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null && matchCount < maxHighlights) {
    const start = match.index;
    const raw = match[0];
    const end = start + raw.length;

    // Skip anything that looks like part of a URL or email
    const prefix = text.slice(Math.max(0, start - 10), start);
    if (/(?:https?:\/\/|www\.|@|\/)$/i.test(prefix)) {
      continue;
    }

    // Ignore bare 2-3 letter tokens that weren't standalone codes
    const cleaned = raw.trim();
    if (!cleaned || cleaned.length < 3) {
      continue;
    }

    if (start > lastIndex) {
      nodes.push(<Fragment key={`t-${lastIndex}`}>{text.slice(lastIndex, start)}</Fragment>);
    }

    nodes.push(<KeyFact key={`k-${start}`}>{cleaned}</KeyFact>);
    lastIndex = end;
    matchCount += 1;
  }

  if (matchCount === 0) {
    return <>{text}</>;
  }

  if (lastIndex < text.length) {
    nodes.push(<Fragment key={`t-end`}>{text.slice(lastIndex)}</Fragment>);
  }

  return <>{nodes}</>;
}
