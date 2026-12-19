'use client';

import React, { useState } from 'react';
import { KeyRound, Loader2, ShieldCheck, UserCheck, X } from 'lucide-react';
import { AuditLogEntry, UserAccount } from '@/lib/types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
  onLoginSuccess: (
    user: UserAccount,
    token: string,
    auditEntry: AuditLogEntry | null
  ) => void;
}

export function LoginModal({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
}: LoginModalProps) {
  const [email, setEmail] = useState(currentUser.email);
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), pin: pin.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.error ||
            'Email atau PIN 4-digit tidak cocok. Coba akun demo di atas.'
        );
        return;
      }
      setPin('');
      onLoginSuccess(data.user, data.token, data.auditEntry || null);
      onClose();
    } catch {
      setError('Gagal terhubung ke server autentikasi SQLite.');
    } finally {
      setSubmitting(false);
    }
  };

  const loginDemo = async (role: 'admin' | 'super_admin') => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/switch-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.error ||
            'Login cepat dinonaktifkan. Masukkan email & PIN di bawah.'
        );
        return;
      }
      setPin('');
      onLoginSuccess(data.user, data.token, data.auditEntry || null);
      onClose();
    } catch {
      setError('Gagal terhubung ke server SQLite.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#083344]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md bg-white border-2 border-[#083344] rounded-2xl p-6 pixel-shadow">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="login-modal-title"
              className="font-pixel text-xl font-bold text-[#083344]"
            >
              Masuk Akun ERP
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Aktif saat ini: <strong>{currentUser.name}</strong> (
              {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#475569] hover:bg-[#ECFEFF] hover:text-[#083344] cursor-pointer"
            aria-label="Tutup modal login"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1-Click Demo Credentials */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => loginDemo('admin')}
            className="p-3 text-left bg-[#ECFEFF] hover:bg-[#67E8F9]/35 border border-[#0E7490]/40 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0E7490]">
              <UserCheck className="w-4 h-4" />
              <span>Demo Admin Proyek</span>
            </div>
            <p className="mt-1 text-[11px] text-[#475569] truncate">
              admin@lvaraerpprojectm.id
            </p>
            <p className="text-[11px] font-semibold text-[#083344] tabular-nums">
              PIN: 1111
            </p>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => loginDemo('super_admin')}
            className="p-3 text-left bg-[#083344] hover:bg-[#0E7490] text-white border border-[#083344] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#67E8F9]">
              <ShieldCheck className="w-4 h-4" />
              <span>Demo Super Admin</span>
            </div>
            <p className="mt-1 text-[11px] text-white/80 truncate">
              superadmin@lvaraerpprojectm.id
            </p>
            <p className="text-[11px] font-semibold text-white tabular-nums">
              PIN: 9999
            </p>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#083344] mb-1">
              Email Akun
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@lvaraerpprojectm.id"
              className="w-full px-3 py-2 text-sm border border-[#083344]/25 rounded-lg text-[#083344] focus:outline-none focus:border-[#0E7490]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#083344] mb-1">
              PIN Akses (4–6 Digit)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#475569] absolute left-3 top-2.5" />
              <input
                type="password"
                required
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN"
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#083344]/25 rounded-lg text-[#083344] tabular-nums focus:outline-none focus:border-[#0E7490]"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#EF4444] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#475569] hover:text-[#083344] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Masuk Sekarang</span>
            </button>
          </div>
        </form>

        <div className="mt-4 pt-3 border-t border-[#083344]/10 text-[11px] text-[#475569] space-y-1">
          <p>
            <strong>Autentikasi SQLite:</strong> PIN diverifikasi di server
            dengan hash <em>scrypt</em>.
          </p>
          <p>
            <strong>Admin:</strong> Create/Read/Update proyek & tugas, lihat
            analitik, export PDF/Excel. <strong>Super Admin:</strong> Full CRUD,
            Kop & Logo, budget, kelola user, Audit Log, & Reset Demo.
          </p>
        </div>
      </div>
    </div>
  );
}
