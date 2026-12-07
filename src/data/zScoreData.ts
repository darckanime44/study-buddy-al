import { QuotaMode, UniversityCourse } from '../types';

export interface DistrictOption {
  id: string;
  nameEn: string;
  nameSi: string;
  /**
   * Indicative quota variance relative to baseline district cutoffs.
   * Positive for highly competitive districts (e.g., Colombo/Gampaha),
   * slightly negative for educationally disadvantaged districts under UGC district quota rules.
   * Zeroed out in All-Island Merit mode.
   */
  quotaDelta: number;
}

export const SRI_LANKA_DISTRICTS: DistrictOption[] = [
  { id: 'colombo', nameEn: 'Colombo', nameSi: 'කොළඹ', quotaDelta: 0.12 },
  { id: 'gampaha', nameEn: 'Gampaha', nameSi: 'ගම්පහ', quotaDelta: 0.08 },
  { id: 'kalutara', nameEn: 'Kalutara', nameSi: 'කළුතර', quotaDelta: 0.03 },
  { id: 'kandy', nameEn: 'Kandy', nameSi: 'මහනුවර', quotaDelta: 0.06 },
  { id: 'matale', nameEn: 'Matale', nameSi: 'මාතලේ', quotaDelta: -0.06 },
  { id: 'nuwara_eliya', nameEn: 'Nuwara Eliya', nameSi: 'නුවරඑළිය', quotaDelta: -0.14 },
  { id: 'galle', nameEn: 'Galle', nameSi: 'ගාල්ල', quotaDelta: 0.07 },
  { id: 'matara', nameEn: 'Matara', nameSi: 'මාතර', quotaDelta: 0.08 },
  { id: 'hambantota', nameEn: 'Hambantota', nameSi: 'හම්බන්තොට', quotaDelta: -0.04 },
  { id: 'jaffna', nameEn: 'Jaffna', nameSi: 'යාපනය', quotaDelta: 0.05 },
  { id: 'kilinochchi', nameEn: 'Kilinochchi', nameSi: 'කිලිනොච්චිය', quotaDelta: -0.18 },
  { id: 'mannar', nameEn: 'Mannar', nameSi: 'මන්නාරම', quotaDelta: -0.16 },
  { id: 'vavuniya', nameEn: 'Vavuniya', nameSi: 'වවුනියාව', quotaDelta: -0.12 },
  { id: 'mullaitivu', nameEn: 'Mullaitivu', nameSi: 'මුලතිව්', quotaDelta: -0.18 },
  { id: 'batticaloa', nameEn: 'Batticaloa', nameSi: 'මඩකලපුව', quotaDelta: -0.05 },
  { id: 'ampara', nameEn: 'Ampara', nameSi: 'අම්පාර', quotaDelta: -0.07 },
  { id: 'trincomalee', nameEn: 'Trincomalee', nameSi: 'ත්‍රිකුණාමලය', quotaDelta: -0.11 },
  { id: 'kurunegala', nameEn: 'Kurunegala', nameSi: 'කුරුණෑගල', quotaDelta: 0.04 },
  { id: 'puttalam', nameEn: 'Puttalam', nameSi: 'පුත්තලම', quotaDelta: -0.09 },
  { id: 'anuradhapura', nameEn: 'Anuradhapura', nameSi: 'අනුරාධපුරය', quotaDelta: -0.08 },
  { id: 'polonnaruwa', nameEn: 'Polonnaruwa', nameSi: 'පොළොන්නරුව', quotaDelta: -0.13 },
  { id: 'badulla', nameEn: 'Badulla', nameSi: 'බදුල්ල', quotaDelta: -0.05 },
  { id: 'monaragala', nameEn: 'Monaragala', nameSi: 'මොණරාගල', quotaDelta: -0.14 },
  { id: 'ratnapura', nameEn: 'Ratnapura', nameSi: 'රත්නපුරය', quotaDelta: -0.02 },
  { id: 'kegalle', nameEn: 'Kegalle', nameSi: 'කෑගල්ල', quotaDelta: 0.01 },
];

export const SEED_UNIVERSITY_COURSES: UniversityCourse[] = [
  // Physical Science
  {
    id: 'ps-eng-mrt',
    stream: 'physical',
    nameEn: 'Engineering (Moratuwa)',
    nameSi: 'ඉංජිනේරු විද්‍යාව (මොරටුව)',
    universitiesEn: 'University of Moratuwa',
    universitiesSi: 'මොරටුව විශ්වවිද්‍යාලය',
    referenceZ: 2.12,
    meritOffset: 0.14,
  },
  {
    id: 'ps-ai-mrt',
    stream: 'physical',
    nameEn: 'BSc (Hons) in Artificial Intelligence',
    nameSi: 'කෘත්‍රිම බුද්ධිය පිළිබඳ විද්‍යාවේදී (ගෞරව)',
    universitiesEn: 'University of Moratuwa',
    universitiesSi: 'මොරටුව විශ්වවිද්‍යාලය',
    referenceZ: 2.02,
    meritOffset: 0.10,
  },
  {
    id: 'ps-eng-pdn',
    stream: 'physical',
    nameEn: 'Engineering (Peradeniya)',
    nameSi: 'ඉංජිනේරු විද්‍යාව (පේරාදෙණිය)',
    universitiesEn: 'University of Peradeniya',
    universitiesSi: 'පේරාදෙණිය විශ්වවිද්‍යාලය',
    referenceZ: 1.84,
    meritOffset: 0.12,
  },
  {
    id: 'ps-cs-ucsc',
    stream: 'physical',
    nameEn: 'BSc in Computer Science / Data Science',
    nameSi: 'පරිගණක විද්‍යාව / දත්ත විද්‍යාව',
    universitiesEn: 'UCSC (Colombo) / Peradeniya',
    universitiesSi: 'කොළඹ (UCSC) / පේරාදෙණිය',
    referenceZ: 1.78,
    meritOffset: 0.08,
  },
  {
    id: 'ps-eng-ruh',
    stream: 'physical',
    nameEn: 'Engineering (Ruhuna / Sri Jayewardenepura)',
    nameSi: 'ඉංජිනේරු විද්‍යාව (රුහුණ / ජයවර්ධනපුර)',
    universitiesEn: 'Ruhuna / USJP',
    universitiesSi: 'රුහුණ / ශ්‍රී ජයවර්ධනපුර',
    referenceZ: 1.66,
    meritOffset: 0.11,
  },
  {
    id: 'ps-tlm-mrt',
    stream: 'physical',
    nameEn: 'Transport & Logistics Management',
    nameSi: 'ප්‍රවාහන හා සැපයුම් කළමනාකරණය',
    universitiesEn: 'University of Moratuwa',
    universitiesSi: 'මොරටුව විශ්වවිද්‍යාලය',
    referenceZ: 1.68,
    meritOffset: 0.07,
  },
  {
    id: 'ps-it-mrt',
    stream: 'physical',
    nameEn: 'BSc (Hons) in Information Technology',
    nameSi: 'තොරතුරු තාක්ෂණය (ගෞරව)',
    universitiesEn: 'University of Moratuwa',
    universitiesSi: 'මොරටුව විශ්වවිද්‍යාලය',
    referenceZ: 1.56,
    meritOffset: 0.08,
  },
  {
    id: 'ps-qs-mrt',
    stream: 'physical',
    nameEn: 'Quantity Surveying',
    nameSi: 'ප්‍රමාණ සමීක්ෂණය',
    universitiesEn: 'University of Moratuwa',
    universitiesSi: 'මොරටුව විශ්වවිද්‍යාලය',
    referenceZ: 1.52,
    meritOffset: 0.07,
  },
  {
    id: 'ps-eng-uoj',
    stream: 'physical',
    nameEn: 'Engineering (Jaffna / South Eastern)',
    nameSi: 'ඉංජිනේරු විද්‍යාව (යාපනය / අග්නිදිග)',
    universitiesEn: 'University of Jaffna / SEUSL',
    universitiesSi: 'යාපනය / අග්නිදිග විශ්වවිද්‍යාලය',
    referenceZ: 1.44,
    meritOffset: 0.10,
  },
  {
    id: 'ps-surv-sab',
    stream: 'physical',
    nameEn: 'Surveying Sciences',
    nameSi: 'මිනුම් විද්‍යාව',
    universitiesEn: 'Sabaragamuwa University',
    universitiesSi: 'සබරගමුව විශ්වවිද්‍යාලය',
    referenceZ: 1.04,
    meritOffset: 0.06,
  },
  {
    id: 'ps-sci-gen',
    stream: 'physical',
    nameEn: 'Physical Science (General / Special)',
    nameSi: 'භෞතික විද්‍යාව (සාමාන්‍ය / විශේෂ)',
    universitiesEn: 'Colombo / Peradeniya / Kelaniya / USJP',
    universitiesSi: 'කොළඹ / පේරාදෙණිය / කැලණිය / ජයවර්ධනපුර',
    referenceZ: 0.85,
    meritOffset: 0.08,
  },

  // Biological Science
  {
    id: 'bs-med-cmb',
    stream: 'biological',
    nameEn: 'Medicine / MBBS (Colombo / Peradeniya)',
    nameSi: 'වෛද්‍ය විද්‍යාව / MBBS (කොළඹ / පේරාදෙණිය)',
    universitiesEn: 'Colombo / Peradeniya',
    universitiesSi: 'කොළඹ / පේරාදෙණිය',
    referenceZ: 2.08,
    meritOffset: 0.14,
  },
  {
    id: 'bs-med-usjp',
    stream: 'biological',
    nameEn: 'Medicine / MBBS (USJP / Kelaniya / Ruhuna)',
    nameSi: 'වෛද්‍ය විද්‍යාව / MBBS (ජයවර්ධනපුර / කැලණිය / රුහුණ)',
    universitiesEn: 'USJP / Kelaniya / Ruhuna',
    universitiesSi: 'ජයවර්ධනපුර / කැලණිය / රුහුණ',
    referenceZ: 1.85,
    meritOffset: 0.12,
  },
  {
    id: 'bs-bds-pdn',
    stream: 'biological',
    nameEn: 'Dental Surgery (BDS)',
    nameSi: 'දන්ත වෛද්‍ය විද්‍යාව (BDS)',
    universitiesEn: 'University of Peradeniya / USJP',
    universitiesSi: 'පේරාදෙණිය / ශ්‍රී ජයවර්ධනපුර',
    referenceZ: 1.68,
    meritOffset: 0.10,
  },
  {
    id: 'bs-med-reg',
    stream: 'biological',
    nameEn: 'Medicine / MBBS (Jaffna / Rajarata / Wayamba)',
    nameSi: 'වෛද්‍ය විද්‍යාව / MBBS (යාපනය / රජරට / වයඹ)',
    universitiesEn: 'Jaffna / Rajarata / Eastern / Wayamba',
    universitiesSi: 'යාපනය / රජරට / නැගෙනහිර / වයඹ',
    referenceZ: 1.58,
    meritOffset: 0.11,
  },
  {
    id: 'bs-vet-pdn',
    stream: 'biological',
    nameEn: 'Veterinary Medicine & Animal Science',
    nameSi: 'පශු වෛද්‍ය විද්‍යාව',
    universitiesEn: 'University of Peradeniya',
    universitiesSi: 'පේරාදෙණිය විශ්වවිද්‍යාලය',
    referenceZ: 1.38,
    meritOffset: 0.08,
  },
  {
    id: 'bs-bio-gen',
    stream: 'biological',
    nameEn: 'Biological Science (General / Special)',
    nameSi: 'ජීව විද්‍යාව (සාමාන්‍ය / විශේෂ)',
    universitiesEn: 'Colombo / Peradeniya / USJP / Kelaniya',
    universitiesSi: 'කොළඹ / පේරාදෙණිය / ජයවර්ධනපුර / කැලණිය',
    referenceZ: 1.02,
    meritOffset: 0.08,
  },
  {
    id: 'bs-agri-pdn',
    stream: 'biological',
    nameEn: 'Agricultural Technology & Sciences',
    nameSi: 'කෘෂිකර්ම තාක්ෂණ හා කෘෂි විද්‍යාව',
    universitiesEn: 'Peradeniya / Ruhuna / Rajarata / Wayamba',
    universitiesSi: 'පේරාදෙණිය / රුහුණ / රජරට / වයඹ',
    referenceZ: 0.92,
    meritOffset: 0.06,
  },
  {
    id: 'bs-app-bio',
    stream: 'biological',
    nameEn: 'Applied Sciences (Biological Science)',
    nameSi: 'ව්‍යවහාරික විද්‍යාව (ජීව විද්‍යා)',
    universitiesEn: 'Sabaragamuwa / Rajarata / Wayamba',
    universitiesSi: 'සබරගමුව / රජරට / වයඹ',
    referenceZ: 0.68,
    meritOffset: 0.05,
  },
];

export function getEffectiveTargetZ(
  course: UniversityCourse,
  districtId: string,
  quotaMode: QuotaMode
): number {
  if (quotaMode === 'merit') {
    return Math.round((course.referenceZ + (course.meritOffset ?? 0.1)) * 100) / 100;
  }
  const dist = SRI_LANKA_DISTRICTS.find((d) => d.id === districtId);
  const delta = dist ? dist.quotaDelta : 0;
  return Math.round((course.referenceZ + delta) * 100) / 100;
}

/**
 * Indicative mapping from average A/L past-paper marks (%) to an approximate Z-score band.
 * Sri Lankan A/L Z-scores depend on national island-wide mean & SD per subject, so this
 * provides a motivational study approximation (e.g., 50% -> ~0.35, 70% -> ~1.35, 85% -> ~2.10).
 */
export function estimateZScoreFromMarks(avgMarks: number): number {
  const clamped = Math.min(100, Math.max(0, avgMarks));
  const raw = (clamped - 43) * 0.05;
  const bounded = Math.min(3.0, Math.max(-1.0, raw));
  return Math.round(bounded * 100) / 100;
}
