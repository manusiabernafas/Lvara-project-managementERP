'use client';

import React, { useState } from 'react';
import {
  Download,
  Lock,
  LogIn,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '@/hooks/use-pwa';
import { ActiveTab, UserAccount } from '@/lib/types';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  currentUser: UserAccount;
  onOpenLogin: () => void;
  onQuickSwitchRole: (role: 'admin' | 'super_admin') => void;
}

export function Navbar({
  activeTab,
  onSelectTab,
  currentUser,
  onOpenLogin,
  onQuickSwitchRole,
}: NavbarProps) {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showInstallModal, setShowInstallModal] = useState(false);

  const navItems: { id: ActiveTab; label: string; superOnly?: boolean }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'proyek', label: 'Proyek' },
    { id: 'kanban', label: 'Kanban' },
    { id: 'analitik', label: 'Analitik' },
    { id: 'kop', label: 'Kop & Logo' },
    { id: 'admin', label: 'Admin & Log', superOnly: true },
  ];

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) setShowInstallModal(true);
    } else {
      setShowInstallModal(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#F5FBFD]/95 backdrop-blur-sm border-b border-[#083344]/15">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => onSelectTab('beranda')}
            className="font-pixel text-base sm:text-2xl font-bold tracking-tight text-[#083344] hover:text-[#0E7490] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            LvaraERPProjectM
          </button>

          {/* Navigation Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-1"
          >
            {navItems
              .filter((item) => !item.superOnly || currentUser.role === 'super_admin')
              .map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0E7490] text-white'
                        : 'text-[#475569] hover:text-[#083344] hover:bg-[#ECFEFF]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
          </nav>

          {/* Right Action Zone */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Offline / Online indicator */}
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 ${
                isOnline
                  ? 'bg-[#ECFEFF] border-[#0E7490]/30 text-[#083344]'
                  : 'bg-amber-50 border-amber-400 text-amber-800'
              }`}
              title={
                isOnline
                  ? 'Terhubung & siap sinkronisasi lokal'
                  : 'Mode Offline aktif — data tetap tersimpan di perangkat'
              }
            >
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-[#10B981]" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              )}
              <span>{isOnline ? 'ONLINE' : 'OFFLINE READY'}</span>
            </div>

            {/* Quick Role Switcher + Login */}
            <div className="flex items-center border border-[#083344]/20 rounded-lg bg-white overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() =>
                  onQuickSwitchRole(
                    currentUser.role === 'super_admin' ? 'admin' : 'super_admin'
                  )
                }
                title="Klik untuk beralih cepat antara Admin & Super Admin"
                className={`px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentUser.role === 'super_admin'
                    ? 'bg-[#083344] text-[#67E8F9]'
                    : 'bg-[#ECFEFF] text-[#0E7490]'
                }`}
              >
                {currentUser.role === 'super_admin' ? (
                  <ShieldCheck className="w-3.5 h-3.5" />
                ) : (
                  <UserCheck className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">
                  {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                </span>
                <span className="sm:hidden">
                  {currentUser.role === 'super_admin' ? 'SUPER' : 'ADMIN'}
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenLogin}
                aria-label="Login"
                className="px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-[#083344] hover:bg-[#F5FBFD] border-l border-[#083344]/15 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0E7490]" />
                <span className="hidden md:inline">Login</span>
              </button>
            </div>

            {/* PWA Install Button */}
            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg transition-colors flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Install Aplikasi (PWA)</span>
                <span className="sm:hidden">Install</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile/Tablet Tab Bar */}
        <div className="lg:hidden border-t border-[#083344]/10 bg-white/80 overflow-x-auto">
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center gap-1.5">
            {navItems
              .filter((item) => !item.superOnly || currentUser.role === 'super_admin')
              .map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0E7490] text-white'
                        : 'text-[#475569] hover:bg-[#ECFEFF] hover:text-[#083344]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            <span className="ml-auto text-[11px] font-semibold text-[#475569] whitespace-nowrap pl-2 sm:hidden">
              {isOnline ? 'ONLINE' : 'OFFLINE READY'}
            </span>
          </div>
        </div>
      </header>

      {/* PWA Install Guidance Modal (for iOS Safari / desktop fallback) */}
      {showInstallModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#083344]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-modal-title"
        >
          <div className="w-full max-w-md bg-white border-2 border-[#083344] rounded-2xl p-6 pixel-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#ECFEFF] border border-[#0E7490] flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-[#0E7490]" />
                </div>
                <div>
                  <h3
                    id="pwa-modal-title"
                    className="font-pixel text-lg font-bold text-[#083344]"
                  >
                    Pasang LvaraERPProjectM (PWA)
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Akses cepat layar penuh & simpanan offline-first
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="p-1.5 rounded-lg text-[#475569] hover:bg-[#ECFEFF] hover:text-[#083344] cursor-pointer"
                aria-label="Tutup panduan pasang aplikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[#083344] bg-[#F5FBFD] border border-[#0E7490]/20 rounded-xl p-4">
              {isIOS ? (
                <>
                  <p className="font-semibold">Panduan iPhone / iPad (Safari):</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#475569]">
                    <li>
                      Ketuk tombol <strong>Bagikan (Share)</strong> pada bilah
                      bawah Safari.
                    </li>
                    <li>
                      Gulir ke bawah lalu pilih{' '}
                      <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                    </li>
                    <li>
                      Ketuk <strong>Tambah</strong> untuk membuka aplikasi dalam
                      mode standalone.
                    </li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-semibold">
                    Panduan Desktop & Android (Chrome / Edge):
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#475569]">
                    <li>
                      Klik ikon <strong>Install App</strong> di ujung kanan bilah
                      alamat browser atau buka menu <strong>⋮</strong>.
                    </li>
                    <li>
                      Pilih <strong>Install LvaraERPProjectM</strong> /{' '}
                      <strong>Tambahkan ke Layar Utama</strong>.
                    </li>
                    <li>
                      Semua data proyek, tugas Kanban, dan Kop Laporan otomatis
                      tersedia secara offline melalui penyimpanan perangkat.
                    </li>
                  </ol>
                </>
              )}
              <div className="pt-2 border-t border-[#083344]/10 flex items-center gap-2 text-xs text-[#0E7490] font-medium">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Manifest & Service Worker PWA aktif pada rute utama.</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-2 text-sm font-semibold bg-[#0E7490] text-white rounded-lg hover:bg-[#083344] transition-colors cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
