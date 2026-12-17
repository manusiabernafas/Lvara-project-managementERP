'use client';

import React, { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { computeProjectAnalytics } from '@/lib/analytics';
import {
  formatRupiahCompact,
  formatTanggalID,
} from '@/lib/format';
import { Project, TaskItem } from '@/lib/types';

interface AnalyticsViewProps {
  projects: Project[];
  tasks: TaskItem[];
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export function AnalyticsView({
  projects,
  tasks,
  onExportExcel,
  onExportPDF,
}: AnalyticsViewProps) {
  const analytics = useMemo(
    () => computeProjectAnalytics(projects, tasks),
    [projects, tasks]
  );

  const maxStatusCount = Math.max(
    1,
    ...analytics.statusBreakdown.map((s) => s.count)
  );
  const maxBudget = Math.max(
    1,
    ...analytics.budgetPerProject.map((b) => Math.max(b.anggaran, b.realisasi))
  );
  const maxVelocity = Math.max(
    1,
    ...analytics.weeklyVelocity.map((w) => w.completed)
  );
  const totalPriorityProjects = Math.max(
    1,
    analytics.priorityBreakdown.reduce((acc, p) => acc + p.count, 0)
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#083344]/15">
        <div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[#083344]">
            Analitik Proyek & Kinerja ERP
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Ringkasan metrik KPI, realisasi anggaran vs rencana, beban tim, dan
            tren penyelesaian mingguan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="px-4 py-2 text-xs font-semibold bg-white hover:bg-[#ECFEFF] text-[#083344] border border-[#083344]/25 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#10B981]" />
            <span>Export Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="px-4 py-2 text-xs font-semibold bg-[#0E7490] hover:bg-[#083344] text-white rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF Ber-Kop (.pdf)</span>
          </button>
        </div>
      </div>

      {/* 1. 6 KPI Cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white border border-[#083344]/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>Proyek Aktif</span>
            <FolderKanban className="w-4 h-4 text-[#0E7490]" />
          </div>
          <div className="mt-2 font-pixel text-2xl font-bold text-[#083344] tabular-nums">
            {analytics.activeProjects}
            <span className="text-sm font-sans font-normal text-[#475569]">
              /{analytics.totalProjects}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#475569]">
            {analytics.completedProjects} proyek selesai
          </p>
        </div>

        <div className="bg-white border border-[#083344]/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>Completion Rate</span>
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="mt-2 font-pixel text-2xl font-bold text-[#083344] tabular-nums">
            {analytics.completionRate}%
          </div>
          <p className="mt-1 text-[11px] text-[#475569]">
            {tasks.filter((t) => t.status === 'Done').length} dari {tasks.length}{' '}
            task selesai
          </p>
        </div>

        <div className="bg-white border border-[#083344]/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>On-Time Delivery</span>
            <TrendingUp className="w-4 h-4 text-[#0E7490]" />
          </div>
          <div className="mt-2 font-pixel text-2xl font-bold text-[#083344] tabular-nums">
            {analytics.onTimeDeliveryRate}%
          </div>
          <p className="mt-1 text-[11px] text-[#475569]">
            Kepatuhan tenggat proyek
          </p>
        </div>

        <div className="bg-white border border-[#083344]/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>Budget Utilization</span>
            <Wallet className="w-4 h-4 text-[#0E7490]" />
          </div>
          <div className="mt-2 font-pixel text-2xl font-bold text-[#083344] tabular-nums">
            {analytics.budgetUtilization}%
          </div>
          <p className="mt-1 text-[11px] text-[#475569] tabular-nums truncate">
            {formatRupiahCompact(analytics.totalRealisasi)} /{' '}
            {formatRupiahCompact(analytics.totalAnggaran)}
          </p>
        </div>

        <div className="bg-white border border-[#083344]/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>Task Overdue</span>
            <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
          </div>
          <div
            className={`mt-2 font-pixel text-2xl font-bold tabular-nums ${
              analytics.overdueTasksCount > 0
                ? 'text-[#EF4444]'
                : 'text-[#10B981]'
            }`}
          >
            {analytics.overdueTasksCount}
          </div>
          <p className="mt-1 text-[11px] text-[#475569]">
            Perlu tindak lanjut segera
          </p>
        </div>

        <div className="bg-white border border-[#083344]/20 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-[#475569]">
            <span>Logged Hours</span>
            <Clock className="w-4 h-4 text-[#0E7490]" />
          </div>
          <div className="mt-2 font-pixel text-2xl font-bold text-[#083344] tabular-nums">
            {analytics.totalLoggedHours} jam
          </div>
          <p className="mt-1 text-[11px] text-[#475569]">
            Akumulasi jam kerja tim
          </p>
        </div>
      </div>

      {/* Row 2: Task Status Bar Chart + Budget Variance SVG Chart */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2. Grafik Progres & Status Proyek */}
        <div className="bg-white border border-[#083344]/20 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-pixel text-lg font-bold text-[#083344]">
                Distribusi Status Tugas Kanban
              </h2>
              <p className="text-xs text-[#475569]">
                Perbandingan jumlah tugas aktif lintas tahapan pengerjaan
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0E7490] tabular-nums">
              Total: {tasks.length} tugas
            </span>
          </div>

          <svg
            viewBox="0 0 460 220"
            className="w-full h-52"
            role="img"
            aria-label="Grafik batang jumlah tugas per status Kanban"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((tick, idx) => {
              const y = 175 - tick * 135;
              return (
                <g key={idx}>
                  <line
                    x1="36"
                    y1={y}
                    x2="445"
                    y2={y}
                    stroke="#083344"
                    strokeOpacity="0.08"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="28"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="#475569"
                  >
                    {Math.round(maxStatusCount * tick)}
                  </text>
                </g>
              );
            })}

            {analytics.statusBreakdown.map((item, idx) => {
              const barW = 58;
              const gap = 36;
              const x = 58 + idx * (barW + gap);
              const barH = Math.max(
                4,
                (item.count / maxStatusCount) * 135
              );
              const y = 175 - barH;
              return (
                <g key={item.status}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="6"
                    fill={item.color}
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 7}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#083344"
                  >
                    {item.count}
                  </text>
                  <text
                    x={x + barW / 2}
                    y="196"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#083344"
                  >
                    {item.status}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 3. Grafik Realisasi Budget vs Rencana */}
        <div className="bg-white border border-[#083344]/20 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-pixel text-lg font-bold text-[#083344]">
                Realisasi Budget vs Rencana
              </h2>
              <p className="text-xs text-[#475569]">
                Perbandingan anggaran awal dan biaya aktual per proyek
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-[#083344]">
                <span className="w-3 h-3 rounded-sm bg-[#67E8F9] border border-[#083344]/40 inline-block" />
                Anggaran
              </span>
              <span className="flex items-center gap-1.5 text-[#083344]">
                <span className="w-3 h-3 rounded-sm bg-[#0E7490] inline-block" />
                Realisasi
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 500 220"
            className="w-full h-52"
            role="img"
            aria-label="Grafik perbandingan anggaran dan realisasi per proyek"
          >
            {[0, 0.5, 1].map((tick, idx) => {
              const y = 172 - tick * 135;
              return (
                <g key={idx}>
                  <line
                    x1="54"
                    y1={y}
                    x2="490"
                    y2={y}
                    stroke="#083344"
                    strokeOpacity="0.08"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="48"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#475569"
                  >
                    {Math.round((maxBudget * tick) / 1_000_000)}jt
                  </text>
                </g>
              );
            })}

            {analytics.budgetPerProject.slice(0, 6).map((b, idx) => {
              const groupW = 68;
              const startX = 64 + idx * groupW;
              const hAng = Math.max(4, (b.anggaran / maxBudget) * 135);
              const hReal = Math.max(4, (b.realisasi / maxBudget) * 135);
              return (
                <g key={b.code}>
                  <rect
                    x={startX}
                    y={172 - hAng}
                    width="20"
                    height={hAng}
                    rx="4"
                    fill="#67E8F9"
                    stroke="#083344"
                    strokeOpacity="0.25"
                  />
                  <rect
                    x={startX + 23}
                    y={172 - hReal}
                    width="20"
                    height={hReal}
                    rx="4"
                    fill={b.realisasi > b.anggaran ? '#EF4444' : '#0E7490'}
                  />
                  <text
                    x={startX + 21}
                    y="190"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#083344"
                  >
                    {b.code.replace('LVR-2026-', 'P')}
                  </text>
                  <text
                    x={startX + 21}
                    y="204"
                    textAnchor="middle"
                    fontSize="9"
                    fill={b.variancePct >= 0 ? '#10B981' : '#EF4444'}
                  >
                    {b.variancePct >= 0 ? `+${b.variancePct}%` : `${b.variancePct}%`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Row 3: Team Workload + Velocity Trend */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 4. Distribusi Beban Kerja Tim */}
        <div className="bg-white border border-[#083344]/20 rounded-2xl p-5">
          <h2 className="font-pixel text-lg font-bold text-[#083344]">
            Distribusi Beban Kerja Tim
          </h2>
          <p className="text-xs text-[#475569] mb-4">
            Jumlah tugas aktif, tugas selesai, dan total jam kerja tiap anggota
            tim
          </p>

          <div className="space-y-4">
            {analytics.teamWorkload.map((member) => {
              const donePct =
                member.totalTasks > 0
                  ? Math.round((member.doneTasks / member.totalTasks) * 100)
                  : 0;
              const activePct = 100 - donePct;
              return (
                <div key={member.pic}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#083344]">
                      {member.pic}
                    </span>
                    <span className="text-[#475569] tabular-nums">
                      {member.activeTasks} aktif · {member.doneTasks} selesai ·{' '}
                      <strong className="text-[#0E7490]">
                        {member.loggedHours} jam
                      </strong>
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 w-full bg-[#F5FBFD] border border-[#083344]/15 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-[#10B981]"
                      style={{ width: `${donePct}%` }}
                      title={`Selesai: ${member.doneTasks}`}
                    />
                    <div
                      className="h-full bg-[#0E7490]"
                      style={{ width: `${activePct}%` }}
                      title={`Aktif: ${member.activeTasks}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6. Tren Velocity / Task Selesai Mingguan */}
        <div className="bg-white border border-[#083344]/20 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-pixel text-lg font-bold text-[#083344]">
                Tren Velocity Mingguan (6 Minggu)
              </h2>
              <p className="text-xs text-[#475569]">
                Produktivitas penyelesaian tugas tim per minggu
              </p>
            </div>
          </div>

          <svg
            viewBox="0 0 480 210"
            className="w-full h-48"
            role="img"
            aria-label="Grafik tren velocity penyelesaian task dalam 6 minggu terakhir"
          >
            {[0, 0.5, 1].map((tick, idx) => {
              const y = 165 - tick * 125;
              return (
                <g key={idx}>
                  <line
                    x1="36"
                    y1={y}
                    x2="460"
                    y2={y}
                    stroke="#083344"
                    strokeOpacity="0.08"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="28"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="#475569"
                  >
                    {Math.round(maxVelocity * tick)}
                  </text>
                </g>
              );
            })}

            {(() => {
              const pts = analytics.weeklyVelocity.map((w, i) => {
                const x = 60 + i * 74;
                const y = 165 - (w.completed / maxVelocity) * 125;
                return { ...w, x, y };
              });
              const linePath = pts
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
                .join(' ');
              const areaPath = `${linePath} L ${pts[pts.length - 1].x} 165 L ${
                pts[0].x
              } 165 Z`;

              return (
                <>
                  <path d={areaPath} fill="#67E8F9" fillOpacity="0.35" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#0E7490"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {pts.map((p) => (
                    <g key={p.week}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="5"
                        fill="#FFFFFF"
                        stroke="#083344"
                        strokeWidth="2.5"
                      />
                      <text
                        x={p.x}
                        y={p.y - 10}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#083344"
                      >
                        {p.completed}
                      </text>
                      <text
                        x={p.x}
                        y="188"
                        textAnchor="middle"
                        fontSize="10"
                        fill="#475569"
                      >
                        {p.week.replace('Minggu ', 'M')}
                      </text>
                    </g>
                  ))}
                </>
              );
            })()}
          </svg>
        </div>
      </div>

      {/* Row 4: 5. Analisis Prioritas & Risiko Proyek (Deadline 7 Hari ke Depan) */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-[#083344]/20 rounded-2xl p-5">
          <h2 className="font-pixel text-lg font-bold text-[#083344]">
            Breakdown Prioritas Proyek
          </h2>
          <p className="text-xs text-[#475569] mb-4">
            Sebaran tingkat kekritisan portofolio proyek
          </p>

          <div className="space-y-3">
            {analytics.priorityBreakdown.map((item) => {
              const pct = Math.round(
                (item.count / totalPriorityProjects) * 100
              );
              return (
                <div key={item.priority}>
                  <div className="flex justify-between text-xs font-semibold text-[#083344] tabular-nums">
                    <span>Prioritas {item.priority}</span>
                    <span>
                      {item.count} proyek ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 bg-[#F5FBFD] border border-[#083344]/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#083344]/20 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-pixel text-lg font-bold text-[#083344]">
                Risiko & Deadline Terdekat (≤ 7 Hari)
              </h2>
              <p className="text-xs text-[#475569]">
                Daftar proyek dan tugas yang mendekati batas waktu atau overdue
              </p>
            </div>
          </div>

          {analytics.upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-[#475569] py-6 text-center">
              Seluruh proyek & tugas aman dari tenggat 7 hari ke depan.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#083344]/15 text-[#475569]">
                    <th className="py-2 pr-3">Item</th>
                    <th className="py-2 pr-3">PIC</th>
                    <th className="py-2 pr-3">Prioritas</th>
                    <th className="py-2 pr-3">Tenggat</th>
                    <th className="py-2 text-right">Status Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#083344]/10 tabular-nums">
                  {analytics.upcomingDeadlines.map((d) => (
                    <tr key={`${d.kind}-${d.id}`}>
                      <td className="py-2.5 pr-3">
                        <span className="font-semibold text-[#0E7490]">
                          [{d.kind}]
                        </span>{' '}
                        <span className="font-medium text-[#083344]">
                          {d.title}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-[#475569] whitespace-nowrap">
                        {d.pic}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-[#083344]">
                        {d.priority}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap text-[#083344]">
                        {formatTanggalID(d.deadline)}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap font-bold">
                        {d.daysLeft < 0 ? (
                          <span className="text-[#EF4444]">
                            Terlambat {Math.abs(d.daysLeft)} hari
                          </span>
                        ) : d.daysLeft === 0 ? (
                          <span className="text-[#EF4444]">Hari ini</span>
                        ) : (
                          <span className="text-amber-700">
                            {d.daysLeft} hari lagi
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
