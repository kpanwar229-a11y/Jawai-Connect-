import { ExternalLink, Plane } from 'lucide-react';
import { PARTNER_LINKS } from '../data/siteConstants';

interface PartnerAirHelpCardProps {
  contextLabel?: string;
}

export function PartnerAirHelpCard({
  contextLabel = 'Flight Delay & Cancellation Protection · Partner Link',
}: PartnerAirHelpCardProps) {
  return (
    <aside
      aria-label="AirHelp flight compensation partner recommendation"
      className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
    >
      <div className="space-y-2.5 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
          <Plane className="w-4 h-4 shrink-0 text-[#C8A25A]" aria-hidden="true" />
          <span>{contextLabel}</span>
        </div>
        <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] leading-snug">
          Delayed, Canceled, or Missed Flight to India? Check Eligibility
        </h3>
        <p className="text-sm text-[#4C524E] leading-relaxed">
          If your international or connecting flight via Europe, the UK, or major hubs to Delhi (DEL), Mumbai (BOM), Udaipur (UDR), or Jodhpur (JDH) was delayed, canceled, or overbooked, AirHelp checks whether you may qualify for airline compensation under applicable passenger rights rules—with no upfront claim fee.
        </p>
        <p className="text-xs text-[#4C524E]/80">
          Affiliate disclosure: We may earn a small commission at no extra cost to you.
        </p>
      </div>

      <div className="shrink-0">
        <a
          href={PARTNER_LINKS.airhelpFlightCompensation}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="jc-btn-hover inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap"
        >
          <span>Check Flight Compensation</span>
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
