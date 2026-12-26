import { ArrowRight, Phone, MapPin, Copy } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

interface CtaFooterProps {
  onBookClick: () => void;
  onManageClick: () => void;
  onToast: (message: string) => void;
}

export function CtaFooter({ onBookClick, onManageClick, onToast }: CtaFooterProps) {
  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CLINIC_INFO.phone);
      onToast(`Phone number ${CLINIC_INFO.phone} copied.`);
    } catch {
      onToast(`Call us at ${CLINIC_INFO.phone}`);
    }
  };

  return (
    <>
      {/* Strategic Calm Conversion Band */}
      <section className="bg-ocean-ink text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-medium text-[#9bd3de] mb-3">
              New Patients Welcome
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] leading-[1.12] tracking-tight text-balance mb-3">
              Ready for a calmer dental visit?
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              Same-week hygiene and consultation openings are available Monday through
              Saturday. Book online instantly or call our front desk for urgent care.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onBookClick}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium text-ocean-ink bg-white hover:bg-ocean-mist rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Online Today
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleCopyPhone}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-white border border-white/25 hover:border-white/50 hover:bg-white/5 rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
            >
              <Phone className="w-4 h-4 text-[#9bd3de]" aria-hidden="true" />
              {CLINIC_INFO.phone}
              <Copy className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-ocean-canvas pt-14 pb-12 border-t border-ocean-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-ocean-border">
            <div className="lg:col-span-4 space-y-4">
              <a
                href="#top"
                className="font-display text-2xl font-medium text-ocean-ink tracking-tight inline-block"
              >
                {CLINIC_INFO.name}
              </a>
              <p className="text-sm text-ocean-body leading-relaxed max-w-xs">
                Preventive, cosmetic, restorative, and orthodontic dentistry in a quiet
                coastal studio built for unhurried care.
              </p>
              <div className="flex items-start gap-2 text-sm text-ocean-body">
                <MapPin
                  className="w-4 h-4 text-ocean-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {CLINIC_INFO.address}
                  <br />
                  {CLINIC_INFO.cityStateZip}
                </span>
              </div>
            </div>

            <div className="lg:col-span-4">
              <h3 className="text-sm font-semibold text-ocean-ink font-sans mb-4">
                Clinic Hours
              </h3>
              <dl className="space-y-2.5 text-sm">
                {CLINIC_INFO.hours.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-center justify-between gap-4 border-b border-ocean-border/60 pb-2 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-ocean-body">{row.days}</dt>
                    <dd className="text-ocean-ink font-medium tabular-nums whitespace-nowrap">
                      {row.time}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-ocean-ink font-sans mb-4">
                Practice
              </h3>
              <ul className="space-y-2.5 text-sm text-ocean-body">
                <li>
                  <a href="#services" className="hover:text-ocean-primary transition-colors">
                    Dental Services
                  </a>
                </li>
                <li>
                  <a href="#doctors" className="hover:text-ocean-primary transition-colors">
                    Our Doctors
                  </a>
                </li>
                <li>
                  <a href="#packages" className="hover:text-ocean-primary transition-colors">
                    Prices &amp; Packages
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="hover:text-ocean-primary transition-colors">
                    Patient Reviews
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-ocean-ink font-sans mb-4">
                Appointments
              </h3>
              <ul className="space-y-2.5 text-sm text-ocean-body">
                <li>
                  <button
                    type="button"
                    onClick={onBookClick}
                    className="hover:text-ocean-primary transition-colors cursor-pointer"
                  >
                    Book Online
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onManageClick}
                    className="hover:text-ocean-primary transition-colors cursor-pointer"
                  >
                    Manage Booking
                  </button>
                </li>
                <li>
                  <a
                    href={`mailto:${CLINIC_INFO.email}`}
                    className="hover:text-ocean-primary transition-colors break-all"
                  >
                    {CLINIC_INFO.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ocean-muted">
            <p>© 2026 {CLINIC_INFO.name}. All rights reserved.</p>
            <p>Appointments booked online are stored locally in your browser.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
