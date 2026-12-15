import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Instagram, Share2, MessageCircle, CheckCircle2, Copy, Clock, ExternalLink } from 'lucide-react';
import { INSTAGRAM, TIKTOK, SHARE_FRIENDS, SITE_URL, waLink } from '../lib/siteConfig';

interface Props {
  pkg: { name: string };
  user: { name?: string; email?: string; phone?: string } | null;
  /** true jika sudah pernah mengajukan dan sedang menunggu verifikasi admin */
  pending: boolean;
  /** Dipanggil saat peserta menekan "Kirim Bukti" (membuat pesanan pending di server). */
  onSubmit: () => Promise<void>;
  onClose: () => void;
}

function TikTokIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1 0-5.18c.27 0 .53.04.77.12V9.68a5.73 5.73 0 0 0-.77-.05A5.68 5.68 0 0 0 4.18 15.3 5.68 5.68 0 0 0 9.86 21a5.68 5.68 0 0 0 5.68-5.68V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
    </svg>
  );
}

/**
 * Syarat aktivasi paket gratis: follow Instagram, follow TikTok, share ke 5 teman,
 * lalu kirim screenshot bukti ke WhatsApp admin. Admin mengaktifkan setelah memeriksa.
 */
export function FreeClaimModal({ pkg, user, pending, onSubmit, onClose }: Props) {
  const [done, setDone] = useState({ ig: pending, tt: pending, share: pending });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const allDone = done.ig && done.tt && done.share;

  const shareText =
    `Ada try out SNBT GRATIS dari Dinas Academy! 🎯\n` +
    `Soal sesuai kisi-kisi terbaru + pembahasan & ranking nasional.\n` +
    `Daftar di sini: ${SITE_URL}`;

  const proofText =
    `Halo Admin Dinas Academy 👋\n` +
    `Saya ingin mengaktifkan *${pkg.name}* (GRATIS).\n\n` +
    `Nama: ${user?.name || '-'}\n` +
    `Email akun: ${user?.email || '-'}\n` +
    `No. HP: ${user?.phone || '-'}\n\n` +
    `Bukti yang saya lampirkan:\n` +
    `1. Screenshot sudah follow Instagram @${INSTAGRAM.username}\n` +
    `2. Screenshot sudah follow TikTok @${TIKTOK.username}\n` +
    `3. Screenshot sudah share ke ${SHARE_FRIENDS} teman\n\n` +
    `(screenshot saya kirim di chat ini)`;

  const copyShare = async () => {
    try { await navigator.clipboard.writeText(shareText); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* abaikan */ }
  };

  // Link WA dibuka langsung oleh <a> (tidak diblokir browser); pesanan dibuat bersamaan.
  const handleSend = async () => {
    setError('');
    try {
      await onSubmit();
      setSent(true);
    } catch (err: any) {
      setError(err?.message || 'Gagal mengajukan paket. Coba lagi.');
    }
  };

  const Step = ({ n, checked, onToggle, title, children }: {
    n: number; checked: boolean; onToggle: () => void; title: string; children: React.ReactNode;
  }) => (
    <div className={`rounded-xl border-2 p-3.5 transition-all ${checked ? 'border-green-400 bg-green-50/60' : 'border-gray-200'}`}>
      <div className="flex items-start gap-3">
        <span className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold ${checked ? 'bg-green-500 text-white' : 'bg-blue-100 text-[#2563EB]'}`}>
          {checked ? <CheckCircle2 className="w-4 h-4" /> : n}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm mb-2">{title}</p>
          {children}
          <label className="mt-2.5 flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={checked} onChange={onToggle} className="w-4 h-4 accent-green-600" />
            Sudah, dan saya sudah screenshot buktinya
          </label>
        </div>
      </div>
    </div>
  );

  const btn = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        onClick={e => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-5 border-b border-gray-100 flex justify-between items-start sticky top-0 bg-white z-10">
          <div>
            <p className="text-xs font-bold text-emerald-600 mb-0.5">🎁 PAKET GRATIS</p>
            <h3 className="text-lg font-bold text-gray-900">{pkg.name}</h3>
            <p className="text-sm text-gray-600 mt-0.5">Selesaikan 3 langkah ini, lalu kirim buktinya ke admin.</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center flex-shrink-0">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {sent ? (
          <div className="p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-3">
              <Clock className="w-7 h-7 text-yellow-600" />
            </div>
            <h4 className="font-bold text-gray-900 mb-1">Pengajuan terkirim!</h4>
            <p className="text-sm text-gray-600 mb-4">
              Pastikan kamu sudah <b>melampirkan 3 screenshot</b> di chat WhatsApp admin.
              Paket akan diaktifkan setelah admin memeriksa buktinya. Cek statusnya di menu <b>Pesanan</b>.
            </p>
            <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">Mengerti</button>
          </div>
        ) : (
          <div className="p-5 space-y-3">
            {pending && (
              <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-200 text-xs text-yellow-800">
                ⏳ Pengajuanmu sedang <b>menunggu verifikasi admin</b>. Belum kirim bukti? Kirim ulang lewat tombol di bawah.
              </div>
            )}

            <Step n={1} checked={done.ig} onToggle={() => setDone(d => ({ ...d, ig: !d.ig }))}
              title={`Follow Instagram @${INSTAGRAM.username}`}>
              <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer"
                className={`${btn} bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF]`}>
                <Instagram className="w-4 h-4" /> Buka Instagram <ExternalLink className="w-3 h-3" />
              </a>
            </Step>

            <Step n={2} checked={done.tt} onToggle={() => setDone(d => ({ ...d, tt: !d.tt }))}
              title={`Follow TikTok @${TIKTOK.username}`}>
              <a href={TIKTOK.url} target="_blank" rel="noopener noreferrer" className={`${btn} bg-black`}>
                <TikTokIcon className="w-4 h-4" /> Buka TikTok <ExternalLink className="w-3 h-3" />
              </a>
            </Step>

            <Step n={3} checked={done.share} onToggle={() => setDone(d => ({ ...d, share: !d.share }))}
              title={`Bagikan info promo ke ${SHARE_FRIENDS} teman`}>
              <p className="text-xs text-gray-500 mb-2">Kirim ke {SHARE_FRIENDS} teman berbeda (chat pribadi), lalu screenshot chat-nya.</p>
              <div className="flex flex-wrap gap-2">
                <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer"
                  className={`${btn} bg-[#25D366]`}>
                  <Share2 className="w-4 h-4" /> Bagikan via WhatsApp
                </a>
                <button type="button" onClick={copyShare} className={`${btn} bg-gray-700`}>
                  <Copy className="w-4 h-4" /> {copied ? 'Tersalin!' : 'Salin pesan'}
                </button>
              </div>
            </Step>

            <div className="pt-2">
              {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
              {allDone ? (
                <a href={waLink(proofText)} target="_blank" rel="noopener noreferrer" onClick={handleSend}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] text-white font-semibold shadow-md">
                  <MessageCircle className="w-5 h-5" /> Kirim Bukti ke Admin via WhatsApp
                </a>
              ) : (
                <button disabled className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-200 text-gray-500 font-semibold cursor-not-allowed">
                  <MessageCircle className="w-5 h-5" /> Selesaikan 3 langkah dulu
                </button>
              )}
              <p className="text-xs text-center text-gray-400 mt-2">
                Lampirkan 3 screenshot di chat WhatsApp. Paket aktif setelah diverifikasi admin.
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
