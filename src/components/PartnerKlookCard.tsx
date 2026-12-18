import { Compass, ExternalLink } from 'lucide-react';
import { PARTNER_LINKS } from '../data/siteConstants';

interface PartnerKlookCardProps {
  contextLabel?: string;
}

export function PartnerKlookCard({
  contextLabel = 'Tours, Transfers & Day-Trips · Partner Link',
}: PartnerKlookCardProps) {
  return (
    <aside
      aria-label="Klook tours and transfers partner recommendation"
      className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
    >
      <div className="space-y-2.5 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{contextLabel}</span>
        </div>
        <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] leading-snug">
          Book Rajasthan Day Tours, Sightseeing &amp; Airport Transfers
        </h3>
        <p className="text-sm text-[#4C524E] leading-relaxed">
          Connecting Udaipur, Jodhpur, Ranakpur, Kumbhalgarh, and Jawai? Compare private transfers, guided heritage day tours, and India attractions on Klook with instant mobile confirmation—ideal for international itineraries.
        </p>
        <p className="text-xs text-[#4C524E]/80">
          Affiliate disclosure: We may earn a small commission at no extra cost to you. Direct local camps and Gypsy drivers remain 0% commission.
        </p>
      </div>

      <div className="shrink-0">
        <a
          href={PARTNER_LINKS.klookTours}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="jc-btn-hover inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap"
        >
          <span>Browse Tours &amp; Transfers</span>
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
