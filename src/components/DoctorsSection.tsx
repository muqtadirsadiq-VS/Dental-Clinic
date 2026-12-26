import { useState, useEffect } from 'react';
import { X, Calendar, GraduationCap, Globe } from 'lucide-react';
import { DOCTORS, DoctorProfile } from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface DoctorsSectionProps {
  onBookWithDoctor: (doctor: DoctorProfile) => void;
}

export function DoctorsSection({ onBookWithDoctor }: DoctorsSectionProps) {
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedDoctor(null);
    };
    if (selectedDoctor) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedDoctor]);

  return (
    <section
      id="doctors"
      className="bg-ocean-canvas py-20 sm:py-24 border-b border-ocean-border"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 lg:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-ocean-primary mb-3">
              Clinical Team
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.14] tracking-tight text-ocean-ink text-balance">
              Four specialists collaborating under one calm roof.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-ocean-body max-w-sm">
            Because preventive, cosmetic, orthodontic, and implant specialists share the
            same digital chart, complex treatments move cleanly without outside referrals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {DOCTORS.map((doctor) => (
            <article
              key={doctor.id}
              className="group flex flex-col h-full bg-ocean-surface rounded-2xl border border-ocean-border overflow-hidden transition-colors hover:border-ocean-border-strong"
            >
              <button
                type="button"
                onClick={() => setSelectedDoctor(doctor)}
                className="relative aspect-[3/4] w-full overflow-hidden bg-ocean-mist text-left cursor-pointer"
                aria-label={`View full profile for ${doctor.name}`}
              >
                <ResilientImage
                  src={doctor.image}
                  alt={`Portrait of ${doctor.name}, ${doctor.role} at Maris Dental`}
                  fallbackTitle={doctor.name}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              <div className="p-5 sm:p-6 flex flex-col flex-1">
                <p className="text-xs text-ocean-muted mb-1">
                  {doctor.credentials} · {doctor.experienceYears} yrs exp.
                </p>
                <h3 className="font-display text-xl text-ocean-ink leading-snug mb-0.5">
                  {doctor.name}
                </h3>
                <p className="text-sm font-medium text-ocean-primary mb-3">
                  {doctor.role}
                </p>
                <p className="text-sm leading-relaxed text-ocean-body mb-5 flex-1">
                  {doctor.bio}
                </p>

                <div className="pt-4 border-t border-ocean-border/70 space-y-3 mt-auto">
                  <div className="flex items-center justify-between text-xs text-ocean-muted">
                    <span>Next opening</span>
                    <span className="font-medium text-ocean-ink tabular-nums">
                      {doctor.nextAvailableLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onBookWithDoctor(doctor)}
                      className="flex-1 py-2.5 px-3 text-xs sm:text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Book Dr. {doctor.lastName}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDoctor(doctor)}
                      className="py-2.5 px-3 text-xs sm:text-sm font-medium text-ocean-body hover:text-ocean-ink bg-ocean-mist hover:bg-ocean-foam rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Profile
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Doctor Profile Detail Modal */}
      {selectedDoctor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="doctor-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ocean-ink/50 backdrop-blur-xs"
          onClick={() => setSelectedDoctor(null)}
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-ocean-surface rounded-2xl border border-ocean-border shadow-xl grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedDoctor(null)}
              aria-label="Close doctor profile"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-ocean-surface/90 text-ocean-ink hover:bg-ocean-mist flex items-center justify-center border border-ocean-border transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="md:col-span-5 bg-ocean-mist min-h-[280px]">
              <ResilientImage
                src={selectedDoctor.image}
                alt={`Portrait of ${selectedDoctor.name}`}
                fallbackTitle={selectedDoctor.name}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-ocean-muted mb-1.5">
                  {selectedDoctor.credentials} · {selectedDoctor.specialties.join(' & ')}
                </p>
                <h3
                  id="doctor-modal-title"
                  className="font-display text-2xl sm:text-3xl text-ocean-ink mb-1"
                >
                  {selectedDoctor.name}
                </h3>
                <p className="text-sm font-medium text-ocean-primary mb-5">
                  {selectedDoctor.role}
                </p>

                <blockquote className="text-sm sm:text-base italic leading-relaxed text-ocean-body pb-5 mb-5 border-b border-ocean-border">
                  &ldquo;{selectedDoctor.philosophy}&rdquo;
                </blockquote>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <GraduationCap
                      className="w-4 h-4 text-ocean-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-medium text-ocean-ink mb-1">
                        Education &amp; Board Credentials
                      </p>
                      <ul className="space-y-1 text-ocean-body">
                        {selectedDoctor.education.map((edu) => (
                          <li key={edu}>{edu}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Globe
                      className="w-4 h-4 text-ocean-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-medium text-ocean-ink mb-0.5">Languages</p>
                      <p className="text-ocean-body">
                        {selectedDoctor.languages.join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar
                      className="w-4 h-4 text-ocean-primary mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-medium text-ocean-ink mb-0.5">
                        Earliest Availability
                      </p>
                      <p className="text-ocean-body tabular-nums">
                        {selectedDoctor.nextAvailableLabel}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-ocean-border">
                <button
                  type="button"
                  onClick={() => {
                    const doc = selectedDoctor;
                    setSelectedDoctor(null);
                    onBookWithDoctor(doc);
                  }}
                  className="flex-1 py-3 px-5 text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors cursor-pointer"
                >
                  Schedule with Dr. {selectedDoctor.lastName}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(null)}
                  className="py-3 px-4 text-sm font-medium text-ocean-body hover:text-ocean-ink bg-ocean-mist hover:bg-ocean-foam rounded-lg transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
