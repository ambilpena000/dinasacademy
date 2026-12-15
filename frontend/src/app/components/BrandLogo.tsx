import { useState } from 'react';
import { Target } from 'lucide-react';

/**
 * Logo Dinas Academy.
 * Untuk mengganti logo: simpan gambar sebagai  frontend/public/logo.png
 * Jika file belum ada / gagal dimuat, otomatis kembali ke ikon bawaan.
 */
export const LOGO_SRC = '/logo.png';

export function BrandLogo({ className = 'w-10 h-10', rounded = 'rounded-xl' }: { className?: string; rounded?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`${className} ${rounded} bg-gradient-to-br from-[#2563EB] to-[#3B82F6] flex items-center justify-center shrink-0`}>
        <Target className="w-3/5 h-3/5 text-white" />
      </div>
    );
  }

  return (
    <img
      src={LOGO_SRC}
      alt="Dinas Academy"
      className={`${className} ${rounded} object-contain bg-white shrink-0`}
      onError={() => setFailed(true)}
    />
  );
}
