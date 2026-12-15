import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  User, Phone, School, Target, GraduationCap, Trophy, Heart,
  AlertCircle, ArrowRight, LogOut, CheckCircle2,
} from 'lucide-react';
import { Card, CardContent } from '../components/Card';
import { BrandLogo } from '../components/BrandLogo';
import { UniversityPicker, MajorPicker } from '../components/PtnPicker';
import { useAuth } from '../context/AuthContext';
import { profileProblems, normalizePhone } from '../lib/profile';

const inputCls =
  'w-full px-4 py-2.5 text-sm rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#2563EB] focus:border-transparent outline-none';

/**
 * Wajib diisi peserta setelah daftar/login sebelum bisa memilih paket.
 * Tidak bisa dilewati — hanya bisa disimpan atau keluar (logout).
 */
export default function CompleteProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    school: user?.school || '',
    targetType: (user?.targetType || '') as '' | 'PTN' | 'Sekdin',
    targetUniversity: user?.targetUniversity || '',
    targetMajor: user?.targetMajor || '',
    goals: user?.goals || '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.profileCompleted && !saving) return <Navigate to="/dashboard" replace />;

  const problems = profileProblems(form);
  const phoneInvalid = form.phone.trim() !== '' && !normalizePhone(form.phone);
  const showErr = (empty: boolean) => submitted && empty;

  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError('');
    if (problems.length) return;

    setSaving(true);
    try {
      const updated = await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        school: form.school.trim(),
        targetType: form.targetType as 'PTN' | 'Sekdin',
        targetUniversity: form.targetUniversity.trim(),
        targetMajor: form.targetType === 'PTN' ? form.targetMajor.trim() : '',
        goals: form.goals.trim(),
      });
      if (!updated?.profileCompleted) {
        setServerError('Data belum lengkap menurut server. Periksa kembali isian kamu.');
        setSaving(false);
        return;
      }
      // Langkah berikutnya: pilih paket try out
      navigate('/paket', { replace: true });
    } catch (err: any) {
      setServerError(err?.message || 'Gagal menyimpan profil. Coba lagi.');
      setSaving(false);
    }
  };

  const errCls = (bad: boolean) => (bad ? 'border-red-400 ring-1 ring-red-200' : '');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 px-4 py-6">
      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <BrandLogo className="w-9 h-9" />
            <span className="font-bold bg-gradient-to-r from-[#2563EB] to-[#3B82F6] bg-clip-text text-transparent">
              DINAS ACADEMY
            </span>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>

        {/* Langkah */}
        <div className="flex items-center gap-2 mb-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2563EB] text-white">
            <span className="w-5 h-5 rounded-full bg-white text-[#2563EB] flex items-center justify-center">1</span>
            Lengkapi Profil
          </span>
          <span className="h-px w-6 bg-gray-300" />
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-500">
            <span className="w-5 h-5 rounded-full bg-gray-300 text-white flex items-center justify-center">2</span>
            Pilih Paket Try Out
          </span>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="pt-6 pb-6">
              <h1 className="text-2xl font-bold text-gray-900">Halo, {user.name.split(' ')[0]}! 👋</h1>
              <p className="text-sm text-gray-600 mt-1 mb-5">
                Sebelum memilih paket try out, lengkapi profilmu dulu. Data ini dipakai untuk
                ranking, analisis peluang kampus tujuan, dan menghubungimu bila ada kendala.
              </p>

              {serverError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{serverError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid md:grid-cols-2 gap-4">
                  <Field icon={User} label="Nama Lengkap" required error={showErr(form.name.trim().length < 2) ? 'Minimal 2 karakter' : ''}>
                    <input className={`${inputCls} ${errCls(showErr(form.name.trim().length < 2))}`}
                      value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nama sesuai identitas" />
                  </Field>

                  <Field icon={Phone} label="Nomor HP / WhatsApp" required
                    error={showErr(!form.phone.trim()) ? 'Wajib diisi' : phoneInvalid ? 'Format: 08xxxxxxxxxx (10–15 digit)' : ''}>
                    <input type="tel" inputMode="tel" className={`${inputCls} ${errCls(showErr(!form.phone.trim()) || phoneInvalid)}`}
                      value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="Contoh: 081234567890" />
                  </Field>
                </div>

                <Field icon={School} label="Asal Sekolah" required error={showErr(!form.school.trim()) ? 'Wajib diisi' : ''}>
                  <input className={`${inputCls} ${errCls(showErr(!form.school.trim()))}`}
                    value={form.school} onChange={e => set('school', e.target.value)} placeholder="Contoh: SMAN 1 Bandung" />
                </Field>

                <Field icon={Target} label="Jalur Tujuan" required error={showErr(!form.targetType) ? 'Pilih salah satu' : ''}>
                  <div className="grid grid-cols-2 gap-3">
                    {([
                      { v: 'PTN', icon: GraduationCap, title: 'PTN', sub: 'SNBP, SNBT, Mandiri' },
                      { v: 'Sekdin', icon: Trophy, title: 'Sekolah Kedinasan', sub: 'STAN, STIS, IPDN, dll' },
                    ] as const).map(o => {
                      const active = form.targetType === o.v;
                      const Icon = o.icon;
                      return (
                        <button key={o.v} type="button"
                          onClick={() => setForm(f => ({ ...f, targetType: o.v, targetUniversity: f.targetType === o.v ? f.targetUniversity : '', targetMajor: '' }))}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${active ? 'border-[#2563EB] bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                          <Icon className={`w-6 h-6 mx-auto mb-1 ${active ? 'text-[#2563EB]' : 'text-gray-500'}`} />
                          <p className="font-semibold text-sm text-gray-900">{o.title}</p>
                          <p className="text-xs text-gray-500">{o.sub}</p>
                        </button>
                      );
                    })}
                  </div>
                </Field>

                {form.targetType === 'PTN' && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <Field icon={GraduationCap} label="Universitas Tujuan" required error={showErr(!form.targetUniversity.trim()) ? 'Wajib dipilih' : ''}>
                      <UniversityPicker value={form.targetUniversity} zClass="z-30"
                        onChange={name => setForm(f => ({ ...f, targetUniversity: name, targetMajor: name === f.targetUniversity ? f.targetMajor : '' }))} />
                    </Field>
                    <Field icon={Target} label="Program Studi Tujuan" required error={showErr(!form.targetMajor.trim()) ? 'Wajib dipilih' : ''}>
                      <MajorPicker universityName={form.targetUniversity} value={form.targetMajor}
                        onChange={label => set('targetMajor', label)} />
                    </Field>
                  </div>
                )}

                {form.targetType === 'Sekdin' && (
                  <Field icon={GraduationCap} label="Sekolah Kedinasan Tujuan" required error={showErr(!form.targetUniversity.trim()) ? 'Wajib diisi' : ''}>
                    <input className={`${inputCls} ${errCls(showErr(!form.targetUniversity.trim()))}`}
                      value={form.targetUniversity} onChange={e => set('targetUniversity', e.target.value)}
                      placeholder="Contoh: PKN STAN / Polstat STIS / IPDN" />
                  </Field>
                )}

                <Field icon={Heart} label="Harapan & Motivasi" hint="(opsional)">
                  <textarea rows={3} className={`${inputCls} resize-none`}
                    value={form.goals} onChange={e => set('goals', e.target.value)}
                    placeholder="Ceritakan motivasimu mengikuti try out ini..." />
                </Field>

                {submitted && problems.length > 0 && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-800">
                    <p className="font-semibold mb-1">Masih ada yang perlu dilengkapi:</p>
                    <ul className="list-disc ml-5">{problems.map(p => <li key={p}>{p}</li>)}</ul>
                  </div>
                )}

                <button type="submit" disabled={saving}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white font-semibold shadow-md hover:shadow-lg disabled:opacity-60 transition-all">
                  {saving ? 'Menyimpan...' : (<><CheckCircle2 className="w-5 h-5" /> Simpan & Lanjut Pilih Paket <ArrowRight className="w-4 h-4" /></>)}
                </button>
                <p className="text-xs text-center text-gray-400">Data bisa diubah kapan saja di menu Profile.</p>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, required, hint, error, children }: {
  icon: React.ElementType; label: string; required?: boolean; hint?: string; error?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-1.5">
        <Icon className="w-4 h-4" /> {label}
        {required && <span className="text-red-500">*</span>}
        {hint && <span className="text-xs font-normal text-gray-400">{hint}</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
    </div>
  );
}
