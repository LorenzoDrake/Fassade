import React from 'react';
import {
  FileSpreadsheet,
  BarChart3,
  Layers,
  Home,
  Ruler,
  Maximize2,
  Building,
  CheckCircle2,
} from 'lucide-react';
import {
  WallCalculatedData,
  RoofCalculatedData,
  HaubeCalculatedData,
  SockelCalculatedData,
  FassadeCalculatedData,
  ActiveTab,
} from '../types';

interface GrandSummaryProps {
  walls: WallCalculatedData[];
  roofs: RoofCalculatedData[];
  haubes: HaubeCalculatedData[];
  sockels: SockelCalculatedData[];
  fassades: FassadeCalculatedData[];
  setActiveTab: (tab: ActiveTab) => void;
  onExportExcel: () => void;
  isExporting: boolean;
}

export const GrandSummary: React.FC<GrandSummaryProps> = ({
  walls,
  roofs,
  haubes,
  sockels,
  fassades,
  setActiveTab,
  onExportExcel,
  isExporting,
}) => {
  // Walls
  const wallMeters = walls.reduce((sum, w) => sum + w.summary.sumLength, 0);
  const wallSheets = walls.reduce((sum, w) => sum + w.summary.sumSheets, 0);
  const wallScrews20 = walls.reduce((sum, w) => sum + w.summary.sumScrews20, 0);
  const wallScrews35 = walls.reduce((sum, w) => sum + w.summary.sumScrews35, 0);

  // Roofs
  const roofMeters = roofs.reduce((sum, r) => sum + r.totalLength, 0);
  const roofSheets = roofs.reduce((sum, r) => sum + r.totalSheets, 0);
  const roofScrews20 = roofs.reduce((sum, r) => sum + r.screws20, 0);
  const roofScrews35 = roofs.reduce((sum, r) => sum + r.screws35, 0);

  // Haubes
  const haubeMeters = haubes.reduce((sum, h) => sum + h.totalLength, 0);
  const haubePieces = haubes.reduce((sum, h) => sum + h.totalPieces, 0);
  const haubeScrews35 = haubes.reduce((sum, h) => sum + h.screws35, 0);

  // Sockels
  const sockelMeters = sockels.reduce((sum, s) => sum + s.totalLength, 0);
  const sockelPieces = sockels.reduce((sum, s) => sum + s.totalPieces, 0);
  const sockelFasteners = sockels.reduce((sum, s) => sum + s.fastenersCount, 0);

  // Fassades
  const fassadeProfilesMeters = fassades.reduce((sum, f) => sum + f.verticalProfilesMeters, 0);
  const fassadeCassettes = fassades.reduce((sum, f) => sum + f.totalCassettes, 0);
  const fassadeScrews = fassades.reduce((sum, f) => sum + f.screwsCount, 0);

  // Project Totals
  const totalLinearMeters =
    wallMeters + roofMeters + haubeMeters + sockelMeters + fassadeProfilesMeters;
  const totalSheetsAndElements =
    wallSheets + roofSheets + haubePieces + sockelPieces + fassadeCassettes;
  const totalScrews20 = wallScrews20 + roofScrews20;
  const totalScrews35 = wallScrews35 + roofScrews35 + haubeScrews35 + sockelFasteners + fassadeScrews;

  const hasAnyData =
    walls.length > 0 ||
    roofs.length > 0 ||
    haubes.length > 0 ||
    sockels.length > 0 ||
    fassades.length > 0;

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            Сводный отчет проекта (Trapezblech)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Комплексная инженерная ведомость материалов, раскроя листов и всех видов крепежа
          </p>
        </div>

        <button
          type="button"
          onClick={onExportExcel}
          disabled={isExporting || !hasAnyData}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-emerald-700/25 transition-all disabled:opacity-50"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {isExporting ? 'Формирование Excel...' : 'Скачать полную смету (.xlsx)'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Общая заказываемая длина</span>
            <Layers className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2 font-mono">
            {totalLinearMeters.toFixed(2)} <span className="text-sm text-slate-400 font-sans">м</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Стены + Крыши + Доборные планки</p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Всего штучных элементов</span>
            <Home className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2 font-mono">
            {totalSheetsAndElements} <span className="text-sm text-slate-400 font-sans">шт.</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Листы профнастила и планки</p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Саморезы 4,8 x 20mm (Стыки)</span>
            <Ruler className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold text-amber-300 mt-2 font-mono">
            {totalScrews20} <span className="text-sm text-slate-400 font-sans">шт.</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Нахлесты и продольные швы</p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Саморезы 4,8 x 35mm (Прогоны)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-300 mt-2 font-mono">
            {totalScrews35} <span className="text-sm text-slate-400 font-sans">шт.</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Крепление к подсистеме и доборам</p>
        </div>
      </div>

      {/* Main Breakdown Table Card */}
      <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">Сводная ведомость по разделам</h2>
            <p className="text-xs text-slate-400">
              Нажмите на раздел для быстрого перехода к его параметрам
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-950/80">
          <table className="w-full text-xs text-center border-collapse">
            <thead>
              <tr className="bg-white/5 text-slate-300 border-b border-white/10">
                <th className="py-3 px-4 font-semibold text-left">Категория / Раздел</th>
                <th className="py-3 px-3 font-semibold text-sky-300">Общая длина (м)</th>
                <th className="py-3 px-3 font-semibold">Листы / Планки (шт.)</th>
                <th className="py-3 px-3 font-semibold text-amber-300">Саморезы 4,8x20mm (шт.)</th>
                <th className="py-3 px-3 font-semibold text-emerald-300">Саморезы 4,8x35mm / Дюбели (шт.)</th>
                <th className="py-3 px-3 font-semibold">Переход</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {/* Walls */}
              <tr className="hover:bg-white/5 transition-colors">
                <td className="py-3 px-4 text-left font-semibold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sky-400" />
                  <span>Стены (Wall Constructor)</span>
                  <span className="text-[11px] text-slate-400">({walls.length} объектов)</span>
                </td>
                <td className="py-3 px-3 font-mono text-sky-300 font-semibold">{wallMeters.toFixed(2)} м</td>
                <td className="py-3 px-3 font-mono text-white">{wallSheets}</td>
                <td className="py-3 px-3 font-mono text-amber-300 font-semibold">{wallScrews20}</td>
                <td className="py-3 px-3 font-mono text-emerald-300 font-semibold">{wallScrews35}</td>
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('wall')}
                    className="text-xs text-sky-400 hover:text-sky-300 font-medium underline"
                  >
                    Перейти →
                  </button>
                </td>
              </tr>

              {/* Roofs */}
              <tr className="hover:bg-white/5 transition-colors">
                <td className="py-3 px-4 text-left font-semibold text-white flex items-center gap-2">
                  <Home className="w-4 h-4 text-emerald-400" />
                  <span>Крыши (Roof Constructor)</span>
                  <span className="text-[11px] text-slate-400">({roofs.length} скатов)</span>
                </td>
                <td className="py-3 px-3 font-mono text-sky-300 font-semibold">{roofMeters.toFixed(2)} м</td>
                <td className="py-3 px-3 font-mono text-white">{roofSheets}</td>
                <td className="py-3 px-3 font-mono text-amber-300 font-semibold">{roofScrews20}</td>
                <td className="py-3 px-3 font-mono text-emerald-300 font-semibold">{roofScrews35}</td>
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('roof')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium underline"
                  >
                    Перейти →
                  </button>
                </td>
              </tr>

              {/* Haubes */}
              <tr className="hover:bg-white/5 transition-colors">
                <td className="py-3 px-4 text-left font-semibold text-white flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-amber-400" />
                  <span>Ortganghaube A/B - Typ 1</span>
                  <span className="text-[11px] text-slate-400">({haubes.length} элементов)</span>
                </td>
                <td className="py-3 px-3 font-mono text-sky-300 font-semibold">{haubeMeters.toFixed(2)} м</td>
                <td className="py-3 px-3 font-mono text-white">{haubePieces}</td>
                <td className="py-3 px-3 font-mono text-slate-500">—</td>
                <td className="py-3 px-3 font-mono text-emerald-300 font-semibold">{haubeScrews35}</td>
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('haube')}
                    className="text-xs text-amber-400 hover:text-amber-300 font-medium underline"
                  >
                    Перейти →
                  </button>
                </td>
              </tr>

              {/* Sockel */}
              <tr className="hover:bg-white/5 transition-colors">
                <td className="py-3 px-4 text-left font-semibold text-white flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-purple-400" />
                  <span>Цокольный профиль (Sockelprofil)</span>
                  <span className="text-[11px] text-slate-400">({sockels.length} объектов)</span>
                </td>
                <td className="py-3 px-3 font-mono text-sky-300 font-semibold">{sockelMeters.toFixed(2)} м</td>
                <td className="py-3 px-3 font-mono text-white">{sockelPieces}</td>
                <td className="py-3 px-3 font-mono text-slate-500">—</td>
                <td className="py-3 px-3 font-mono text-emerald-300 font-semibold">{sockelFasteners}</td>
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('sockel')}
                    className="text-xs text-purple-400 hover:text-purple-300 font-medium underline"
                  >
                    Перейти →
                  </button>
                </td>
              </tr>

              {/* Fassade */}
              <tr className="hover:bg-white/5 transition-colors">
                <td className="py-3 px-4 text-left font-semibold text-white flex items-center gap-2">
                  <Building className="w-4 h-4 text-indigo-400" />
                  <span>Навесной фасад (Fassade)</span>
                  <span className="text-[11px] text-slate-400">({fassades.length} объектов)</span>
                </td>
                <td className="py-3 px-3 font-mono text-sky-300 font-semibold">
                  {fassadeProfilesMeters.toFixed(2)} м
                </td>
                <td className="py-3 px-3 font-mono text-white">{fassadeCassettes}</td>
                <td className="py-3 px-3 font-mono text-slate-500">—</td>
                <td className="py-3 px-3 font-mono text-emerald-300 font-semibold">{fassadeScrews}</td>
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('fassade')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline"
                  >
                    Перейти →
                  </button>
                </td>
              </tr>

              {/* Grand Total Row */}
              <tr className="bg-gradient-to-r from-sky-900/60 to-emerald-900/60 font-bold text-white text-sm border-t-2 border-emerald-400">
                <td className="py-3.5 px-4 text-left text-emerald-300 font-bold">
                  ИТОГО ПО ВСЕМУ ПРОЕКТУ:
                </td>
                <td className="py-3.5 px-3 font-mono text-white text-base">
                  {totalLinearMeters.toFixed(2)} м
                </td>
                <td className="py-3.5 px-3 font-mono text-white text-base">{totalSheetsAndElements} шт.</td>
                <td className="py-3.5 px-3 font-mono text-amber-300 text-base">{totalScrews20} шт.</td>
                <td className="py-3.5 px-3 font-mono text-emerald-300 text-base">{totalScrews35} шт.</td>
                <td className="py-3.5 px-3 font-sans text-xs text-emerald-300 font-normal">Всего</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
