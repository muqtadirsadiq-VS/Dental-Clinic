import { useState, useEffect, useCallback } from 'react';
import { Check } from 'lucide-react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { DoctorsSection } from './components/DoctorsSection';
import { PackagesSection } from './components/PackagesSection';
import { BookingPrefill, BookingSection } from './components/BookingSection';
import { ReviewsSection } from './components/ReviewsSection';
import { CtaFooter } from './components/CtaFooter';
import {
  DentalService,
  DoctorProfile,
  TreatmentPackage,
} from './data/clinicData';
import {
  AppointmentRecord,
  loadAppointments,
  saveAppointments,
} from './utils/bookingStorage';

export default function App() {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    loadAppointments()
  );
  const [prefill, setPrefill] = useState<BookingPrefill | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveAppointments(appointments);
  }, [appointments]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToBooking = useCallback(() => {
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBookClick = useCallback(() => {
    setPrefill({ mode: 'book', timestamp: Date.now() });
    scrollToBooking();
  }, [scrollToBooking]);

  const handleManageAppointments = useCallback(() => {
    setPrefill({ mode: 'manage', timestamp: Date.now() });
    scrollToBooking();
  }, [scrollToBooking]);

  const handleSelectServiceForBooking = useCallback(
    (service: DentalService) => {
      setPrefill({
        mode: 'book',
        itemType: 'service',
        itemId: service.id,
        timestamp: Date.now(),
      });
      scrollToBooking();
    },
    [scrollToBooking]
  );

  const handleBookWithDoctor = useCallback(
    (doctor: DoctorProfile) => {
      setPrefill({
        mode: 'book',
        doctorId: doctor.id,
        timestamp: Date.now(),
      });
      scrollToBooking();
    },
    [scrollToBooking]
  );

  const handleSelectPackage = useCallback(
    (pkg: TreatmentPackage) => {
      setPrefill({
        mode: 'book',
        itemType: 'package',
        itemId: pkg.id,
        doctorId: pkg.recommendedDoctorId,
        timestamp: Date.now(),
      });
      scrollToBooking();
    },
    [scrollToBooking]
  );

  const handleCreateAppointment = useCallback((record: AppointmentRecord) => {
    setAppointments((prev) => [record, ...prev]);
  }, []);

  const handleRescheduleAppointment = useCallback(
    (id: string, dateISO: string, dateLabel: string, timeSlot: string) => {
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.id === id ? { ...appt, dateISO, dateLabel, timeSlot } : appt
        )
      );
    },
    []
  );

  const handleCancelAppointment = useCallback((id: string) => {
    setAppointments((prev) =>
      prev.map((appt) =>
        appt.id === id ? { ...appt, status: 'Cancelled' } : appt
      )
    );
  }, []);

  const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;

  return (
    <div className="min-h-screen flex flex-col bg-ocean-canvas text-ocean-ink">
      <Header onBookClick={handleBookClick} />

      <main className="flex-1">
        <HeroSection
          onBookClick={handleBookClick}
          onViewAppointments={handleManageAppointments}
          savedCount={confirmedCount}
        />

        <ServicesSection onSelectServiceForBooking={handleSelectServiceForBooking} />

        <DoctorsSection onBookWithDoctor={handleBookWithDoctor} />

        <PackagesSection
          onSelectPackage={handleSelectPackage}
          onSelectService={handleSelectServiceForBooking}
        />

        <BookingSection
          appointments={appointments}
          onCreateAppointment={handleCreateAppointment}
          onRescheduleAppointment={handleRescheduleAppointment}
          onCancelAppointment={handleCancelAppointment}
          prefill={prefill}
          onToast={setToast}
        />

        <ReviewsSection />
      </main>

      <CtaFooter
        onBookClick={handleBookClick}
        onManageClick={handleManageAppointments}
        onToast={setToast}
      />

      {/* Quiet accessible inline toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ocean-ink text-white text-sm shadow-lg"
        >
          <Check className="w-4 h-4 text-[#9bd3de]" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
