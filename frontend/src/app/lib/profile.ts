// Aturan profil peserta — sama dengan backend/src/users/profile.ts.
// Backend tetap jadi penentu akhir; ini hanya untuk pesan error yang cepat di form.

export interface ProfileFields {
  name?: string;
  phone?: string;
  school?: string;
  targetType?: string;
  targetUniversity?: string;
  targetMajor?: string;
}

/** Nomor HP Indonesia: 08xx / 628xx / +628xx, total 10–15 digit. */
export function normalizePhone(raw: string): string | null {
  const digits = (raw || '').replace(/[\s\-().]/g, '');
  let d = digits.startsWith('+') ? digits.slice(1) : digits;
  if (!/^\d+$/.test(d)) return null;
  if (d.startsWith('62')) d = '0' + d.slice(2);
  if (!/^08\d{8,13}$/.test(d)) return null;
  return d;
}

/** Daftar data wajib yang masih kosong/salah (kosong = profil lengkap). */
export function profileProblems(p: ProfileFields): string[] {
  const filled = (s?: string) => !!s && s.trim().length > 0;
  const out: string[] = [];
  if (!filled(p.name) || p.name!.trim().length < 2) out.push('Nama lengkap');
  if (!filled(p.phone)) out.push('Nomor HP / WhatsApp');
  else if (!normalizePhone(p.phone!)) out.push('Nomor HP tidak valid (contoh: 081234567890)');
  if (!filled(p.school)) out.push('Asal sekolah');
  if (p.targetType !== 'PTN' && p.targetType !== 'Sekdin') out.push('Jalur tujuan');
  else {
    if (!filled(p.targetUniversity)) out.push(p.targetType === 'PTN' ? 'Universitas tujuan' : 'Sekolah kedinasan tujuan');
    if (p.targetType === 'PTN' && !filled(p.targetMajor)) out.push('Program studi tujuan');
  }
  return out;
}

export const isProfileComplete = (p: ProfileFields) => profileProblems(p).length === 0;
