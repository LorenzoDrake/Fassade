import React, { useState, useRef } from 'react';
import {
  Plus,
  Zap,
  Trash2,
  Edit2,
  FileSpreadsheet,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { WallInputData, WallCalculatedData, WallType } from '../types';
import { calculateWallData } from '../utils/calculations';

interface WallConstructorProps {
  wallInputs: WallInputData[];
  setWallInputs: React.Dispatch<React.SetStateAction<WallInputData[]>>;
  calculatedWalls: WallCalculatedData[];
  setCalculatedWalls: React.Dispatch<React.SetStateAction<WallCalculatedData[]>>;
  onExportExcel: () => void;
  isExporting: boolean;
}

export const WallConstructor: React.FC<WallConstructorProps> = ({
  wallInputs,
  setWallInputs,
  calculatedWalls,
  setCalculatedWalls,
  onExportExcel,
  isExporting,
}) => {
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const wallTypeOptions: { value: WallType; label: string; icon: string }[] = [
    { value: '0', label: 'Односкатная (Pultdach)', icon: '📐' },
    { value: '1', label: 'Двухскатная (Giebelwand)', icon: '🏠' },
    { value: '2', label: 'Прямоугольная (Rückwand)', icon: '⬛' },
  ];

  const handleAddWall = () => {
    const nextNum = wallInputs.length + 1;
    const newWall: WallInputData = {
      id: `wall_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: `Стена #${nextNum}`,
      type: '0',
      L: '12.50',
      B: '1.00',
      HLeft: '4.00',
      HRidge: '5.50',
      HRight: '3.00',
      addLength: '0.00',
      count: '1',
    };
    setWallInputs((prev) => [...prev, newWall]);
  };

  const handleRemoveWall = (id: string) => {
    setWallInputs((prev) => prev.filter((w) => w.id !== id));
  };

  const handleInputChange = (id: string, field: keyof WallInputData, value: string) => {
    setWallInputs((prev) =>
      prev.map((w) => (w.id === id ? { ...w, [field]: value } : w))
    );
  };

  const handleCalculate = () => {
    if (wallInputs.length === 0) return;
    const newResults: WallCalculatedData[] = wallInputs.map((input) => calculateWallData(input));
    setCalculatedWalls(newResults);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleResetAll = () => {
    if (window.confirm('Очистить все данные стен?')) {
      setWallInputs([
        {
          id: `wall_${Date.now()}`,
          name: 'Стена #1',
          type: '0',
          L: '12.50',
          B: '1.00',
          HLeft: '4.00',
          HRidge: '5.50',
          HRight: '3.00',
          addLength: '0.00',
          count: '1',
        },
      ]);
      setCalculatedWalls([]);
    }
  };

  const handleEditCard = (wallId: string) => {
    cardRefs.current[wallId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDeleteResult = (wallId: string) => {
    setCalculatedWalls((prev) => prev.filter((w) => w.id !== wallId));
  };

  // Grand totals
  const grandTotalLength = calculatedWalls.reduce((sum, w) => sum + w.summary.sumLength, 0);
  const grandTotalSheets = calculatedWalls.reduce((sum, w) => sum + w.summary.sumSheets, 0);
  const grandTotalScrews20 = calculatedWalls.reduce((sum, w) => sum + w.summary.sumScrews20, 0);
  const grandTotalScrews35 = calculatedWalls.reduce((sum, w) => sum + w.summary.sumScrews35, 0);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Layers className="w-6 h-6 text-sky-400" />
          Конструктор Стен
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Полистовой раскрой профнастила, расчет заказываемых длин и крепежа для фасадов и стен
        </p>
      </div>

      {/* Inputs Card */}
      <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">Параметры стен</h2>
            <p className="text-xs text-slate-400">Настройте геометрические размеры и тип конструкции</p>
          </div>
          <button
            type="button"
            onClick={handleAddWall}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white text-xs font-semibold border border-white/15 transition-all"
          >
            <Plus className="w-4 h-4 text-sky-400" />
            Добавить стену
          </button>
        </div>

        {/* Wall Cards List */}
        <div className="space-y-4">
          {wallInputs.map((wall) => {
            const isPultdach = wall.type === '0';
            const isGiebelwand = wall.type === '1';
            const isRuckwand = wall.type === '2';

            const currentTypeObj =
              wallTypeOptions.find((o) => o.value === wall.type) || wallTypeOptions[0];

            return (
              <div
                key={wall.id}
                ref={(el) => { cardRefs.current[wall.id] = el; }}
                className="bg-slate-950/60 border border-white/10 hover:border-sky-500/30 rounded-xl p-4 transition-all duration-150"
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                    <span className="font-semibold text-sm text-sky-300">
                      {wall.name || 'Стена без названия'}
                    </span>
                  </div>
                  {wallInputs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveWall(wall.id)}
                      className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Удалить
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
                  {/* Name */}
                  <div className="flex flex-col gap-1.5 xl:col-span-2">
                    <label className="text-xs text-slate-400 font-medium">Название объекта / стены</label>
                    <input
                      type="text"
                      value={wall.name}
                      onChange={(e) => handleInputChange(wall.id, 'name', e.target.value)}
                      placeholder="Стена 1"
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>

                  {/* Type Custom Dropdown */}
                  <div className="flex flex-col gap-1.5 relative">
                    <label className="text-xs text-slate-400 font-medium">Тип конструкции</label>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdownId(openDropdownId === wall.id ? null : wall.id)
                      }
                      className="flex items-center justify-between bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400 text-left"
                    >
                      <span className="truncate flex items-center gap-1.5">
                        <span>{currentTypeObj.icon}</span>
                        <span className="truncate">{currentTypeObj.label}</span>
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                          openDropdownId === wall.id ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openDropdownId === wall.id && (
                      <div className="absolute top-full left-0 mt-1 w-full bg-slate-900 border border-white/20 rounded-lg shadow-2xl shadow-black z-30 py-1 overflow-hidden">
                        {wallTypeOptions.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              handleInputChange(wall.id, 'type', opt.value);
                              setOpenDropdownId(null);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors ${
                              wall.type === opt.value
                                ? 'bg-sky-500/20 text-sky-300 font-semibold'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span>{opt.icon}</span>
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Length L */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">Длина L (м)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={wall.L}
                      onChange={(e) => handleInputChange(wall.id, 'L', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {/* Useful Width B */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">Полезная ширина B (м)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={wall.B}
                      onChange={(e) => handleInputChange(wall.id, 'B', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {/* H Left / H */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">
                      {isRuckwand ? 'Высота стены H (м)' : 'Высота слева H_left (м)'}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={wall.HLeft}
                      onChange={(e) => handleInputChange(wall.id, 'HLeft', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {/* H Ridge (only for Giebelwand) */}
                  {isGiebelwand && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-slate-400 font-medium">
                        Высота в коньке H_ridge (м)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={wall.HRidge}
                        onChange={(e) => handleInputChange(wall.id, 'HRidge', e.target.value)}
                        className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  )}

                  {/* H Right (for Pultdach and Giebelwand) */}
                  {(isPultdach || isGiebelwand) && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-slate-400 font-medium">
                        Высота справа H_right (м)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={wall.HRight}
                        onChange={(e) => handleInputChange(wall.id, 'HRight', e.target.value)}
                        className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  )}

                  {/* Additional length */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">Доп. длина (м)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={wall.addLength}
                      onChange={(e) => handleInputChange(wall.id, 'addLength', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {/* Wall Count */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">Кол-во стен (шт.)</label>
                    <input
                      type="number"
                      min="1"
                      value={wall.count}
                      onChange={(e) => handleInputChange(wall.id, 'count', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-white/10">
          <button
            type="button"
            onClick={handleCalculate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-sky-500/25 transition-all"
          >
            <Zap className="w-4 h-4" />
            Сформировать расчет стен
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-sm font-medium border border-red-500/30 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Очистить всё
          </button>
        </div>
      </div>

      {/* Results Section */}
      {calculatedWalls.length > 0 && (
        <div
          ref={resultsRef}
          className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-lg font-semibold text-white">Результаты расчетов стен</h2>
              <p className="text-xs text-slate-400">
                Таблица длин каждого листа и потребности в саморезах
              </p>
            </div>
            <button
              type="button"
              onClick={onExportExcel}
              disabled={isExporting}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-700/25 transition-all disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Скачать Excel (.xlsx)
            </button>
          </div>

          {/* Individual Wall Tables */}
          <div className="space-y-6">
            {calculatedWalls.map((wall, index) => (
              <div
                key={wall.id}
                className="bg-slate-950/70 border border-white/10 border-l-4 border-l-sky-500 rounded-xl p-5 shadow-lg space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-xs font-bold border border-sky-400/30">
                        #{index + 1}
                      </span>
                      <h3 className="text-base font-semibold text-white">{wall.wallName}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{wall.params}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditCard(wall.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/10 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-sky-400" />
                      Редактировать
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResult(wall.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-medium border border-red-500/30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Удалить
                    </button>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-lg border border-white/10 bg-slate-950/80">
                  <table className="w-full text-xs text-center border-collapse">
                    <thead>
                      <tr className="bg-white/5 text-slate-300 border-b border-white/10">
                        <th className="py-2.5 px-3 font-semibold">№ листа</th>
                        <th className="py-2.5 px-3 font-semibold">Высота L (м)</th>
                        <th className="py-2.5 px-3 font-semibold">Высота R (м)</th>
                        <th className="py-2.5 px-3 font-semibold">Макс. H (м)</th>
                        <th className="py-2.5 px-3 font-semibold text-sky-300">Заказываемая длина (м)</th>
                        <th className="py-2.5 px-3 font-semibold">Кол-во (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-amber-300">4,8x20mm (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-emerald-300">4,8x35mm (шт.)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {wall.rows.map((r, rIdx) => (
                        <tr
                          key={r.idx}
                          className={rIdx % 2 === 1 ? 'bg-white/[0.02] hover:bg-white/5' : 'hover:bg-white/5'}
                        >
                          <td className="py-2 px-3 font-mono font-medium text-slate-300">{r.idx}</td>
                          <td className="py-2 px-3 text-slate-200">{r.h1.toFixed(2)}</td>
                          <td className="py-2 px-3 text-slate-200">{r.h2.toFixed(2)}</td>
                          <td className="py-2 px-3 text-slate-200">{r.maxH.toFixed(2)}</td>
                          <td className="py-2 px-3 font-semibold text-sky-400 font-mono">
                            {r.orderLength.toFixed(2)}
                          </td>
                          <td className="py-2 px-3 text-slate-200">{r.totalSheets}</td>
                          <td className="py-2 px-3 text-amber-200 font-mono">{r.screws20}</td>
                          <td className="py-2 px-3 text-emerald-200 font-mono">{r.screws35}</td>
                        </tr>
                      ))}
                      {/* Summary Row */}
                      <tr className="bg-sky-500/15 font-bold text-sky-200 border-t-2 border-sky-500/40">
                        <td colSpan={4} className="py-2.5 px-3 text-right">
                          ИТОГО ПО СТЕНЕ:
                        </td>
                        <td className="py-2.5 px-3 font-mono text-white text-sm">
                          {wall.summary.sumLength.toFixed(2)} м
                        </td>
                        <td className="py-2.5 px-3 font-mono text-white">{wall.summary.sumSheets}</td>
                        <td className="py-2.5 px-3 font-mono text-amber-300">{wall.summary.sumScrews20}</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300">{wall.summary.sumScrews35}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* Grand Total Summary Card */}
          <div className="bg-gradient-to-r from-sky-950/80 via-slate-900 to-slate-950 border border-sky-500/40 border-l-4 border-l-emerald-500 rounded-xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-emerald-400 mb-3">ОБЩИЙ ИТОГ ПО ВСЕМ СТЕНАМ</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Общая заказываемая длина</span>
                <p className="text-lg font-bold text-white mt-0.5">{grandTotalLength.toFixed(2)} м</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Всего листов профнастила</span>
                <p className="text-lg font-bold text-white mt-0.5">{grandTotalSheets} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Саморезы 4,8 x 20mm (стыки)</span>
                <p className="text-lg font-bold text-amber-300 mt-0.5">{grandTotalScrews20} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Саморезы 4,8 x 35mm (прогоны)</span>
                <p className="text-lg font-bold text-emerald-300 mt-0.5">{grandTotalScrews35} шт.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
