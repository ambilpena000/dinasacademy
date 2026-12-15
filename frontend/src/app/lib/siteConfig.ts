// ════════════════════════════════════════════════════════════════════
//  PENGATURAN KONTAK & MEDIA SOSIAL — ubah di sini saja
// ════════════════════════════════════════════════════════════════════

/** Nomor WhatsApp admin, format internasional tanpa "+" (contoh: 6281234567890). */
export const WA_ADMIN = '6282244135283';

/** Akun yang wajib di-follow peserta untuk mengaktifkan paket gratis. */
export const INSTAGRAM = {
  username: 'ambilpena',                          // tanpa "@"  ← GANTI sesuai akun asli
  url: 'https://www.instagram.com/ambilpena.id/',    // ← GANTI sesuai akun asli
};
export const TIKTOK = {
  username: 'ambilpena',                          // tanpa "@"  ← GANTI sesuai akun asli
  url: 'https://www.tiktok.com/@ambilpena',       // ← GANTI sesuai akun asli
};

/** Jumlah teman yang harus dibagikan info promo. */
export const SHARE_FRIENDS = 5;

/** Alamat website yang dibagikan peserta ke temannya. */
export const SITE_URL = typeof window !== 'undefined' ? window.location.origin : '';

/** Buat link wa.me dengan pesan yang sudah terisi. */
export function waLink(text: string, phone: string = WA_ADMIN): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/** Nomor HP peserta (08xx / +62xx) → format wa.me (62xx). Kosong jika tidak valid. */
export function toWaNumber(phone?: string | null): string {
  const d = (phone || '').replace(/\D/g, '');
  if (d.startsWith('62')) return d;
  if (d.startsWith('0')) return '62' + d.slice(1);
  return '';
}

/** Pesanan paket gratis bersyarat (follow & share), bukan transfer/e-wallet. */
export function isFreeOrder(o: { paymentMethod?: string; totalAmount?: number; amount?: number }): boolean {
  return (o.paymentMethod || '').toLowerCase().startsWith('gratis');
}
