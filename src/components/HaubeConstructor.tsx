import React, { useState, useRef } from 'react';
import {
  Plus,
  Zap,
  Trash2,
  Edit2,
  FileSpreadsheet,
  Ruler,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';
import { HaubeInputData, HaubeCalculatedData, HaubeType, RoofCalculatedData } from '../types';
import { calculateHaubeData } from '../utils/calculations';

interface HaubeConstructorProps {
  haubeInputs: HaubeInputData[];
  setHaubeInputs: React.Dispatch<React.SetStateAction<HaubeInputData[]>>;
  calculatedHaubes: HaubeCalculatedData[];
  setCalculatedHaubes: React.Dispatch<React.SetStateAction<HaubeCalculatedData[]>>;
  calculatedRoofs: RoofCalculatedData[];
  onExportExcel: () => void;
  isExporting: boolean;
}

export const HaubeConstructor: React.FC<HaubeConstructorProps> = ({
  haubeInputs,
  setHaubeInputs,
  calculatedHaubes,
  setCalculatedHaubes,
  calculatedRoofs,
  onExportExcel,
  isExporting,
}) => {
  const [openTypeDropdownId, setOpenTypeDropdownId] = useState<string | null>(null);
  const [openRoofDropdownId, setOpenRoofDropdownId] = useState<string | null>(null);
  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const haubeTypeOptions: { value: HaubeType; label: string; desc: string }[] = [
    { value: 'Ortganghaube A - Typ 1', label: 'Ortganghaube A - Typ 1', desc: 'Левая сторона здания' },
    { value: 'Ortganghaube B - Typ 1', label: 'Ortganghaube B - Typ 1', desc: 'Правая сторона здания' },
  ];

  const handleAddHaube = () => {
    const defaultRoofId = calculatedRoofs.length > 0 ? calculatedRoofs[0].id : '';
    const newHaube: HaubeInputData = {
      id: `haube_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type: 'Ortganghaube A - Typ 1',
      selectedRoofId: defaultRoofId,
      length: '4.00',
      overlap: '210',
      screwStep: '1.00',
    };
    setHaubeInputs((prev) => [...prev, newHaube]);
  };

  const handleRemoveHaube = (id: string) => {
    setHaubeInputs((prev) => prev.filter((h) => h.id !== id));
  };

  const handleInputChange = (id: string, field: keyof HaubeInputData, value: string) => {
    setHaubeInputs((prev) =>
      prev.map((h) => (h.id === id ? { ...h, [field]: value } : h))
    );
  };

  const handleCalculate = () => {
    if (haubeInputs.length === 0) return;

    if (calculatedRoofs.length === 0) {
      alert('Сначала выполните расчет ската в разделе "Конструктор Крыш", чтобы привязать к нему торцевые планки Ortganghaube!');
      return;
    }

    const unlinked = haubeInputs.some((h) => !h.selectedRoofId || !calculatedRoofs.some((r) => r.id === h.selectedRoofId));
    if (unlinked) {
      alert('Пожалуйста, выберите рассчитанную крышу для всех элементов Ortganghaube!');
      return;
    }

    const results: HaubeCalculatedData[] = [];
    haubeInputs.forEach((input) => {
      const calc = calculateHaubeData(input, calculatedRoofs);
      if (calc) results.push(calc);
    });

    setCalculatedHaubes(results);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleResetAll = () => {
    if (window.confirm('Очистить все данные Ortganghaube?')) {
      setHaubeInputs([
        {
          id: `haube_${Date.now()}`,
          type: 'Ortganghaube A - Typ 1',
          selectedRoofId: calculatedRoofs[0]?.id || '',
          length: '4.00',
          overlap: '210',
          screwStep: '1.00',
        },
      ]);
      setCalculatedHaubes([]);
    }
  };

  const handleEditCard = (id: string) => {
    cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDeleteResult = (id: string) => {
    setCalculatedHaubes((prev) => prev.filter((h) => h.id !== id));
  };

  // Grand totals
  const totalPieces = calculatedHaubes.reduce((sum, h) => sum + h.totalPieces, 0);
  const totalLength = calculatedHaubes.reduce((sum, h) => sum + h.totalLength, 0);
  const totalScrews35 = calculatedHaubes.reduce((sum, h) => sum + h.screws35, 0);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Ruler className="w-6 h-6 text-amber-400" />
          Конструктор Ortganghaube
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Расчет торцевых планок Ortganghaube A/B - Typ 1 с точной привязкой к длине ската крыши
        </p>
      </div>

      {calculatedRoofs.length === 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200">
            <p className="font-semibold text-sm text-amber-300">Крыши еще не рассчитаны</p>
            <p className="mt-0.5">
              Для автоматической подтяжки длины ската сначала добавьте и рассчитайте крышу во вкладке <strong>«Конструктор Крыш»</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Inputs Card */}
      <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">Параметры Ortganghaube</h2>
            <p className="text-xs text-slate-400">Длины планок, нахлесты и шаг верхнего/бокового крепежа</p>
          </div>
          <button
            type="button"
            onClick={handleAddHaube}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white text-xs font-semibold border border-white/15 transition-all"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            Добавить элемент
          </button>
        </div>

        {/* Haube Cards List */}
        <div className="space-y-4">
          {haubeInputs.map((haube) => {
            const selectedRoof = calculatedRoofs.find((r) => r.id === haube.selectedRoofId);

            return (
              <div
                key={haube.id}
                ref={(el) => { cardRefs.current[haube.id] = el; }}
                className="bg-slate-950/60 border border-white/10 hover:border-amber-500/30 rounded-xl p-4 transition-all duration-150"
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <span className="font-semibold text-sm text-amber-300">
                      {haube.type}
                    </span>
                  </div>
                  {haubeInputs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveHaube(haube.id)}
                      className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Удалить
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  {/* Type Dropdown */}
                  <div className="flex flex-col gap-1.5 relative">
                    <label className="text-xs text-slate-400 font-medium">Тип элемента</label>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenTypeDropdownId(openTypeDropdownId === haube.id ? null : haube.id)
                      }
                      className="flex items-center justify-between bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 text-left"
                    >
                      <span className="truncate">{haube.type}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                          openTypeDropdownId === haube.id ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openTypeDropdownId === haube.id && (
                      <div className="absolute top-full left-0 mt-1 w-full bg-slate-900 border border-white/20 rounded-lg shadow-2xl shadow-black z-30 py-1 overflow-hidden">
                        {haubeTypeOptions.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              handleInputChange(haube.id, 'type', opt.value);
                              setOpenTypeDropdownId(null);
                            }}
                            className={`w-full flex flex-col px-3 py-2 text-xs text-left transition-colors ${
                              haube.type === opt.value
                                ? 'bg-amber-500/20 text-amber-300 font-semibold'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <span className="text-[10px] text-slate-400">{opt.desc}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bound Roof Dropdown */}
                  <div className="flex flex-col gap-1.5 relative lg:col-span-2">
                    <label className="text-xs text-slate-400 font-medium">Привязка к крыше</label>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenRoofDropdownId(openRoofDropdownId === haube.id ? null : haube.id)
                      }
                      className="flex items-center justify-between bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 text-left"
                    >
                      <span className="truncate">
                        {selectedRoof
                          ? `${selectedRoof.roofName} (L = ${selectedRoof.orderLength} м, Скатов = ${selectedRoof.count})`
                          : '-- Выберите крышу --'}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                          openRoofDropdownId === haube.id ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openRoofDropdownId === haube.id && (
                      <div className="absolute top-full left-0 mt-1 w-full bg-slate-900 border border-white/20 rounded-lg shadow-2xl shadow-black z-30 py-1 max-h-48 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => {
                            handleInputChange(haube.id, 'selectedRoofId', '');
                            setOpenRoofDropdownId(null);
                          }}
                          className="w-full px-3 py-2 text-xs text-left text-slate-400 hover:bg-white/10"
                        >
                          -- Выберите крышу --
                        </button>
                        {calculatedRoofs.map((roof) => (
                          <button
                            key={roof.id}
                            type="button"
                            onClick={() => {
                              handleInputChange(haube.id, 'selectedRoofId', roof.id);
                              setOpenRoofDropdownId(null);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors ${
                              haube.selectedRoofId === roof.id
                                ? 'bg-amber-500/20 text-amber-300 font-semibold'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span className="truncate">{roof.roofName}</span>
                            <span className="text-[11px] text-amber-400 font-mono ml-2">
                              L={roof.orderLength}м ({roof.count} шт.)
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Length */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">Длина планки (м)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={haube.length}
                      onChange={(e) => handleInputChange(haube.id, 'length', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Overlap */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">Нахлест (мм)</label>
                    <input
                      type="number"
                      step="1"
                      value={haube.overlap}
                      onChange={(e) => handleInputChange(haube.id, 'overlap', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Screw step */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-slate-400 font-medium">Шаг верхних саморезов (м)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={haube.screwStep}
                      onChange={(e) => handleInputChange(haube.id, 'screwStep', e.target.value)}
                      className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-white/10">
          <button
            type="button"
            onClick={handleCalculate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-amber-700/25 transition-all"
          >
            <Zap className="w-4 h-4" />
            Сформировать расчет Ortganghaube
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
      {calculatedHaubes.length > 0 && (
        <div
          ref={resultsRef}
          className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-lg font-semibold text-white">Результаты расчетов Ortganghaube</h2>
              <p className="text-xs text-slate-400">
                Количество штучных планок и саморезов 4,8x35mm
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

          {/* Cards */}
          <div className="space-y-6">
            {calculatedHaubes.map((item, index) => (
              <div
                key={item.id}
                className="bg-slate-950/70 border border-white/10 border-l-4 border-l-amber-500 rounded-xl p-5 shadow-lg space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-400/30">
                        #{index + 1}
                      </span>
                      <h3 className="text-base font-semibold text-white">
                        {item.type} — Крыша: «{item.roofName}»
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{item.params}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditCard(item.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/10 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                      Редактировать
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResult(item.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-medium border border-red-500/30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Удалить
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-white/10 bg-slate-950/80">
                  <table className="w-full text-xs text-center border-collapse">
                    <thead>
                      <tr className="bg-white/5 text-slate-300 border-b border-white/10">
                        <th className="py-2.5 px-3 font-semibold">Тип элемента</th>
                        <th className="py-2.5 px-3 font-semibold">Привязка к крыше</th>
                        <th className="py-2.5 px-3 font-semibold">Сторона</th>
                        <th className="py-2.5 px-3 font-semibold">Длина ската (м)</th>
                        <th className="py-2.5 px-3 font-semibold">Длина планки (м)</th>
                        <th className="py-2.5 px-3 font-semibold">Нахлест (мм)</th>
                        <th className="py-2.5 px-3 font-semibold">Планок на 1 скат (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-amber-300">Всего планок (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-sky-300">Общая длина (м)</th>
                        <th className="py-2.5 px-3 font-semibold text-emerald-300">
                          Саморезы 4,8x35mm (шт.)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-white/5">
                        <td className="py-2.5 px-3 font-semibold text-amber-300">{item.type}</td>
                        <td className="py-2.5 px-3 text-slate-200">{item.roofName}</td>
                        <td className="py-2.5 px-3 text-slate-300">{item.sidePositionText}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{item.roofLength.toFixed(2)}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{item.pieceLength.toFixed(2)}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{item.overlapMm}</td>
                        <td className="py-2.5 px-3 text-slate-200">{item.piecesPerSide}</td>
                        <td className="py-2.5 px-3 font-bold text-amber-300 text-sm font-mono">
                          {item.totalPieces}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-sky-300 font-mono">
                          {item.totalLength.toFixed(2)} м
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-300 font-mono">
                          {item.screws35}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* Grand Summary */}
          <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-slate-950 border border-amber-500/40 border-l-4 border-l-amber-400 rounded-xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-amber-400 mb-3">
              ОБЩИЙ ИТОГ ПО ORTGANGHAUBE (ВСЕ КРЫШИ)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Всего планок (A + B)</span>
                <p className="text-lg font-bold text-amber-300 mt-0.5">{totalPieces} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Общая длина планок</span>
                <p className="text-lg font-bold text-sky-300 mt-0.5">{totalLength.toFixed(2)} м</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Всего саморезов 4,8 x 35mm</span>
                <p className="text-lg font-bold text-emerald-300 mt-0.5">{totalScrews35} шт.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
