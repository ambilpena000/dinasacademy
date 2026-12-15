import { BadRequestException } from '@nestjs/common';
import { normalizePhone, sanitizeProfileInput, isProfileComplete } from './profile';

describe('profile rules', () => {
  it('normalizes Indonesian phone numbers', () => {
    expect(normalizePhone('0812-3456-7890')).toBe('081234567890');
    expect(normalizePhone('+62 812 3456 7890')).toBe('081234567890');
    expect(normalizePhone('6281234567890')).toBe('081234567890');
    expect(normalizePhone('12345')).toBeNull();
    expect(normalizePhone('0812abc45678')).toBeNull();
  });

  it('drops fields a student must not set', () => {
    const out = sanitizeProfileInput({
      name: ' Budi ', role: 'admin', hasPurchasedPackage: true,
      packageType: 'SKD', profileCompleted: true, isEmailVerified: true,
    });
    expect(out).toEqual({ name: 'Budi' });
  });

  it('rejects invalid input', () => {
    expect(() => sanitizeProfileInput({ phone: '123' })).toThrow(BadRequestException);
    expect(() => sanitizeProfileInput({ targetType: 'Lainnya' })).toThrow(BadRequestException);
    expect(() => sanitizeProfileInput({ name: '' })).toThrow(BadRequestException);
    expect(() => sanitizeProfileInput({ school: 'x'.repeat(151) })).toThrow(BadRequestException);
  });

  it('decides when a profile is complete', () => {
    const base = { name: 'Budi', phone: '081234567890', school: 'SMAN 1', targetType: 'PTN', targetUniversity: 'UI', targetMajor: 'Ilmu Komputer' };
    expect(isProfileComplete(base)).toBe(true);
    expect(isProfileComplete({ ...base, targetMajor: '' })).toBe(false);          // PTN wajib prodi
    expect(isProfileComplete({ ...base, targetType: 'Sekdin', targetMajor: undefined, targetUniversity: 'STAN' })).toBe(true);
    expect(isProfileComplete({ ...base, phone: undefined })).toBe(false);
    expect(isProfileComplete({ ...base, school: '  ' })).toBe(false);
    expect(isProfileComplete({ ...base, targetType: undefined })).toBe(false);
  });
});
