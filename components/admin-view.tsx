'use client';

import React, { useMemo, useState } from 'react';
import {
  Database,
  History,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { formatTimestampID, uid } from '@/lib/format';
import {
  AuditLogEntry,
  DatabaseInfo,
  UserAccount,
  UserRole,
} from '@/lib/types';

interface AdminViewProps {
  users: UserAccount[];
  currentUser: UserAccount;
  auditLogs: AuditLogEntry[];
  dbInfo: DatabaseInfo;
  onCreateUser: (user: UserAccount & { pin: string }) => void;
  onUpdateUser: (user: UserAccount & { pin?: string }) => void;
  onDeleteUser: (userId: string) => void;
  onResetDemoData: () => void;
}

export function AdminView({
  users,
  currentUser,
  auditLogs,
  dbInfo,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onResetDemoData,
}: AdminViewProps) {
  const [logFilter, setLogFilter] = useState('Semua');
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [userForm, setUserForm] = useState<{
    name: string;
    email: string;
    role: UserRole;
    pin: string;
    jabatan: string;
  }>({
    name: '',
    email: '',
    role: 'admin',
    pin: '',
    jabatan: 'Admin Proyek',
  });

  const filteredLogs = useMemo(() => {
    if (logFilter === 'Semua') return auditLogs;
    return auditLogs.filter((l) => l.action === logFilter);
  }, [auditLogs, logFilter]);

  const openCreateUser = () => {
    setEditingUser(null);
    setUserForm({
      name: '',
      email: '',
      role: 'admin',
      pin: '1234',
      jabatan: 'Admin Proyek',
    });
    setIsUserModalOpen(true);
  };

  const openEditUser = (u: UserAccount) => {
    setEditingUser(u);
    setUserForm({
      name: u.name,
      email: u.email,
      role: u.role,
      pin: '',
      jabatan: u.jabatan,
    });
    setIsUserModalOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.email.trim()) return;
    if (editingUser) {
      onUpdateUser({
        ...editingUser,
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        role: userForm.role,
        jabatan: userForm.jabatan.trim(),
        pin: userForm.pin.trim() || undefined,
      });
    } else {
      if (userForm.pin.trim().length < 4) return;
      onCreateUser({
        id: uid('usr'),
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        role: userForm.role,
        jabatan: userForm.jabatan.trim(),
        pin: userForm.pin.trim(),
      });
    }
    setIsUserModalOpen(false);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#083344]/15">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#083344]">
            Manajemen User & Audit Log
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Panel khusus Super Admin untuk mengelola akun Admin/Super Admin,
            memantau riwayat perubahan, dan mengatur ulang database SQLite.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3.5 py-2 text-xs font-semibold bg-white hover:bg-red-50 text-[#EF4444] border border-[#EF4444]/40 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data Demo</span>
          </button>
          <button
            type="button"
            onClick={openCreateUser}
            className="px-4 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Akun</span>
          </button>
        </div>
      </div>

      {/* SQLite Database Summary */}
      <div className="mt-6 bg-white border border-[#083344]/20 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#ECFEFF] border border-[#0E7490]/30 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5 text-[#0E7490]" />
          </div>
          <div>
            <h2 className="font-pixel text-base font-bold text-[#083344]">
              Database {dbInfo.engine} ({dbInfo.dbFile})
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Penyimpanan permanen terparameterisasi dengan sinkronisasi cache
              offline-first ke perangkat.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
          <div>
            <span className="text-[#475569]">Proyek: </span>
            <strong className="text-[#083344]">{dbInfo.projectsCount}</strong>
          </div>
          <div>
            <span className="text-[#475569]">Tugas: </span>
            <strong className="text-[#083344]">{dbInfo.tasksCount}</strong>
          </div>
          <div>
            <span className="text-[#475569]">Akun: </span>
            <strong className="text-[#083344]">{dbInfo.usersCount}</strong>
          </div>
          <div>
            <span className="text-[#475569]">Audit Log: </span>
            <strong className="text-[#083344]">{dbInfo.auditCount}</strong>
          </div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="mt-6 bg-white border border-[#083344]/20 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#ECFEFF] border-b border-[#083344]/15 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0E7490]" />
            <h2 className="font-pixel text-base font-bold text-[#083344]">
              Daftar Akun Pengguna ({users.length})
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#083344]/15 text-[#475569] text-xs">
                <th className="py-3 px-4">Nama & Jabatan</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status PIN</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#083344]/10">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F5FBFD]">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#083344]">{u.name}</div>
                    <div className="text-xs text-[#475569]">{u.jabatan}</div>
                  </td>
                  <td className="py-3 px-4 text-[#083344]">{u.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        u.role === 'super_admin'
                          ? 'text-[#083344]'
                          : 'text-[#0E7490]'
                      }`}
                    >
                      {u.role === 'super_admin' ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <UserCheck className="w-3.5 h-3.5" />
                      )}
                      {u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#475569]">
                    Terenkripsi (scrypt)
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditUser(u)}
                      className="text-xs font-semibold text-[#0E7490] hover:text-[#083344] mr-3 cursor-pointer"
                    >
                      Edit
                    </button>
                    {u.id !== currentUser.id && (
                      <button
                        type="button"
                        onClick={() => onDeleteUser(u.id)}
                        className="text-xs font-semibold text-[#EF4444] hover:underline cursor-pointer"
                        aria-label={`Hapus akun ${u.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log Viewer */}
      <div className="mt-6 bg-white border border-[#083344]/20 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#ECFEFF] border-b border-[#083344]/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#0E7490]" />
            <h2 className="font-pixel text-base font-bold text-[#083344]">
              Audit Log Aktivitas ({filteredLogs.length})
            </h2>
          </div>

          <select
            value={logFilter}
            onChange={(e) => setLogFilter(e.target.value)}
            aria-label="Filter aksi audit log"
            className="px-3 py-1.5 text-xs bg-white border border-[#083344]/20 rounded-lg text-[#083344]"
          >
            <option value="Semua">Semua Aksi</option>
            <option value="CREATE">CREATE</option>
            <option value="UPDATE">UPDATE</option>
            <option value="DELETE">DELETE</option>
            <option value="EXPORT">EXPORT</option>
            <option value="LOGIN">LOGIN</option>
            <option value="RESET">RESET</option>
          </select>
        </div>

        <div className="overflow-x-auto max-h-[420px]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#083344]/15 text-[#475569] bg-white sticky top-0">
                <th className="py-2.5 px-4">Waktu</th>
                <th className="py-2.5 px-4">Pengguna</th>
                <th className="py-2.5 px-4">Aksi</th>
                <th className="py-2.5 px-4">Entitas</th>
                <th className="py-2.5 px-4">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#083344]/10 tabular-nums">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F5FBFD]">
                  <td className="py-2.5 px-4 whitespace-nowrap text-[#475569]">
                    {formatTimestampID(log.timestamp)}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span className="font-semibold text-[#083344]">
                      {log.userName}
                    </span>{' '}
                    <span className="text-[#475569]">
                      ({log.userRole === 'super_admin' ? 'SUPER' : 'ADMIN'})
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-bold text-[#0E7490] whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap text-[#083344]">
                    {log.entity}
                  </td>
                  <td className="py-2.5 px-4 text-[#083344]">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Modal */}
      {isUserModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#083344]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border-2 border-[#083344] rounded-2xl p-6 pixel-shadow">
            <div className="flex items-center justify-between pb-3 border-b border-[#083344]/15">
              <h2 className="font-pixel text-lg font-bold text-[#083344]">
                {editingUser ? 'Edit Akun Pengguna' : 'Tambah Akun Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsUserModalOpen(false)}
                className="p-1.5 rounded-lg text-[#475569] hover:bg-[#ECFEFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveUser}
              className="mt-4 space-y-3 text-xs sm:text-sm"
            >
              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={userForm.name}
                  onChange={(e) =>
                    setUserForm({ ...userForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) =>
                    setUserForm({ ...userForm, email: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#083344] mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  required
                  value={userForm.jabatan}
                  onChange={(e) =>
                    setUserForm({ ...userForm, jabatan: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    Role
                  </label>
                  <select
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm({
                        ...userForm,
                        role: e.target.value as UserRole,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg bg-white"
                  >
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#083344] mb-1">
                    {editingUser ? 'PIN Baru (Opsional)' : 'PIN Akses (4–6 Digit)'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    minLength={4}
                    maxLength={6}
                    value={userForm.pin}
                    placeholder={editingUser ? 'Kosongkan jika tetap' : '1234'}
                    onChange={(e) =>
                      setUserForm({ ...userForm, pin: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#083344]/25 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#475569] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg cursor-pointer"
                >
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Reset Demo Data Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#083344]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white border-2 border-[#083344] rounded-2xl p-6 pixel-shadow">
            <h3 className="font-pixel text-lg font-bold text-[#083344]">
              Reset Seluruh Data Demo?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#475569]">
              Tindakan ini akan mengembalikan tabel SQLite (proyek, tugas
              Kanban, Kop Laporan, dan daftar user) ke data awal bawaan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 text-xs font-semibold text-[#475569] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#EF4444] hover:bg-red-700 text-white rounded-lg cursor-pointer"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
