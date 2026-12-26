export interface AppointmentRecord {
  id: string;
  referenceCode: string;
  patientName: string;
  email: string;
  phone: string;
  patientType: 'new' | 'returning';
  itemType: 'service' | 'package';
  itemId: string;
  itemName: string;
  priceDisplay: string;
  durationMinutes: number;
  doctorId: string;
  doctorName: string;
  dateISO: string; // YYYY-MM-DD
  dateLabel: string; // e.g., Tue, Jan 5
  timeSlot: string; // e.g., 10:30 AM
  insurance: string;
  comfortPreferences: string[];
  notes: string;
  createdAt: string;
  status: 'Confirmed' | 'Cancelled';
}

const STORAGE_KEY = 'maris_dental_appointments_v1';

// Pre-seeded realistic busy slots so calendar reflects realistic clinic availability
export const STATIC_BOOKED_SLOTS: Record<string, string[]> = {
  // keyed by `${doctorId}|${dayOffset}`
  'doc-elena-vance|1': ['08:30 AM', '01:15 PM'],
  'doc-elena-vance|2': ['10:30 AM', '03:30 PM'],
  'doc-kenji-tanaka|1': ['09:30 AM', '02:15 PM'],
  'doc-imani-davis|2': ['11:30 AM', '04:30 PM'],
  'doc-mateo-ramirez|3': ['09:30 AM', '02:15 PM'],
};

export function loadAppointments(): AppointmentRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAppointments(records: AppointmentRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Gracefully ignore storage quota or privacy-mode errors
  }
}

export function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MD-${suffix}`;
}

export interface ClinicDayOption {
  dateISO: string;
  weekdayShort: string;
  dayNumber: string;
  monthShort: string;
  fullLabel: string;
  dayOfWeek: number;
  offsetIndex: number;
}

export function getUpcomingClinicDays(count = 14): ClinicDayOption[] {
  const days: ClinicDayOption[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  let offset = 0;

  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    offset += 1;
    const dow = cursor.getDay();
    if (dow === 0) continue; // Closed Sundays

    const year = cursor.getFullYear();
    const month = String(cursor.getMonth() + 1).padStart(2, '0');
    const day = String(cursor.getDate()).padStart(2, '0');

    days.push({
      dateISO: `${year}-${month}-${day}`,
      weekdayShort: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: String(cursor.getDate()),
      monthShort: cursor.toLocaleDateString('en-US', { month: 'short' }),
      fullLabel: cursor.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      dayOfWeek: dow,
      offsetIndex: offset,
    });
  }

  return days;
}

function parseSlotTimeTo24h(slot: string): { hours: number; minutes: number } {
  const [timePart, meridiem] = slot.split(' ');
  const [rawH, rawM] = timePart.split(':').map(Number);
  let hours = rawH;
  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return { hours, minutes: rawM };
}

function toICSDate(dateISO: string, hours: number, minutes: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d, hours, minutes, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}${pad(dt.getMinutes())}00`;
}

export function downloadCalendarInvite(appt: AppointmentRecord): void {
  const { hours, minutes } = parseSlotTimeTo24h(appt.timeSlot);
  const startStr = toICSDate(appt.dateISO, hours, minutes);
  const totalEndMinutes = hours * 60 + minutes + appt.durationMinutes;
  const endHours = Math.floor(totalEndMinutes / 60);
  const endMinutes = totalEndMinutes % 60;
  const endStr = toICSDate(appt.dateISO, endHours, endMinutes);

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Maris Dental//Appointment//EN',
    'BEGIN:VEVENT',
    `UID:${appt.referenceCode}@marisdental.example`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:Maris Dental — ${appt.itemName}`,
    `DESCRIPTION:Reference: ${appt.referenceCode}\\nClinician: ${appt.doctorName}\\nPhone: (805) 555-0194`,
    'LOCATION:412 Harbor Way\\, Suite 200\\, Santa Barbara\\, CA 93101',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Maris-Dental-${appt.referenceCode}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
