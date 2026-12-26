export type ServiceCategory = 'Preventive' | 'Cosmetic' | 'Restorative' | 'Orthodontics';

export interface DentalService {
  id: string;
  number: string;
  title: string;
  category: ServiceCategory;
  description: string;
  details: string[];
  durationMinutes: number;
  priceFrom: number;
  insuranceRange: string;
  recommendedDoctorIds: string[];
}

export interface DoctorProfile {
  id: string;
  name: string;
  lastName: string;
  credentials: string;
  role: string;
  specialties: ServiceCategory[];
  image: string;
  bio: string;
  education: string[];
  languages: string[];
  experienceYears: number;
  nextAvailableLabel: string;
  clinicDays: number[]; // 1 = Mon ... 6 = Sat
  philosophy: string;
}

export interface TreatmentPackage {
  id: string;
  name: string;
  tagline: string;
  category: string;
  price: number;
  billingNote: string;
  savingsNote: string;
  visitTimeline: string;
  featured?: boolean;
  includes: string[];
  defaultServiceId: string;
  recommendedDoctorId: string;
}

export interface PatientReview {
  id: string;
  patientName: string;
  treatment: string;
  category: ServiceCategory;
  doctorName: string;
  rating: number;
  visitMonth: string;
  quote: string;
  outcome: string;
}

export const CLINIC_IMAGES = {
  heroSuite: '/src/assets/images/hero_dental_suite_1798264012141.jpg',
  cosmeticCare: '/src/assets/images/service_cosmetic_care_1798264013773.jpg',
} as const;

export const CLINIC_INFO = {
  name: 'Maris Dental',
  tagline: 'Calm, precise dental care by the coast.',
  address: '412 Harbor Way, Suite 200',
  cityStateZip: 'Santa Barbara, CA 93101',
  phone: '(805) 555-0194',
  email: 'hello@marisdental.example',
  hours: [
    { days: 'Monday – Thursday', time: '8:00 AM – 6:00 PM' },
    { days: 'Friday', time: '8:00 AM – 4:00 PM' },
    { days: 'Saturday', time: '9:00 AM – 2:00 PM' },
    { days: 'Sunday', time: 'Closed (On-call urgent line)' },
  ],
};

export const STUDIO_METRICS = [
  { value: '14+ Years', label: 'Clinical care in Santa Barbara' },
  { value: '4.9 / 5.0', label: 'Across 642 verified patient reviews' },
  { value: '4 Specialists', label: 'Board-certified clinicians in-house' },
  { value: 'Same-Week', label: 'New patient opening availability' },
];

export const DENTAL_SERVICES: DentalService[] = [
  {
    id: 'srv-exam-cleaning',
    number: '01',
    title: 'Comprehensive Exam & AirFlow Cleaning',
    category: 'Preventive',
    description:
      'Gentle warm-water biofilm removal paired with low-dose digital X-rays, gum charting, and an oral cancer screening.',
    details: [
      'Guided AirFlow warm-water polishing (no harsh scraping)',
      'Digital intraoral scan and low-radiation radiographs',
      'Personalized enamel and gum-health care plan',
    ],
    durationMinutes: 60,
    priceFrom: 185,
    insuranceRange: '$0 – $45',
    recommendedDoctorIds: ['doc-elena-vance', 'doc-mateo-ramirez'],
  },
  {
    id: 'srv-periodontal',
    number: '02',
    title: 'Laser Gum Therapy & Maintenance',
    category: 'Preventive',
    description:
      'Targeted non-surgical periodontal therapy designed to calm inflammation, protect bone support, and promote faster recovery.',
    details: [
      'Pocket depth charting and bacterial assessment',
      'Comfortable localized numbing gel option',
      'Quarterly maintenance rhythm tailored to sensitivity',
    ],
    durationMinutes: 75,
    priceFrom: 340,
    insuranceRange: '$70 – $150',
    recommendedDoctorIds: ['doc-mateo-ramirez', 'doc-elena-vance'],
  },
  {
    id: 'srv-whitening',
    number: '03',
    title: 'Sensitivity-Free Studio Whitening',
    category: 'Cosmetic',
    description:
      'Single-visit LED whitening calibrated with desensitizing potassium nitrate gel for a natural, lifted enamel shade.',
    details: [
      'Custom shade mapping under daylight-balanced lighting',
      'Up to 4–6 shades brighter in one 60-minute session',
      'Take-home touch-up trays included for maintenance',
    ],
    durationMinutes: 60,
    priceFrom: 420,
    insuranceRange: 'Cosmetic (Cash / HSA)',
    recommendedDoctorIds: ['doc-elena-vance', 'doc-kenji-tanaka'],
  },
  {
    id: 'srv-veneers',
    number: '04',
    title: 'Hand-Layered Porcelain Veneers',
    category: 'Cosmetic',
    description:
      'Ultra-thin ceramic restorations shaped to mirror natural tooth translucency, facial balance, and gentle edge contours.',
    details: [
      'Digital smile preview before any tooth preparation',
      'Crafted with master ceramicists for lifelike shading',
      'Temporary try-in phase so you can approve fit and tone',
    ],
    durationMinutes: 90,
    priceFrom: 1450,
    insuranceRange: 'Cosmetic / Financing available',
    recommendedDoctorIds: ['doc-elena-vance', 'doc-kenji-tanaka'],
  },
  {
    id: 'srv-crowns',
    number: '05',
    title: 'Same-Day Ceramic Crowns & Onlays',
    category: 'Restorative',
    description:
      'Metal-free zirconia and lithium disilicate restorations milled from optical scans to seal cracked or worn teeth cleanly.',
    details: [
      'No messy putty impressions — fast optical scanning',
      'Exact bite calibration for lasting jaw comfort',
      'Color-matched precisely to neighboring enamel',
    ],
    durationMinutes: 90,
    priceFrom: 1280,
    insuranceRange: '$480 – $720',
    recommendedDoctorIds: ['doc-kenji-tanaka', 'doc-mateo-ramirez'],
  },
  {
    id: 'srv-implants',
    number: '06',
    title: 'Guided Dental Implants',
    category: 'Restorative',
    description:
      '3D CBCT-planned titanium and zirconia root replacements topped with custom-shaded ceramic crowns for permanent function.',
    details: [
      'Computer-guided keyhole placement for minimal swelling',
      'Seamless coordination between surgery and final crown',
      'Lifetime warranty on implant fixture hardware',
    ],
    durationMinutes: 90,
    priceFrom: 2950,
    insuranceRange: '$1,500 – $2,200',
    recommendedDoctorIds: ['doc-mateo-ramirez', 'doc-kenji-tanaka'],
  },
  {
    id: 'srv-aligners',
    number: '07',
    title: 'Clear Aligner Orthodontics',
    category: 'Orthodontics',
    description:
      'Discreet, custom-trimmed clear trays monitored with digital progress scans to straighten crowding and refine bite alignment.',
    details: [
      '3D tooth-movement simulation during first consult',
      'Average treatment span of 7–14 months',
      'Includes two sets of custom clear retainers',
    ],
    durationMinutes: 45,
    priceFrom: 3800,
    insuranceRange: '$2,100 – $2,950',
    recommendedDoctorIds: ['doc-imani-davis'],
  },
  {
    id: 'srv-tmj-guard',
    number: '08',
    title: 'Custom Bite & Night Guards',
    category: 'Orthodontics',
    description:
      '3D-printed dual-laminate guards engineered to relieve nighttime clenching, morning headaches, and enamel wear.',
    details: [
      'Precision digital bite registration',
      'Slim, breathable profile built for deep sleep',
      'Two-week fit refinement visit included',
    ],
    durationMinutes: 30,
    priceFrom: 540,
    insuranceRange: '$160 – $320',
    recommendedDoctorIds: ['doc-imani-davis', 'doc-kenji-tanaka'],
  },
];

export const DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-elena-vance',
    name: 'Dr. Elena Vance',
    lastName: 'Vance',
    credentials: 'DDS, AAACD',
    role: 'Founder & Cosmetic Dentist',
    specialties: ['Cosmetic', 'Preventive'],
    image: '/src/assets/images/doctor_elena_vance_1798264014533.jpg',
    bio: 'Leads conservative smile design and preventive care with a calm, unhurried chairside style suited to anxious patients.',
    education: [
      'DDS, UCLA School of Dentistry',
      'Accredited Member, American Academy of Cosmetic Dentistry',
    ],
    languages: ['English', 'French'],
    experienceYears: 14,
    nextAvailableLabel: 'Tomorrow, 10:30 AM',
    clinicDays: [1, 2, 3, 4],
    philosophy:
      'Healthy enamel should never look overly polished or artificial. We preserve natural structure first and enhance only what restores harmony.',
  },
  {
    id: 'doc-kenji-tanaka',
    name: 'Dr. Kenji Tanaka',
    lastName: 'Tanaka',
    credentials: 'DDS, MS',
    role: 'Lead Prosthodontist',
    specialties: ['Restorative', 'Cosmetic'],
    image: '/src/assets/images/doctor_marcus_chen_1798264013546.jpg',
    bio: 'Specializes in ceramic crowns, complex full-mouth rehabilitation, and optical-scan bite balancing for long-term comfort.',
    education: [
      'MS in Prosthodontics, UCSF School of Dentistry',
      'DDS, University of Washington',
    ],
    languages: ['English', 'Japanese'],
    experienceYears: 11,
    nextAvailableLabel: 'Thursday, 9:00 AM',
    clinicDays: [1, 2, 4, 5],
    philosophy:
      'Precision dentistry is quiet dentistry. When a restoration fits to the micron, patients forget it is even there.',
  },
  {
    id: 'doc-imani-davis',
    name: 'Dr. Imani Davis',
    lastName: 'Davis',
    credentials: 'DMD, MSD',
    role: 'Orthodontist & Aligner Specialist',
    specialties: ['Orthodontics'],
    image: '/src/assets/images/doctor_amara_okafor_1798264014971.jpg',
    bio: 'Designs discreet adult and teen clear-aligner plans focused on facial balance, airway space, and comfortable retention.',
    education: [
      'MSD in Orthodontics, University of the Pacific',
      'DMD, Harvard School of Dental Medicine',
    ],
    languages: ['English'],
    experienceYears: 9,
    nextAvailableLabel: 'Friday, 1:15 PM',
    clinicDays: [2, 3, 5, 6],
    philosophy:
      'Aligning teeth works best when it respects your everyday schedule—fewer office visits, predictable milestones, and calm check-ins.',
  },
  {
    id: 'doc-mateo-ramirez',
    name: 'Dr. Mateo Ramirez',
    lastName: 'Ramirez',
    credentials: 'DDS, DABOI',
    role: 'Implant & Restorative Director',
    specialties: ['Restorative', 'Preventive'],
    image: '/src/assets/images/doctor_julian_reyes_1798264016309.jpg',
    bio: 'Brings 18 years of guided implant surgery, periodontal microsurgery, and gentle sedation dentistry to complex cases.',
    education: [
      'Diplomate, American Board of Oral Implantology',
      'DDS, University of Southern California',
    ],
    languages: ['English', 'Spanish'],
    experienceYears: 18,
    nextAvailableLabel: 'Wednesday, 2:00 PM',
    clinicDays: [1, 3, 4, 6],
    philosophy:
      'Every step is explained plainly before we pick up an instrument. Trust lowers anxiety faster than anything else in the room.',
  },
];

export const TREATMENT_PACKAGES: TreatmentPackage[] = [
  {
    id: 'pkg-preventive',
    name: 'Annual Coastal Preventive',
    tagline: 'Everything needed to keep enamel, gums, and X-rays consistently on track year-round.',
    category: 'Preventive Care',
    price: 390,
    billingNote: 'Per year · No insurance required',
    savingsNote: 'Saves $115 vs. individual visits',
    visitTimeline: '2 visits spaced 6 months apart',
    includes: [
      'Two AirFlow warm-water cleanings',
      'Two comprehensive doctor examinations',
      'Annual low-dose digital X-rays',
      'Oral cancer & gum-health screening',
      '15% savings on any restorative treatment',
    ],
    defaultServiceId: 'srv-exam-cleaning',
    recommendedDoctorId: 'doc-elena-vance',
  },
  {
    id: 'pkg-bright-smile',
    name: 'Studio Bright Smile',
    tagline: 'Our signature preparation before weddings, milestones, or a subtle confidence refresh.',
    category: 'Cosmetic Care',
    price: 680,
    billingNote: 'Flat package · FSA/HSA eligible',
    savingsNote: 'Saves $160 vs. separate bookings',
    visitTimeline: 'Single 2-hour visit + custom trays',
    featured: true,
    includes: [
      'Pre-whitening AirFlow stain-removal cleaning',
      'Full 60-minute sensitivity-free LED whitening',
      'Enamel remineralization serum treatment',
      'Custom fitted take-home touch-up trays',
      'Follow-up shade check within 30 days',
    ],
    defaultServiceId: 'srv-whitening',
    recommendedDoctorId: 'doc-elena-vance',
  },
  {
    id: 'pkg-restorative-eval',
    name: 'Aligner & Smile Blueprint',
    tagline: 'Complete diagnostic planning for patients considering clear aligners, veneers, or implants.',
    category: 'Diagnostic Planning',
    price: 245,
    billingNote: 'Credited in full toward treatment',
    savingsNote: 'Includes $350 3D imaging suite',
    visitTimeline: 'Single 60-minute consultation',
    includes: [
      '3D CBCT cone-beam & optical intraoral scan',
      'Digital bite & alignment simulation preview',
      'Joint review with prosthodontist or orthodontist',
      'Transparent written fee & timeline breakdown',
      'Zero-obligation take-home care report',
    ],
    defaultServiceId: 'srv-aligners',
    recommendedDoctorId: 'doc-imani-davis',
  },
];

export const PATIENT_REVIEWS: PatientReview[] = [
  {
    id: 'rev-1',
    patientName: 'Hannah Gallagher',
    treatment: 'Comprehensive Exam & AirFlow Cleaning',
    category: 'Preventive',
    doctorName: 'Dr. Elena Vance',
    rating: 5,
    visitMonth: 'November 2026',
    quote:
      'I put off dental visits for nearly five years because cold water and loud scrapers always triggered anxiety. The warm-water cleaning here felt genuinely calm—and looking out at the morning fog instead of a bright ceiling changed everything.',
    outcome: 'Returned for regular 6-month checkups without sedation.',
  },
  {
    id: 'rev-2',
    patientName: 'David Kowalski',
    treatment: 'Guided Dental Implant & Ceramic Crown',
    category: 'Restorative',
    doctorName: 'Dr. Mateo Ramirez',
    rating: 5,
    visitMonth: 'October 2026',
    quote:
      'Dr. Ramirez walked me through my 3D scan on the screen and wrote down the exact timeline and cost before we started. Recovery from the guided implant took a single quiet weekend, and Dr. Tanaka matched the crown color so well I cannot spot it.',
    outcome: 'Full chewing strength restored in 14 weeks.',
  },
  {
    id: 'rev-3',
    patientName: 'Priya Subramanian',
    treatment: 'Clear Aligner Orthodontics',
    category: 'Orthodontics',
    doctorName: 'Dr. Imani Davis',
    rating: 5,
    visitMonth: 'September 2026',
    quote:
      'My lower crowding had drifted back since college. Dr. Davis built a nine-month clear aligner sequence that only needed four quick in-studio visits. The digital preview at week one matched the final result almost millimeter for millimeter.',
    outcome: 'Completed in 9 months with two retainers included.',
  },
  {
    id: 'rev-4',
    patientName: 'Thomas Lindholm',
    treatment: 'Studio Bright Smile Package',
    category: 'Cosmetic',
    doctorName: 'Dr. Elena Vance',
    rating: 5,
    visitMonth: 'August 2026',
    quote:
      'Every past whitening left my teeth aching for two days. The sensitivity-free protocol here gave me a clean, natural shade lift right before our daughter’s wedding with zero zingers afterward.',
    outcome: 'Four shades brighter with zero post-visit sensitivity.',
  },
  {
    id: 'rev-5',
    patientName: 'Claire Beauregard',
    treatment: 'Same-Day Ceramic Crown',
    category: 'Restorative',
    doctorName: 'Dr. Kenji Tanaka',
    rating: 5,
    visitMonth: 'July 2026',
    quote:
      'I cracked a molar on a Friday morning and dreaded weeks with a fragile temporary crown. Maris got me in the next day, scanned my tooth digitally, and placed the finished ceramic crown in one calm afternoon.',
    outcome: 'Cracked molar repaired in a single 90-minute visit.',
  },
  {
    id: 'rev-6',
    patientName: 'Samuel Osei',
    treatment: 'Custom Bite & Night Guard',
    category: 'Orthodontics',
    doctorName: 'Dr. Imani Davis',
    rating: 5,
    visitMonth: 'June 2026',
    quote:
      'Waking up with jaw tension had become routine. My slim 3D-printed guard fit snugly from the first night without feeling bulky, and my morning headaches faded within the first two weeks.',
    outcome: 'Eliminated morning jaw tightness within 14 days.',
  },
];

export const RATING_BREAKDOWN = [
  { stars: 5, percentage: 94, count: 603 },
  { stars: 4, percentage: 5, count: 32 },
  { stars: 3, percentage: 1, count: 7 },
  { stars: 2, percentage: 0, count: 0 },
  { stars: 1, percentage: 0, count: 0 },
];

export const INSURANCE_OPTIONS = [
  'Self-Pay / No Insurance',
  'Delta Dental PPO',
  'Cigna DPPO',
  'MetLife PDP Plus',
  'Aetna PPO',
  'Blue Shield Dental',
  'Guardian DentalGuard',
  'Other PPO Plan',
];

export const COMFORT_PREFERENCES = [
  'Noise-canceling headphones',
  'Warm blanket & neck pillow',
  'Explain every step aloud',
  'Quiet visit (minimal small talk)',
  'Extra numbing gel before care',
];

export const MORNING_SLOTS = ['08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM'];
export const AFTERNOON_SLOTS = ['01:15 PM', '02:15 PM', '03:30 PM', '04:30 PM'];
