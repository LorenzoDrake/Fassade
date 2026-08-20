import React, { useRef } from 'react';
import {
  Plus,
  Zap,
  Trash2,
  Edit2,
  FileSpreadsheet,
  Maximize2,
} from 'lucide-react';
import { SockelInputData, SockelCalculatedData } from '../types';
import { calculateSockelData } from '../utils/calculations';

interface SockelConstructorProps {
  sockelInputs: SockelInputData[];
  setSockelInputs: React.Dispatch<React.SetStateAction<SockelInputData[]>>;
  calculatedSockels: SockelCalculatedData[];
  setCalculatedSockels: React.Dispatch<React.SetStateAction<SockelCalculatedData[]>>;
  onExportExcel: () => void;
  isExporting: boolean;
}

export const SockelConstructor: React.FC<SockelConstructorProps> = ({
  sockelInputs,
  setSockelInputs,
  calculatedSockels,
  setCalculatedSockels,
  onExportExcel,
  isExporting,
}) => {
  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const handleAddSockel = () => {
    const nextNum = sockelInputs.length + 1;
    const newSockel: SockelInputData = {
      id: `sockel_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: `Цоколь #${nextNum}`,
      perimeter: '48.00',
      profileLength: '2.50',
      overlapMm: '50',
      cornerCount: '4',
      fastenerStep: '0.50',
      count: '1',
    };
    setSockelInputs((prev) => [...prev, newSockel]);
  };

  const handleRemoveSockel = (id: string) => {
    setSockelInputs((prev) => prev.filter((s) => s.id !== id));
  };

  const handleInputChange = (id: string, field: keyof SockelInputData, value: string) => {
    setSockelInputs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleCalculate = () => {
    if (sockelInputs.length === 0) return;
    const newResults: SockelCalculatedData[] = sockelInputs.map((input) =>
      calculateSockelData(input)
    );
    setCalculatedSockels(newResults);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleResetAll = () => {
    if (window.confirm('Очистить все данные цокольного профиля?')) {
      setSockelInputs([
        {
          id: `sockel_${Date.now()}`,
          name: 'Цоколь #1',
          perimeter: '48.00',
          profileLength: '2.50',
          overlapMm: '50',
          cornerCount: '4',
          fastenerStep: '0.50',
          count: '1',
        },
      ]);
      setCalculatedSockels([]);
    }
  };

  const handleEditCard = (id: string) => {
    cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDeleteResult = (id: string) => {
    setCalculatedSockels((prev) => prev.filter((s) => s.id !== id));
  };

  // Totals
  const grandTotalPieces = calculatedSockels.reduce((sum, s) => sum + s.totalPieces, 0);
  const grandTotalLength = calculatedSockels.reduce((sum, s) => sum + s.totalLength, 0);
  const grandTotalFasteners = calculatedSockels.reduce((sum, s) => sum + s.fastenersCount, 0);
  const grandTotalCorners = calculatedSockels.reduce((sum, s) => sum + s.cornersCount, 0);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Maximize2 className="w-6 h-6 text-purple-400" />
          Конструктор Sockelprofil
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Расчет цокольного стартового профиля, угловых элементов и фасадного крепежа
        </p>
      </div>

      {/* Inputs Card */}
      <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">Параметры цоколя</h2>
            <p className="text-xs text-slate-400">Периметр фундамента, длина планок и шаг крепления</p>
          </div>
          <button
            type="button"
            onClick={handleAddSockel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white text-xs font-semibold border border-white/15 transition-all"
          >
            <Plus className="w-4 h-4 text-purple-400" />
            Добавить элемент
          </button>
        </div>

        {/* Sockel Cards List */}
        <div className="space-y-4">
          {sockelInputs.map((sockel) => (
            <div
              key={sockel.id}
              ref={(el) => { cardRefs.current[sockel.id] = el; }}
              className="bg-slate-950/60 border border-white/10 hover:border-purple-500/30 rounded-xl p-4 transition-all duration-150"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                  <span className="font-semibold text-sm text-purple-300">
                    {sockel.name || 'Цоколь без названия'}
                  </span>
                </div>
                {sockelInputs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSockel(sockel.id)}
                    className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Удалить
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
                {/* Name */}
                <div className="flex flex-col gap-1.5 xl:col-span-2">
                  <label className="text-xs text-slate-400 font-medium">Название объекта / зоны</label>
                  <input
                    type="text"
                    value={sockel.name}
                    onChange={(e) => handleInputChange(sockel.id, 'name', e.target.value)}
                    placeholder="Цоколь Здание 1"
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                {/* Perimeter */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Периметр P (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={sockel.perimeter}
                    onChange={(e) => handleInputChange(sockel.id, 'perimeter', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                {/* Profile Length */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Длина 1 планки (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={sockel.profileLength}
                    onChange={(e) => handleInputChange(sockel.id, 'profileLength', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                {/* Overlap */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Нахлест (мм)</label>
                  <input
                    type="number"
                    step="1"
                    value={sockel.overlapMm}
                    onChange={(e) => handleInputChange(sockel.id, 'overlapMm', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                {/* Corners */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Углов (шт.)</label>
                  <input
                    type="number"
                    min="0"
                    value={sockel.cornerCount}
                    onChange={(e) => handleInputChange(sockel.id, 'cornerCount', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                {/* Fastener Step */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Шаг дюбелей (м)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={sockel.fastenerStep}
                    onChange={(e) => handleInputChange(sockel.id, 'fastenerStep', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                {/* Count */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Кол-во объектов</label>
                  <input
                    type="number"
                    min="1"
                    value={sockel.count}
                    onChange={(e) => handleInputChange(sockel.id, 'count', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-white/10">
          <button
            type="button"
            onClick={handleCalculate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-purple-700/25 transition-all"
          >
            <Zap className="w-4 h-4" />
            Сформировать расчет Sockelprofil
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
      {calculatedSockels.length > 0 && (
        <div
          ref={resultsRef}
          className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-lg font-semibold text-white">Результаты расчетов Sockelprofil</h2>
              <p className="text-xs text-slate-400">
                Потребность в профиле, угловых элементах и дюбелях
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

          <div className="space-y-6">
            {calculatedSockels.map((sockel, index) => (
              <div
                key={sockel.id}
                className="bg-slate-950/70 border border-white/10 border-l-4 border-l-purple-500 rounded-xl p-5 shadow-lg space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-400/30">
                        #{index + 1}
                      </span>
                      <h3 className="text-base font-semibold text-white">{sockel.name}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{sockel.params}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditCard(sockel.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/10 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-purple-400" />
                      Редактировать
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResult(sockel.id)}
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
                        <th className="py-2.5 px-3 font-semibold">Периметр (м)</th>
                        <th className="py-2.5 px-3 font-semibold">Длина 1 планки (м)</th>
                        <th className="py-2.5 px-3 font-semibold">Нахлест (мм)</th>
                        <th className="py-2.5 px-3 font-semibold">Планок на 1 объект (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-purple-300">Всего планок (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-sky-300">Общая длина (м)</th>
                        <th className="py-2.5 px-3 font-semibold text-emerald-300">
                          Крепеж/Дюбели (шт.)
                        </th>
                        <th className="py-2.5 px-3 font-semibold text-amber-300">Углы (шт.)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-white/5">
                        <td className="py-2.5 px-3 font-mono text-slate-300">{sockel.perimeter.toFixed(2)}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{sockel.profileLength.toFixed(2)}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{sockel.overlapMm}</td>
                        <td className="py-2.5 px-3 text-slate-200">{sockel.piecesPerObject}</td>
                        <td className="py-2.5 px-3 font-bold text-purple-300 font-mono text-sm">
                          {sockel.totalPieces}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-sky-300 font-mono">
                          {sockel.totalLength.toFixed(2)} м
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-300 font-mono">
                          {sockel.fastenersCount}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-amber-300 font-mono">
                          {sockel.cornersCount}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* Grand Summary */}
          <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-slate-950 border border-purple-500/40 border-l-4 border-l-purple-400 rounded-xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-purple-400 mb-3">
              ОБЩИЙ ИТОГ ПО ВСЕМ ЦОКОЛЯМ
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Всего планок профиля</span>
                <p className="text-lg font-bold text-purple-300 mt-0.5">{grandTotalPieces} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Общая заказываемая длина</span>
                <p className="text-lg font-bold text-sky-300 mt-0.5">{grandTotalLength.toFixed(2)} м</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Дюбелей / Крепежа</span>
                <p className="text-lg font-bold text-emerald-300 mt-0.5">{grandTotalFasteners} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Угловых элементов</span>
                <p className="text-lg font-bold text-amber-300 mt-0.5">{grandTotalCorners} шт.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
