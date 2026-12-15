import { BadRequestException } from '@nestjs/common';
import { User } from './user.entity';

/**
 * Aturan profil peserta — satu sumber kebenaran.
 * Peserta wajib melengkapi profil sebelum boleh mengambil/memesan paket.
 */

// Field yang boleh diubah peserta sendiri lewat PUT /users/profile/me.
// Field lain (role, hasPurchasedPackage, packageType, profileCompleted, isEmailVerified, …)
// diabaikan agar tidak bisa dimanipulasi dari browser.
const EDITABLE = ['name', 'phone', 'school', 'targetType', 'targetUniversity', 'targetMajor', 'goals'] as const;
type Editable = (typeof EDITABLE)[number];

const MAX_LEN: Record<Editable, number> = {
  name: 100, phone: 20, school: 150, targetType: 10,
  targetUniversity: 200, targetMajor: 200, goals: 1000,
};

export const TARGET_TYPES = ['PTN', 'Sekdin'];

/** Nomor HP Indonesia: 08xx / 628xx / +628xx, total 10–15 digit. */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-().]/g, '');
  let d = digits.startsWith('+') ? digits.slice(1) : digits;
  if (!/^\d+$/.test(d)) return null;
  if (d.startsWith('62')) d = '0' + d.slice(2);
  if (!/^08\d{8,13}$/.test(d)) return null;
  return d;
}

/** Ambil hanya field yang boleh diubah, rapikan, dan validasi. */
export function sanitizeProfileInput(body: any): Partial<User> {
  const out: Partial<User> = {};
  if (!body || typeof body !== 'object') return out;

  for (const key of EDITABLE) {
    if (!(key in body)) continue;
    const v = body[key];
    if (v === null || v === undefined) { (out as any)[key] = null; continue; }
    if (typeof v !== 'string') throw new BadRequestException(`Format ${key} tidak valid`);
    const s = v.trim();
    if (s.length > MAX_LEN[key]) throw new BadRequestException(`${key} terlalu panjang (maks. ${MAX_LEN[key]} karakter)`);
    (out as any)[key] = s === '' ? null : s;
  }

  if (out.name === null) throw new BadRequestException('Nama tidak boleh kosong');
  if (out.name && out.name.length < 2) throw new BadRequestException('Nama minimal 2 karakter');

  if (out.phone) {
    const p = normalizePhone(out.phone);
    if (!p) throw new BadRequestException('Nomor HP tidak valid. Gunakan format 08xxxxxxxxxx (10–15 digit).');
    out.phone = p;
  }

  if (out.targetType && !TARGET_TYPES.includes(out.targetType)) {
    throw new BadRequestException('Jalur tujuan harus PTN atau Sekdin');
  }
  return out;
}

/** Profil dianggap lengkap jika data wajib sudah terisi. */
export function isProfileComplete(u: Partial<User>): boolean {
  const filled = (s?: string | null) => !!s && s.trim().length > 0;
  if (!filled(u.name) || !filled(u.school) || !filled(u.targetUniversity)) return false;
  if (!u.phone || !normalizePhone(u.phone)) return false;
  if (!u.targetType || !TARGET_TYPES.includes(u.targetType)) return false;
  if (u.targetType === 'PTN' && !filled(u.targetMajor)) return false;
  return true;
}
