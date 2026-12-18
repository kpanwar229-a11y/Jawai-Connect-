import { ExternalLink, Smartphone } from 'lucide-react';
import { PARTNER_LINKS } from '../data/siteConstants';

interface PartnerEsimCardProps {
  contextLabel?: string;
}

export function PartnerEsimCard({
  contextLabel = 'Recommended for International Travelers',
}: PartnerEsimCardProps) {
  return (
    <aside
      aria-label="India eSIM mobile data partner recommendation"
      className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
    >
      <div className="space-y-2.5 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{contextLabel}</span>
        </div>
        <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] leading-snug">
          Stay Connected in Jawai &amp; Rajasthan With an India eSIM
        </h3>
        <p className="text-sm text-[#4C524E] leading-relaxed">
          Buying a physical SIM card at Delhi, Mumbai, or Udaipur airports can take time and passport verification. Install an Airalo India eSIM before your flight so maps, WhatsApp directions to Bera &amp; Jawai Bandh, and driver coordination work the moment you land—no roaming surprises.
        </p>
        <p className="text-xs text-[#4C524E]/80">
          Affiliate disclosure: We may earn a small commission at no extra cost to you. Direct local camps and Gypsy drivers remain 0% commission.
        </p>
      </div>

      <div className="shrink-0">
        <a
          href={PARTNER_LINKS.airaloIndiaEsim}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="jc-btn-hover inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap"
        >
          <span>Check India eSIM Plans</span>
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
