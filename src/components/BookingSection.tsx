import { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Copy,
  User,
  RotateCcw,
} from 'lucide-react';
import {
  AFTERNOON_SLOTS,
  COMFORT_PREFERENCES,
  DENTAL_SERVICES,
  DOCTORS,
  INSURANCE_OPTIONS,
  MORNING_SLOTS,
  TREATMENT_PACKAGES,
} from '../data/clinicData';
import {
  AppointmentRecord,
  STATIC_BOOKED_SLOTS,
  downloadCalendarInvite,
  generateReferenceCode,
  getUpcomingClinicDays,
} from '../utils/bookingStorage';
import { ResilientImage } from './ResilientImage';

export interface BookingPrefill {
  itemType?: 'service' | 'package';
  itemId?: string;
  doctorId?: string;
  mode?: 'book' | 'manage';
  timestamp: number;
}

interface BookingSectionProps {
  appointments: AppointmentRecord[];
  onCreateAppointment: (record: AppointmentRecord) => void;
  onRescheduleAppointment: (
    id: string,
    dateISO: string,
    dateLabel: string,
    timeSlot: string
  ) => void;
  onCancelAppointment: (id: string) => void;
  prefill: BookingPrefill | null;
  onToast: (message: string) => void;
}

interface FormErrors {
  patientName?: string;
  email?: string;
  phone?: string;
  dateISO?: string;
  timeSlot?: string;
}

export function BookingSection({
  appointments,
  onCreateAppointment,
  onRescheduleAppointment,
  onCancelAppointment,
  prefill,
  onToast,
}: BookingSectionProps) {
  const clinicDays = useMemo(() => getUpcomingClinicDays(14), []);

  const [panelMode, setPanelMode] = useState<'book' | 'manage'>('book');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [itemType, setItemType] = useState<'service' | 'package'>('service');
  const [itemId, setItemId] = useState<string>(DENTAL_SERVICES[0].id);
  const [doctorId, setDoctorId] = useState<string>('first-available');
  const [patientType, setPatientType] = useState<'new' | 'returning'>('new');

  const [selectedDateISO, setSelectedDateISO] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');

  const [patientName, setPatientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [insurance, setInsurance] = useState(INSURANCE_OPTIONS[0]);
  const [comfortPrefs, setComfortPrefs] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const [confirmedRecord, setConfirmedRecord] = useState<AppointmentRecord | null>(null);
  const [rescheduleTargetId, setRescheduleTargetId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Sync external section handoff (from Services, Doctors, or Packages CTAs)
  useEffect(() => {
    if (!prefill) return;
    if (prefill.mode === 'manage') {
      setPanelMode('manage');
      setConfirmedRecord(null);
      return;
    }
    setPanelMode('book');
    setConfirmedRecord(null);
    setRescheduleTargetId(null);
    if (prefill.itemType) setItemType(prefill.itemType);
    if (prefill.itemId) setItemId(prefill.itemId);
    if (prefill.doctorId) setDoctorId(prefill.doctorId);
    setStep(prefill.itemId ? 2 : 1);
    setSelectedTimeSlot('');
    setErrors({});
  }, [prefill]);

  const selectedService =
    itemType === 'service' ? DENTAL_SERVICES.find((s) => s.id === itemId) : undefined;
  const selectedPackage =
    itemType === 'package' ? TREATMENT_PACKAGES.find((p) => p.id === itemId) : undefined;

  const activeItemName =
    selectedService?.title || selectedPackage?.name || DENTAL_SERVICES[0].title;
  const activePriceDisplay = selectedService
    ? `From $${selectedService.priceFrom.toLocaleString()}`
    : selectedPackage
      ? `$${selectedPackage.price.toLocaleString()} flat rate`
      : 'From $185';
  const activeDuration =
    selectedService?.durationMinutes || (selectedPackage?.id === 'pkg-bright-smile' ? 120 : 60);

  const resolvedDoctor = useMemo(() => {
    if (doctorId !== 'first-available') {
      return DOCTORS.find((d) => d.id === doctorId) || DOCTORS[0];
    }
    if (selectedService && selectedService.recommendedDoctorIds.length > 0) {
      return (
        DOCTORS.find((d) => d.id === selectedService.recommendedDoctorIds[0]) ||
        DOCTORS[0]
      );
    }
    if (selectedPackage) {
      return (
        DOCTORS.find((d) => d.id === selectedPackage.recommendedDoctorId) || DOCTORS[0]
      );
    }
    return DOCTORS[0];
  }, [doctorId, selectedService, selectedPackage]);

  // Filter days matching chosen specialist's clinic schedule
  const availableDays = useMemo(() => {
    if (doctorId === 'first-available') return clinicDays;
    return clinicDays.filter((day) => resolvedDoctor.clinicDays.includes(day.dayOfWeek));
  }, [clinicDays, doctorId, resolvedDoctor]);

  // Ensure selectedDateISO stays valid when switching doctor
  useEffect(() => {
    if (availableDays.length > 0) {
      const stillValid = availableDays.some((d) => d.dateISO === selectedDateISO);
      if (!stillValid) {
        setSelectedDateISO(availableDays[0].dateISO);
        setSelectedTimeSlot('');
      }
    }
  }, [availableDays, selectedDateISO]);

  const selectedDayOption = availableDays.find((d) => d.dateISO === selectedDateISO);

  const bookedSlotsForSelectedDay = useMemo(() => {
    if (!selectedDayOption) return new Set<string>();
    const taken = new Set<string>();
    const staticKey = `${resolvedDoctor.id}|${selectedDayOption.offsetIndex}`;
    (STATIC_BOOKED_SLOTS[staticKey] || []).forEach((s) => taken.add(s));
    appointments.forEach((appt) => {
      if (
        appt.status === 'Confirmed' &&
        appt.id !== rescheduleTargetId &&
        appt.doctorId === resolvedDoctor.id &&
        appt.dateISO === selectedDayOption.dateISO
      ) {
        taken.add(appt.timeSlot);
      }
    });
    return taken;
  }, [appointments, resolvedDoctor.id, selectedDayOption, rescheduleTargetId]);

  const toggleComfortPref = (pref: string) => {
    setComfortPrefs((prev) =>
      prev.includes(pref) ? prev.filter((item) => item !== pref) : [...prev, pref]
    );
  };

  const handleStep2Continue = () => {
    const nextErrors: FormErrors = {};
    if (!selectedDateISO) nextErrors.dateISO = 'Please choose an appointment date.';
    if (!selectedTimeSlot) nextErrors.timeSlot = 'Please pick an available time slot.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    if (rescheduleTargetId && selectedDayOption) {
      onRescheduleAppointment(
        rescheduleTargetId,
        selectedDayOption.dateISO,
        selectedDayOption.fullLabel,
        selectedTimeSlot
      );
      setRescheduleTargetId(null);
      setPanelMode('manage');
      onToast('Appointment rescheduled successfully.');
      return;
    }
    setStep(3);
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    const cleanName = patientName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      nextErrors.patientName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (cleanPhone.length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!selectedDayOption || !selectedTimeSlot) {
      nextErrors.timeSlot = 'Please pick a date and time first.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const newRecord: AppointmentRecord = {
      id: `appt-${Date.now()}`,
      referenceCode: generateReferenceCode(),
      patientName: cleanName,
      email: cleanEmail,
      phone: phone.trim(),
      patientType,
      itemType,
      itemId,
      itemName: activeItemName,
      priceDisplay: activePriceDisplay,
      durationMinutes: activeDuration,
      doctorId: resolvedDoctor.id,
      doctorName: resolvedDoctor.name,
      dateISO: selectedDayOption!.dateISO,
      dateLabel: selectedDayOption!.fullLabel,
      timeSlot: selectedTimeSlot,
      insurance,
      comfortPreferences: comfortPrefs,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };

    onCreateAppointment(newRecord);
    setConfirmedRecord(newRecord);
    onToast(`Booking ${newRecord.referenceCode} confirmed.`);
  };

  const startNewBooking = () => {
    setConfirmedRecord(null);
    setRescheduleTargetId(null);
    setStep(1);
    setSelectedTimeSlot('');
    setNotes('');
    setComfortPrefs([]);
    setErrors({});
    setPanelMode('book');
  };

  const beginReschedule = (appt: AppointmentRecord) => {
    setRescheduleTargetId(appt.id);
    setItemType(appt.itemType);
    setItemId(appt.itemId);
    setDoctorId(appt.doctorId);
    setSelectedDateISO(appt.dateISO);
    setSelectedTimeSlot('');
    setConfirmedRecord(null);
    setStep(2);
    setPanelMode('book');
    setErrors({});
  };

  const copyReference = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      onToast(`Copied reference ${code}.`);
    } catch {
      onToast(`Reference code: ${code}`);
    }
  };

  const activeAppointments = appointments.filter((a) => a.status === 'Confirmed');

  return (
    <section
      id="booking"
      className="bg-ocean-canvas py-20 sm:py-24 border-b border-ocean-border scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Header row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-ocean-primary mb-3">
              Online Appointment Booking
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.14] tracking-tight text-ocean-ink text-balance">
              Reserve your visit in under a minute.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Booking panel mode"
            className="inline-flex items-center gap-1 p-1 bg-ocean-mist rounded-xl self-start lg:self-auto shrink-0"
          >
            <button
              role="tab"
              type="button"
              aria-selected={panelMode === 'book'}
              onClick={() => setPanelMode('book')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                panelMode === 'book'
                  ? 'bg-ocean-surface text-ocean-ink shadow-xs'
                  : 'text-ocean-body hover:text-ocean-ink'
              }`}
            >
              Book New Visit
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={panelMode === 'manage'}
              onClick={() => {
                setPanelMode('manage');
                setRescheduleTargetId(null);
              }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                panelMode === 'manage'
                  ? 'bg-ocean-surface text-ocean-ink shadow-xs'
                  : 'text-ocean-body hover:text-ocean-ink'
              }`}
            >
              My Appointments ({activeAppointments.length})
            </button>
          </div>
        </div>

        {panelMode === 'manage' ? (
          <div className="bg-ocean-surface rounded-2xl border border-ocean-border p-6 sm:p-8">
            {appointments.length === 0 ? (
              <div className="py-12 text-center max-w-md mx-auto">
                <Calendar
                  className="w-8 h-8 text-ocean-primary/60 mx-auto mb-3 stroke-[1.5]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-xl text-ocean-ink mb-2">
                  No appointments scheduled yet
                </h3>
                <p className="text-sm text-ocean-body mb-6">
                  Once you book a visit online, your confirmation code, calendar invite,
                  and reschedule options will appear right here.
                </p>
                <button
                  type="button"
                  onClick={startNewBooking}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors cursor-pointer"
                >
                  Schedule First Visit
                </button>
              </div>
            ) : (
              <div className="divide-y divide-ocean-border">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="py-5 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums">
                        <span
                          className={`font-medium ${
                            appt.status === 'Confirmed'
                              ? 'text-ocean-success'
                              : 'text-ocean-muted'
                          }`}
                        >
                          {appt.status}
                        </span>
                        <span aria-hidden="true" className="text-ocean-muted">
                          ·
                        </span>
                        <span className="font-medium text-ocean-ink">
                          Ref {appt.referenceCode}
                        </span>
                        <span aria-hidden="true" className="text-ocean-muted">
                          ·
                        </span>
                        <span className="text-ocean-muted">{appt.priceDisplay}</span>
                      </div>

                      <h3 className="font-display text-xl text-ocean-ink">
                        {appt.itemName}
                      </h3>

                      <p className="text-sm text-ocean-body tabular-nums">
                        {appt.dateLabel} at {appt.timeSlot} · {appt.durationMinutes} min ·{' '}
                        {appt.doctorName}
                      </p>

                      <p className="text-xs text-ocean-muted">
                        Patient: {appt.patientName} · {appt.insurance}
                      </p>
                    </div>

                    {appt.status === 'Confirmed' && (
                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => downloadCalendarInvite(appt)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-ocean-body hover:text-ocean-ink bg-ocean-mist hover:bg-ocean-foam rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          Add to Calendar
                        </button>

                        <button
                          type="button"
                          onClick={() => beginReschedule(appt)}
                          className="px-3.5 py-2 text-xs sm:text-sm font-medium text-ocean-primary hover:text-ocean-primary-hover bg-ocean-primary-soft rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Reschedule
                        </button>

                        {confirmCancelId === appt.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onCancelAppointment(appt.id);
                                setConfirmCancelId(null);
                                onToast(`Cancelled booking ${appt.referenceCode}.`);
                              }}
                              className="px-3 py-2 text-xs font-medium text-white bg-ocean-error rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-2.5 py-2 text-xs font-medium text-ocean-body hover:text-ocean-ink whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(appt.id)}
                            className="px-3 py-2 text-xs sm:text-sm font-medium text-ocean-muted hover:text-ocean-error transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : confirmedRecord ? (
          <div className="bg-ocean-surface rounded-2xl border border-ocean-border p-6 sm:p-10 max-w-3xl mx-auto text-center">
            <div className="w-12 h-12 rounded-full bg-ocean-success-bg text-ocean-success flex items-center justify-center mx-auto mb-5">
              <Check className="w-6 h-6 stroke-[2.2]" aria-hidden="true" />
            </div>

            <p className="text-sm font-medium text-ocean-success mb-2">
              Appointment Confirmed
            </p>
            <h3 className="font-display text-3xl text-ocean-ink mb-3">
              We look forward to seeing you, {confirmedRecord.patientName.split(' ')[0]}.
            </h3>
            <p className="text-sm sm:text-base text-ocean-body mb-8 max-w-lg mx-auto">
              A confirmation summary has been saved for {confirmedRecord.email}. Please
              arrive 10 minutes early for your welcome comfort setup.
            </p>

            <div className="text-left bg-ocean-canvas rounded-xl border border-ocean-border p-5 sm:p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-ocean-muted mb-0.5">Reference Number</p>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ocean-ink tabular-nums">
                    {confirmedRecord.referenceCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyReference(confirmedRecord.referenceCode)}
                    aria-label="Copy reference code"
                    className="text-ocean-primary hover:text-ocean-primary-hover p-1 rounded cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div>
                <p className="text-xs text-ocean-muted mb-0.5">Treatment</p>
                <p className="font-medium text-ocean-ink">{confirmedRecord.itemName}</p>
              </div>
              <div>
                <p className="text-xs text-ocean-muted mb-0.5">Date &amp; Time</p>
                <p className="font-medium text-ocean-ink tabular-nums">
                  {confirmedRecord.dateLabel} · {confirmedRecord.timeSlot}
                </p>
              </div>
              <div>
                <p className="text-xs text-ocean-muted mb-0.5">Clinician</p>
                <p className="font-medium text-ocean-ink">{confirmedRecord.doctorName}</p>
              </div>
              <div>
                <p className="text-xs text-ocean-muted mb-0.5">Duration &amp; Estimate</p>
                <p className="font-medium text-ocean-ink tabular-nums">
                  {confirmedRecord.durationMinutes} min · {confirmedRecord.priceDisplay}
                </p>
              </div>
              <div>
                <p className="text-xs text-ocean-muted mb-0.5">Clinic Address</p>
                <p className="font-medium text-ocean-ink">
                  412 Harbor Way, Suite 200
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => downloadCalendarInvite(confirmedRecord)}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Calendar Invite
              </button>
              <button
                type="button"
                onClick={() => setPanelMode('manage')}
                className="px-5 py-3 text-sm font-medium text-ocean-ink bg-ocean-mist hover:bg-ocean-foam rounded-lg transition-colors cursor-pointer"
              >
                View My Appointments
              </button>
              <button
                type="button"
                onClick={startNewBooking}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-ocean-muted hover:text-ocean-ink transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Book Another
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Interactive Booking Steps */}
            <div className="lg:col-span-8 bg-ocean-surface rounded-2xl border border-ocean-border p-5 sm:p-8">
              {rescheduleTargetId && (
                <div className="mb-6 pb-4 border-b border-ocean-border flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-ocean-primary">
                    Rescheduling existing appointment — select a new date and time below.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleTargetId(null);
                      setPanelMode('manage');
                    }}
                    className="text-xs font-medium text-ocean-muted hover:text-ocean-ink underline cursor-pointer whitespace-nowrap"
                  >
                    Cancel edit
                  </button>
                </div>
              )}

              {/* Clean horizontal step rail */}
              <ol className="flex items-center gap-4 sm:gap-8 pb-6 mb-7 border-b border-ocean-border text-sm overflow-x-auto">
                {[
                  { num: 1 as const, label: 'Treatment' },
                  { num: 2 as const, label: 'Date & Time' },
                  { num: 3 as const, label: 'Patient Details' },
                ].map((s) => {
                  const isCurrent = step === s.num;
                  const isComplete = step > s.num;
                  const isClickable = !rescheduleTargetId && s.num < step;
                  return (
                    <li key={s.num} className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        disabled={!isClickable}
                        onClick={() => isClickable && setStep(s.num)}
                        className={`flex items-center gap-2 whitespace-nowrap ${
                          isClickable ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center tabular-nums transition-colors ${
                            isCurrent
                              ? 'bg-ocean-primary text-white'
                              : isComplete
                                ? 'bg-ocean-success-bg text-ocean-success'
                                : 'bg-ocean-mist text-ocean-muted'
                          }`}
                        >
                          {isComplete ? <Check className="w-3.5 h-3.5" /> : s.num}
                        </span>
                        <span
                          className={
                            isCurrent
                              ? 'font-medium text-ocean-ink'
                              : isComplete
                                ? 'text-ocean-body'
                                : 'text-ocean-muted'
                          }
                        >
                          {s.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* STEP 1: Treatment & Specialist */}
              {step === 1 && (
                <div className="space-y-7">
                  <div>
                    <p className="text-sm font-medium text-ocean-ink mb-3">
                      Are you a new or returning patient?
                    </p>
                    <div className="grid grid-cols-2 gap-3 max-w-sm">
                      {[
                        { id: 'new' as const, label: 'New Patient' },
                        { id: 'returning' as const, label: 'Returning Patient' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPatientType(opt.id)}
                          className={`py-2.5 px-4 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                            patientType === opt.id
                              ? 'border-ocean-primary bg-ocean-primary-soft text-ocean-ink'
                              : 'border-ocean-border bg-ocean-canvas text-ocean-body hover:border-ocean-border-strong'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <p className="text-sm font-medium text-ocean-ink">
                        Select treatment or care package
                      </p>
                      <div className="flex items-center gap-1 p-0.5 bg-ocean-mist rounded-lg">
                        <button
                          type="button"
                          onClick={() => {
                            setItemType('service');
                            setItemId(DENTAL_SERVICES[0].id);
                          }}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            itemType === 'service'
                              ? 'bg-ocean-surface text-ocean-ink shadow-xs'
                              : 'text-ocean-body hover:text-ocean-ink'
                          }`}
                        >
                          Individual
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setItemType('package');
                            setItemId(TREATMENT_PACKAGES[0].id);
                          }}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            itemType === 'package'
                              ? 'bg-ocean-surface text-ocean-ink shadow-xs'
                              : 'text-ocean-body hover:text-ocean-ink'
                          }`}
                        >
                          Packages
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {itemType === 'service'
                        ? DENTAL_SERVICES.map((srv) => {
                            const active = itemId === srv.id;
                            return (
                              <button
                                key={srv.id}
                                type="button"
                                onClick={() => setItemId(srv.id)}
                                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                                  active
                                    ? 'border-ocean-primary bg-ocean-primary-soft/60'
                                    : 'border-ocean-border bg-ocean-canvas hover:border-ocean-border-strong'
                                }`}
                              >
                                <p className="text-sm font-medium text-ocean-ink leading-snug mb-1">
                                  {srv.title}
                                </p>
                                <p className="text-xs text-ocean-muted tabular-nums">
                                  {srv.durationMinutes} min · From $
                                  {srv.priceFrom.toLocaleString()}
                                </p>
                              </button>
                            );
                          })
                        : TREATMENT_PACKAGES.map((pkg) => {
                            const active = itemId === pkg.id;
                            return (
                              <button
                                key={pkg.id}
                                type="button"
                                onClick={() => setItemId(pkg.id)}
                                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                                  active
                                    ? 'border-ocean-primary bg-ocean-primary-soft/60'
                                    : 'border-ocean-border bg-ocean-canvas hover:border-ocean-border-strong'
                                }`}
                              >
                                <p className="text-sm font-medium text-ocean-ink leading-snug mb-1">
                                  {pkg.name}
                                </p>
                                <p className="text-xs text-ocean-muted tabular-nums">
                                  ${pkg.price.toLocaleString()} flat · {pkg.savingsNote}
                                </p>
                              </button>
                            );
                          })}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-ocean-ink mb-3">
                      Preferred clinician
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setDoctorId('first-available')}
                        className={`text-left p-3.5 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer ${
                          doctorId === 'first-available'
                            ? 'border-ocean-primary bg-ocean-primary-soft/60'
                            : 'border-ocean-border bg-ocean-canvas hover:border-ocean-border-strong'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-ocean-mist flex items-center justify-center text-ocean-primary shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ocean-ink truncate">
                            First Available
                          </p>
                          <p className="text-xs text-ocean-muted truncate">
                            Fastest opening
                          </p>
                        </div>
                      </button>

                      {DOCTORS.map((doc) => {
                        const active = doctorId === doc.id;
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => setDoctorId(doc.id)}
                            className={`text-left p-3.5 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer ${
                              active
                                ? 'border-ocean-primary bg-ocean-primary-soft/60'
                                : 'border-ocean-border bg-ocean-canvas hover:border-ocean-border-strong'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-ocean-mist shrink-0">
                              <ResilientImage
                                src={doc.image}
                                alt={doc.name}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-ocean-ink truncate">
                                Dr. {doc.lastName}
                              </p>
                              <p className="text-xs text-ocean-muted truncate">
                                {doc.specialties[0]}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-ocean-border flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors cursor-pointer"
                    >
                      Choose Date &amp; Time
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Date & Time Selection */}
              {step === 2 && (
                <div className="space-y-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <p className="text-sm font-medium text-ocean-ink">
                        Open dates with {resolvedDoctor.name}
                      </p>
                      <span className="text-xs text-ocean-muted">
                        Pacific Time (Santa Barbara)
                      </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
                      {availableDays.slice(0, 12).map((day) => {
                        const active = selectedDateISO === day.dateISO;
                        return (
                          <button
                            key={day.dateISO}
                            type="button"
                            onClick={() => {
                              setSelectedDateISO(day.dateISO);
                              setSelectedTimeSlot('');
                              setErrors((prev) => ({ ...prev, dateISO: undefined }));
                            }}
                            className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                              active
                                ? 'border-ocean-primary bg-ocean-primary text-white'
                                : 'border-ocean-border bg-ocean-canvas text-ocean-ink hover:border-ocean-border-strong'
                            }`}
                          >
                            <span
                              className={`block text-[11px] font-medium ${
                                active ? 'text-white/80' : 'text-ocean-muted'
                              }`}
                            >
                              {day.weekdayShort}
                            </span>
                            <span className="block font-display text-lg leading-tight my-0.5 tabular-nums">
                              {day.dayNumber}
                            </span>
                            <span
                              className={`block text-[11px] ${
                                active ? 'text-white/80' : 'text-ocean-muted'
                              }`}
                            >
                              {day.monthShort}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.dateISO && (
                      <p className="text-xs text-ocean-error mt-2">{errors.dateISO}</p>
                    )}
                  </div>

                  <div className="space-y-5">
                    <div>
                      <p className="text-xs font-medium text-ocean-muted mb-2.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        Morning openings
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {MORNING_SLOTS.map((slot) => {
                          const isTaken = bookedSlotsForSelectedDay.has(slot);
                          const isSelected = selectedTimeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isTaken}
                              onClick={() => {
                                setSelectedTimeSlot(slot);
                                setErrors((prev) => ({ ...prev, timeSlot: undefined }));
                              }}
                              className={`py-2.5 px-3 text-sm font-medium rounded-lg border tabular-nums transition-colors ${
                                isTaken
                                  ? 'border-ocean-border/60 bg-ocean-mist/50 text-ocean-muted/60 line-through cursor-not-allowed'
                                  : isSelected
                                    ? 'border-ocean-primary bg-ocean-primary text-white cursor-pointer'
                                    : 'border-ocean-border bg-ocean-canvas text-ocean-ink hover:border-ocean-primary cursor-pointer'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-ocean-muted mb-2.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        Afternoon openings
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {AFTERNOON_SLOTS.map((slot) => {
                          const isTaken = bookedSlotsForSelectedDay.has(slot);
                          const isSelected = selectedTimeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isTaken}
                              onClick={() => {
                                setSelectedTimeSlot(slot);
                                setErrors((prev) => ({ ...prev, timeSlot: undefined }));
                              }}
                              className={`py-2.5 px-3 text-sm font-medium rounded-lg border tabular-nums transition-colors ${
                                isTaken
                                  ? 'border-ocean-border/60 bg-ocean-mist/50 text-ocean-muted/60 line-through cursor-not-allowed'
                                  : isSelected
                                    ? 'border-ocean-primary bg-ocean-primary text-white cursor-pointer'
                                    : 'border-ocean-border bg-ocean-canvas text-ocean-ink hover:border-ocean-primary cursor-pointer'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {errors.timeSlot && (
                      <p className="text-xs text-ocean-error">{errors.timeSlot}</p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-ocean-border flex items-center justify-between gap-4">
                    {!rescheduleTargetId ? (
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ocean-body hover:text-ocean-ink transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        Back
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={handleStep2Continue}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors cursor-pointer"
                    >
                      {rescheduleTargetId ? 'Save New Time' : 'Enter Patient Details'}
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Patient Details Form */}
              {step === 3 && (
                <form onSubmit={handleConfirmSubmit} noValidate className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-sm font-medium text-ocean-ink mb-1.5"
                      >
                        Full name
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        autoComplete="name"
                        value={patientName}
                        onChange={(e) => {
                          setPatientName(e.target.value);
                          setErrors((prev) => ({ ...prev, patientName: undefined }));
                        }}
                        placeholder="e.g., Maya Lin"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-ocean-canvas border text-ocean-ink placeholder:text-ocean-muted/70 ${
                          errors.patientName
                            ? 'border-ocean-error'
                            : 'border-ocean-border focus:border-ocean-primary'
                        }`}
                      />
                      {errors.patientName && (
                        <p className="text-xs text-ocean-error mt-1.5">
                          {errors.patientName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-sm font-medium text-ocean-ink mb-1.5"
                      >
                        Mobile phone
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="(805) 555-0142"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-ocean-canvas border text-ocean-ink placeholder:text-ocean-muted/70 tabular-nums ${
                          errors.phone
                            ? 'border-ocean-error'
                            : 'border-ocean-border focus:border-ocean-primary'
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-xs text-ocean-error mt-1.5">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block text-sm font-medium text-ocean-ink mb-1.5"
                      >
                        Email address
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="maya@example.com"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-lg bg-ocean-canvas border text-ocean-ink placeholder:text-ocean-muted/70 ${
                          errors.email
                            ? 'border-ocean-error'
                            : 'border-ocean-border focus:border-ocean-primary'
                        }`}
                      />
                      {errors.email && (
                        <p className="text-xs text-ocean-error mt-1.5">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-insurance"
                        className="block text-sm font-medium text-ocean-ink mb-1.5"
                      >
                        Dental insurance
                      </label>
                      <select
                        id="booking-insurance"
                        value={insurance}
                        onChange={(e) => setInsurance(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-ocean-canvas border border-ocean-border text-ocean-ink focus:border-ocean-primary"
                      >
                        {INSURANCE_OPTIONS.map((plan) => (
                          <option key={plan} value={plan}>
                            {plan}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-ocean-ink mb-2.5">
                      Suite comfort preferences (optional)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {COMFORT_PREFERENCES.map((pref) => {
                        const selected = comfortPrefs.includes(pref);
                        return (
                          <button
                            key={pref}
                            type="button"
                            onClick={() => toggleComfortPref(pref)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                              selected
                                ? 'border-ocean-primary bg-ocean-primary-soft text-ocean-ink'
                                : 'border-ocean-border bg-ocean-canvas text-ocean-body hover:border-ocean-border-strong'
                            }`}
                          >
                            {pref}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block text-sm font-medium text-ocean-ink mb-1.5"
                    >
                      Notes for your doctor (optional)
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share sensitivity areas, questions, or recent X-rays..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-ocean-canvas border border-ocean-border text-ocean-ink placeholder:text-ocean-muted/70 focus:border-ocean-primary resize-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-ocean-border flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ocean-body hover:text-ocean-ink transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      Back
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-ocean-primary hover:bg-ocean-primary-hover rounded-lg transition-colors cursor-pointer"
                    >
                      Confirm Appointment
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Column: Live Booking Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-ocean-surface rounded-2xl border border-ocean-border p-6">
              <p className="text-xs font-medium text-ocean-primary mb-4">
                Appointment Summary
              </p>

              <div className="flex items-center gap-3 pb-5 mb-5 border-b border-ocean-border">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-ocean-mist shrink-0">
                  <ResilientImage
                    src={resolvedDoctor.image}
                    alt={resolvedDoctor.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ocean-ink truncate">
                    {resolvedDoctor.name}
                  </p>
                  <p className="text-xs text-ocean-muted truncate">
                    {resolvedDoctor.role}
                  </p>
                </div>
              </div>

              <dl className="space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs text-ocean-muted mb-0.5">Selected Care</dt>
                  <dd className="font-medium text-ocean-ink leading-snug">
                    {activeItemName}
                  </dd>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-xs text-ocean-muted mb-0.5">Patient Type</dt>
                    <dd className="font-medium text-ocean-ink capitalize">
                      {patientType} patient
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ocean-muted mb-0.5">Est. Duration</dt>
                    <dd className="font-medium text-ocean-ink tabular-nums">
                      {activeDuration} min
                    </dd>
                  </div>
                </div>

                <div>
                  <dt className="text-xs text-ocean-muted mb-0.5">Date &amp; Time</dt>
                  <dd className="font-medium text-ocean-ink tabular-nums">
                    {selectedDayOption
                      ? `${selectedDayOption.fullLabel}${
                          selectedTimeSlot ? ` · ${selectedTimeSlot}` : ' · Select time'
                        }`
                      : 'Select date'}
                  </dd>
                </div>

                <div className="pt-4 border-t border-ocean-border flex items-baseline justify-between gap-2">
                  <dt className="text-xs text-ocean-muted">Estimated Fee</dt>
                  <dd className="font-display text-xl text-ocean-ink tabular-nums">
                    {activePriceDisplay}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 pt-4 border-t border-ocean-border/60 text-xs text-ocean-muted leading-relaxed">
                No payment is collected today. Free cancellation or rescheduling up to 24
                hours prior to your visit.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
