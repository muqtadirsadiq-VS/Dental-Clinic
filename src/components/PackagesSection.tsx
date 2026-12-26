import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import {
  DENTAL_SERVICES,
  DentalService,
  TREATMENT_PACKAGES,
  TreatmentPackage,
} from '../data/clinicData';

interface PackagesSectionProps {
  onSelectPackage: (pkg: TreatmentPackage) => void;
  onSelectService: (srv: DentalService) => void;
}

export function PackagesSection({
  onSelectPackage,
  onSelectService,
}: PackagesSectionProps) {
  const [viewMode, setViewMode] = useState<'packages' | 'schedule'>('packages');

  return (
    <section
      id="packages"
      className="bg-ocean-mist/60 py-20 sm:py-24 border-b border-ocean-border"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 lg:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-ocean-primary mb-3">
              Transparent Pricing
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.14] tracking-tight text-ocean-ink text-balance">
              Clear treatment packages and published clinic fees.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Pricing view mode"
            className="inline-flex items-center gap-1 p-1 bg-ocean-surface border border-ocean-border rounded-xl shrink-0 self-start lg:self-auto"
          >
            <button
              role="tab"
              type="button"
              aria-selected={viewMode === 'packages'}
              onClick={() => setViewMode('packages')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'packages'
                  ? 'bg-ocean-primary text-white'
                  : 'text-ocean-body hover:text-ocean-ink'
              }`}
            >
              Care Packages
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={viewMode === 'schedule'}
              onClick={() => setViewMode('schedule')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'schedule'
                  ? 'bg-ocean-primary text-white'
                  : 'text-ocean-body hover:text-ocean-ink'
              }`}
            >
              Individual Fees
            </button>
          </div>
        </div>

        {viewMode === 'packages' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {TREATMENT_PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className={`flex flex-col h-full rounded-2xl p-6 sm:p-8 transition-colors ${
                  pkg.featured
                    ? 'bg-ocean-ink text-white border border-ocean-ink'
                    : 'bg-ocean-surface text-ocean-ink border border-ocean-border'
                }`}
              >
                <div className="mb-6">
                  <p
                    className={`text-xs font-medium mb-2 ${
                      pkg.featured ? 'text-[#9bd3de]' : 'text-ocean-primary'
                    }`}
                  >
                    {pkg.featured ? `Most Requested · ${pkg.category}` : pkg.category}
                  </p>
                  <h3 className="font-display text-2xl leading-snug mb-2">
                    {pkg.name}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      pkg.featured ? 'text-white/80' : 'text-ocean-body'
                    }`}
                  >
                    {pkg.tagline}
                  </p>
                </div>

                <div
                  className={`pb-6 mb-6 border-b ${
                    pkg.featured ? 'border-white/15' : 'border-ocean-border'
                  }`}
                >
                  <div className="flex items-baseline gap-2 mb-1.5">
                    <span className="font-display text-4xl tracking-tight tabular-nums">
                      ${pkg.price.toLocaleString()}
                    </span>
                    <span
                      className={`text-xs ${
                        pkg.featured ? 'text-white/70' : 'text-ocean-muted'
                      }`}
                    >
                      flat rate
                    </span>
                  </div>
                  <p
                    className={`text-xs ${
                      pkg.featured ? 'text-white/75' : 'text-ocean-muted'
                    }`}
                  >
                    {pkg.billingNote}
                  </p>
                  <p
                    className={`text-xs font-medium mt-1.5 ${
                      pkg.featured ? 'text-[#9bd3de]' : 'text-ocean-success'
                    }`}
                  >
                    {pkg.savingsNote}
                  </p>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {pkg.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          pkg.featured ? 'text-[#9bd3de]' : 'text-ocean-primary'
                        }`}
                        aria-hidden="true"
                      />
                      <span className={pkg.featured ? 'text-white/90' : 'text-ocean-body'}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto space-y-3">
                  <p
                    className={`text-xs ${
                      pkg.featured ? 'text-white/70' : 'text-ocean-muted'
                    }`}
                  >
                    Timeline: {pkg.visitTimeline}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      pkg.featured
                        ? 'bg-white text-ocean-ink hover:bg-ocean-mist'
                        : 'bg-ocean-primary text-white hover:bg-ocean-primary-hover'
                    }`}
                  >
                    Select Package
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-ocean-surface rounded-2xl border border-ocean-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-ocean-border bg-ocean-canvas text-xs font-medium text-ocean-muted">
                    <th className="py-4 px-5 sm:px-6">Treatment</th>
                    <th className="py-4 px-4">Category</th>
                    <th className="py-4 px-4">Duration</th>
                    <th className="py-4 px-4 text-right">Standard Fee</th>
                    <th className="py-4 px-4">Est. w/ PPO</th>
                    <th className="py-4 px-5 sm:px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-border text-sm">
                  {DENTAL_SERVICES.map((srv) => (
                    <tr
                      key={srv.id}
                      className="hover:bg-ocean-canvas/80 transition-colors"
                    >
                      <td className="py-4 px-5 sm:px-6 font-medium text-ocean-ink min-w-[220px]">
                        {srv.title}
                      </td>
                      <td className="py-4 px-4 text-ocean-body whitespace-nowrap">
                        {srv.category}
                      </td>
                      <td className="py-4 px-4 text-ocean-muted tabular-nums whitespace-nowrap">
                        {srv.durationMinutes} min
                      </td>
                      <td className="py-4 px-4 text-right font-medium text-ocean-ink tabular-nums whitespace-nowrap">
                        From ${srv.priceFrom.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-ocean-body tabular-nums whitespace-nowrap">
                        {srv.insuranceRange}
                      </td>
                      <td className="py-4 px-5 sm:px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectService(srv)}
                          className="text-sm font-medium text-ocean-primary hover:text-ocean-primary-hover underline underline-offset-4 cursor-pointer"
                        >
                          Book
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <p className="mt-8 text-xs sm:text-sm text-ocean-muted text-center max-w-2xl mx-auto">
          We accept Delta Dental, Cigna, MetLife, Aetna, Blue Shield, and Guardian PPO
          plans and provide written out-of-pocket estimates before every procedure.
        </p>
      </div>
    </section>
  );
}
