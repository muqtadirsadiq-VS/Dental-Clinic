import { useState } from 'react';
import { Star } from 'lucide-react';
import {
  PATIENT_REVIEWS,
  RATING_BREAKDOWN,
  ServiceCategory,
} from '../data/clinicData';

const FILTER_OPTIONS: Array<'All' | ServiceCategory> = [
  'All',
  'Preventive',
  'Cosmetic',
  'Restorative',
  'Orthodontics',
];

export function ReviewsSection() {
  const [filter, setFilter] = useState<'All' | ServiceCategory>('All');

  const visibleReviews =
    filter === 'All'
      ? PATIENT_REVIEWS
      : PATIENT_REVIEWS.filter((r) => r.category === filter);

  return (
    <section
      id="reviews"
      className="bg-ocean-surface py-20 sm:py-24 border-b border-ocean-border"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Rating Summary + Filter Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end pb-12 mb-12 border-b border-ocean-border">
          <div className="lg:col-span-6">
            <p className="text-xs sm:text-sm font-medium text-ocean-primary mb-3">
              Patient Stories &amp; Reviews
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.14] tracking-tight text-ocean-ink text-balance mb-4">
              Verified outcomes from real visits in Santa Barbara.
            </h2>
            <p className="text-sm sm:text-base text-ocean-body max-w-xl leading-relaxed">
              Every review below comes from a completed treatment at Maris Dental,
              focusing on comfort, clarity of pricing, and lasting clinical results.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center bg-ocean-canvas p-6 rounded-2xl border border-ocean-border">
            <div className="sm:col-span-5 text-left sm:border-r sm:border-ocean-border sm:pr-6">
              <div className="font-display text-5xl text-ocean-ink leading-none tabular-nums mb-2">
                4.9
              </div>
              <div className="flex items-center gap-1 text-ocean-sand mb-1.5" aria-label="4.9 out of 5 stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="w-4 h-4 fill-current"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-xs text-ocean-muted tabular-nums">
                Based on 642 patient reviews
              </p>
            </div>

            <div className="sm:col-span-7 space-y-1.5">
              {RATING_BREAKDOWN.map((row) => (
                <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                  <span className="w-9 text-ocean-body tabular-nums shrink-0">
                    {row.stars} star
                  </span>
                  <div className="flex-1 h-2 bg-ocean-mist rounded-full overflow-hidden">
                    <div
                      className="h-full bg-ocean-primary rounded-full"
                      style={{ width: `${row.percentage}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-ocean-muted tabular-nums shrink-0">
                    {row.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter patient reviews by treatment category"
          className="flex items-center gap-1 p-1 bg-ocean-mist rounded-xl overflow-x-auto max-w-full w-fit mb-10"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(option)}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-ocean-surface text-ocean-ink shadow-xs'
                    : 'text-ocean-body hover:text-ocean-ink'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {/* Editorial Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col h-full bg-ocean-canvas rounded-2xl border border-ocean-border p-6 sm:p-7"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <div
                  className="flex items-center gap-0.5 text-ocean-sand"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="text-xs text-ocean-muted tabular-nums">
                  {review.visitMonth}
                </span>
              </div>

              <blockquote className="text-sm sm:text-[0.95rem] leading-relaxed text-ocean-ink mb-5 flex-1">
                &ldquo;{review.quote}&rdquo;
              </blockquote>

              <div className="pt-4 border-t border-ocean-border/80 space-y-1.5 mt-auto">
                <p className="text-xs font-medium text-ocean-success">
                  Outcome: {review.outcome}
                </p>
                <div className="text-sm font-medium text-ocean-ink">
                  {review.patientName}
                </div>
                <p className="text-xs text-ocean-muted">
                  {review.treatment} · {review.doctorName}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
