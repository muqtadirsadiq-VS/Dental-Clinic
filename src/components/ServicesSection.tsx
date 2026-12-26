import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  CLINIC_IMAGES,
  DENTAL_SERVICES,
  DentalService,
  ServiceCategory,
} from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  onSelectServiceForBooking: (service: DentalService) => void;
}

const CATEGORIES: Array<'All' | ServiceCategory> = [
  'All',
  'Preventive',
  'Cosmetic',
  'Restorative',
  'Orthodontics',
];

export function ServicesSection({ onSelectServiceForBooking }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ServiceCategory>('All');
  const [expandedId, setExpandedId] = useState<string>('srv-exam-cleaning');

  const filteredServices =
    activeCategory === 'All'
      ? DENTAL_SERVICES
      : DENTAL_SERVICES.filter((srv) => srv.category === activeCategory);

  return (
    <section
      id="services"
      className="bg-ocean-surface py-20 sm:py-24 border-b border-ocean-border"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section header + segmented category control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 lg:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-ocean-primary mb-3">
              Dental Services
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.14] tracking-tight text-ocean-ink text-balance">
              Thoughtful treatments tailored to long-term oral health.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter dental services by category"
            className="flex items-center gap-1 p-1 bg-ocean-mist rounded-xl overflow-x-auto max-w-full shrink-0"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-ocean-surface text-ocean-ink shadow-xs'
                      : 'text-ocean-body hover:text-ocean-ink'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric editorial grid: numbered interactive accordion list + studio image card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 divide-y divide-ocean-border border-t border-b border-ocean-border">
            {filteredServices.map((service) => {
              const isExpanded = expandedId === service.id;
              return (
                <article key={service.id} className="py-5 sm:py-6">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedId((prev) => (prev === service.id ? '' : service.id))
                    }
                    className="w-full text-left flex items-start justify-between gap-4 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ocean-muted mb-1.5 tabular-nums">
                        <span className="font-medium text-ocean-primary">
                          {service.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{service.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{service.durationMinutes} min</span>
                        <span aria-hidden="true">·</span>
                        <span>From ${service.priceFrom.toLocaleString()}</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-[1.35rem] leading-snug text-ocean-ink group-hover:text-ocean-primary transition-colors">
                        {service.title}
                      </h3>
                    </div>

                    <span
                      className={`mt-2 w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-ocean-body transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 bg-ocean-mist text-ocean-primary' : 'group-hover:bg-ocean-mist'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="pt-4 pr-2 sm:pr-10">
                      <p className="text-sm sm:text-base leading-relaxed text-ocean-body mb-4 max-w-2xl">
                        {service.description}
                      </p>

                      <ul className="space-y-2 mb-5">
                        {service.details.map((detail) => (
                          <li
                            key={detail}
                            className="text-sm text-ocean-body flex items-start gap-2.5"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 w-1.5 h-1.5 rounded-full bg-ocean-aqua shrink-0"
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-ocean-border/60">
                        <span className="text-xs text-ocean-muted tabular-nums">
                          Estimated w/ PPO insurance: {service.insuranceRange}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectServiceForBooking(service)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-ocean-primary hover:text-ocean-primary-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Book this treatment
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Right column: Coastal consultation spotlight card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-ocean-mist border border-ocean-border overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden bg-ocean-foam">
                <ResilientImage
                  src={CLINIC_IMAGES.cosmeticCare}
                  alt="Natural ceramic tooth shade guide and linen towel on travertine counter at Maris Dental"
                  fallbackTitle="Digital Shade & Comfort Suite"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-xs font-medium text-ocean-primary mb-2">
                  Gentle First Visit
                </p>
                <h3 className="font-display text-2xl leading-tight text-ocean-ink mb-3">
                  Designed for patients who usually dread the dentist.
                </h3>
                <p className="text-sm leading-relaxed text-ocean-body mb-6">
                  Every treatment suite pairs warm-water AirFlow polishing and low-dose
                  optical scanning with quiet comfort options including noise-canceling
                  audio, warm blankets, and clear step-by-step pacing.
                </p>
                <dl className="grid grid-cols-2 gap-4 pt-5 border-t border-ocean-border text-sm">
                  <div>
                    <dt className="text-ocean-muted text-xs mb-1">Radiation Reduction</dt>
                    <dd className="font-medium text-ocean-ink tabular-nums">
                      Up to 80% lower
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ocean-muted text-xs mb-1">Optical Impressions</dt>
                    <dd className="font-medium text-ocean-ink">Zero putty trays</dd>
                  </div>
                </dl>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
