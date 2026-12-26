import { ArrowRight } from 'lucide-react';
import { CLINIC_IMAGES, STUDIO_METRICS } from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onBookClick: () => void;
  onViewAppointments?: () => void;
  savedCount: number;
}

export function HeroSection({
  onBookClick,
  onViewAppointments,
  savedCount,
}: HeroSectionProps) {
  return (
    <section id="top" className="bg-ocean-canvas pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Balanced 2-column editorial split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center py-2 lg:py-6">
            <p className="text-xs sm:text-sm font-medium text-ocean-muted tracking-wide mb-5">
              Santa Barbara, California · Preventive &amp; Cosmetic Dentistry
            </p>

            <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1.08] tracking-tight text-ocean-ink text-balance mb-6">
              Calm, precise dental care by the coast.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-ocean-body max-w-xl mb-8">
              AirFlow warm-water cleanings, porcelain restorations, and clear-aligner
              orthodontics inside a quiet, sunlit clinic built around unhurried care.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book an Appointment
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#packages"
                className="text-sm font-medium text-ocean-ink hover:text-ocean-primary transition-colors underline underline-offset-4 decoration-ocean-border-strong hover:decoration-ocean-primary whitespace-nowrap shrink-0 py-2"
              >
                View Treatment Prices
              </a>
            </div>

            {savedCount > 0 && onViewAppointments && (
              <div className="mt-8 pt-6 border-t border-ocean-border/80">
                <button
                  type="button"
                  onClick={onViewAppointments}
                  className="text-sm font-medium text-ocean-primary hover:text-ocean-primary-hover transition-colors underline underline-offset-4 cursor-pointer"
                >
                  Manage your {savedCount} upcoming{' '}
                  {savedCount === 1 ? 'appointment' : 'appointments'}
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] sm:min-h-[420px] lg:min-h-[500px] rounded-2xl overflow-hidden bg-ocean-mist border border-ocean-border">
              <ResilientImage
                src={CLINIC_IMAGES.heroSuite}
                alt="Sunlit coastal dental treatment room at Maris Dental overlooking the Santa Barbara ocean"
                fallbackTitle="Maris Dental Treatment Suite"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip below hero split */}
        <div className="mt-12 lg:mt-16 pt-8 border-t border-b border-ocean-border pb-8 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          {STUDIO_METRICS.map((metric) => (
            <div key={metric.value} className="space-y-1.5">
              <div className="font-display text-2xl sm:text-[1.75rem] leading-none text-ocean-ink tabular-nums">
                {metric.value}
              </div>
              <p className="text-sm text-ocean-muted leading-snug">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
