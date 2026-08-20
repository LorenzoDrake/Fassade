import React, { useRef } from 'react';
import {
  Plus,
  Zap,
  Trash2,
  Edit2,
  FileSpreadsheet,
  Building,
} from 'lucide-react';
import { FassadeInputData, FassadeCalculatedData } from '../types';
import { calculateFassadeData } from '../utils/calculations';

interface FassadeConstructorProps {
  fassadeInputs: FassadeInputData[];
  setFassadeInputs: React.Dispatch<React.SetStateAction<FassadeInputData[]>>;
  calculatedFassades: FassadeCalculatedData[];
  setCalculatedFassades: React.Dispatch<React.SetStateAction<FassadeCalculatedData[]>>;
  onExportExcel: () => void;
  isExporting: boolean;
}

export const FassadeConstructor: React.FC<FassadeConstructorProps> = ({
  fassadeInputs,
  setFassadeInputs,
  calculatedFassades,
  setCalculatedFassades,
  onExportExcel,
  isExporting,
}) => {
  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const handleAddFassade = () => {
    const nextNum = fassadeInputs.length + 1;
    const newFassade: FassadeInputData = {
      id: `fassade_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: `Фасад #${nextNum}`,
      length: '24.00',
      height: '6.00',
      cassetteWidth: '1000',
      cassetteHeight: '600',
      jointMm: '20',
      profileVerticalStep: '0.60',
      bracketStep: '1.00',
      count: '1',
    };
    setFassadeInputs((prev) => [...prev, newFassade]);
  };

  const handleRemoveFassade = (id: string) => {
    setFassadeInputs((prev) => prev.filter((f) => f.id !== id));
  };

  const handleInputChange = (id: string, field: keyof FassadeInputData, value: string) => {
    setFassadeInputs((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const handleCalculate = () => {
    if (fassadeInputs.length === 0) return;
    const newResults: FassadeCalculatedData[] = fassadeInputs.map((input) =>
      calculateFassadeData(input)
    );
    setCalculatedFassades(newResults);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleResetAll = () => {
    if (window.confirm('Очистить все данные фасадов?')) {
      setFassadeInputs([
        {
          id: `fassade_${Date.now()}`,
          name: 'Фасад #1',
          length: '24.00',
          height: '6.00',
          cassetteWidth: '1000',
          cassetteHeight: '600',
          jointMm: '20',
          profileVerticalStep: '0.60',
          bracketStep: '1.00',
          count: '1',
        },
      ]);
      setCalculatedFassades([]);
    }
  };

  const handleEditCard = (id: string) => {
    cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDeleteResult = (id: string) => {
    setCalculatedFassades((prev) => prev.filter((f) => f.id !== id));
  };

  // Grand totals
  const grandTotalArea = calculatedFassades.reduce((sum, f) => sum + f.areaM2, 0);
  const grandTotalCassettes = calculatedFassades.reduce((sum, f) => sum + f.totalCassettes, 0);
  const grandTotalProfiles = calculatedFassades.reduce((sum, f) => sum + f.verticalProfilesMeters, 0);
  const grandTotalBrackets = calculatedFassades.reduce((sum, f) => sum + f.bracketsCount, 0);
  const grandTotalScrews = calculatedFassades.reduce((sum, f) => sum + f.screwsCount, 0);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Building className="w-6 h-6 text-indigo-400" />
          Конструктор Fassade
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Расчет навесных фасадных кассет, направляющих профилей, кронштейнов и крепежа
        </p>
      </div>

      {/* Inputs Card */}
      <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">Параметры фасада</h2>
            <p className="text-xs text-slate-400">Габариты стены, размер кассет и шаг подсистемы</p>
          </div>
          <button
            type="button"
            onClick={handleAddFassade}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white text-xs font-semibold border border-white/15 transition-all"
          >
            <Plus className="w-4 h-4 text-indigo-400" />
            Добавить фасад
          </button>
        </div>

        {/* Fassade Cards List */}
        <div className="space-y-4">
          {fassadeInputs.map((fassade) => (
            <div
              key={fassade.id}
              ref={(el) => { cardRefs.current[fassade.id] = el; }}
              className="bg-slate-950/60 border border-white/10 hover:border-indigo-500/30 rounded-xl p-4 transition-all duration-150"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                  <span className="font-semibold text-sm text-indigo-300">
                    {fassade.name || 'Фасад без названия'}
                  </span>
                </div>
                {fassadeInputs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveFassade(fassade.id)}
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
                  <label className="text-xs text-slate-400 font-medium">Название фасада / стороны</label>
                  <input
                    type="text"
                    value={fassade.name}
                    onChange={(e) => handleInputChange(fassade.id, 'name', e.target.value)}
                    placeholder="Фасад Главный"
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Length */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Длина фасада L (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fassade.length}
                    onChange={(e) => handleInputChange(fassade.id, 'length', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Height */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Высота фасада H (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fassade.height}
                    onChange={(e) => handleInputChange(fassade.id, 'height', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Cassette Width */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Ширина кассеты (мм)</label>
                  <input
                    type="number"
                    step="10"
                    value={fassade.cassetteWidth}
                    onChange={(e) => handleInputChange(fassade.id, 'cassetteWidth', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Cassette Height */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Высота кассеты (мм)</label>
                  <input
                    type="number"
                    step="10"
                    value={fassade.cassetteHeight}
                    onChange={(e) => handleInputChange(fassade.id, 'cassetteHeight', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Joint gap */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Шов между кассетами (мм)</label>
                  <input
                    type="number"
                    step="1"
                    value={fassade.jointMm}
                    onChange={(e) => handleInputChange(fassade.id, 'jointMm', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Vertical profile step */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Шаг верт. профилей (м)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={fassade.profileVerticalStep}
                    onChange={(e) => handleInputChange(fassade.id, 'profileVerticalStep', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Bracket step */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Шаг кронштейнов (м)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={fassade.bracketStep}
                    onChange={(e) => handleInputChange(fassade.id, 'bracketStep', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                </div>

                {/* Count */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Кол-во фасадов</label>
                  <input
                    type="number"
                    min="1"
                    value={fassade.count}
                    onChange={(e) => handleInputChange(fassade.id, 'count', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-400"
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
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-indigo-700/25 transition-all"
          >
            <Zap className="w-4 h-4" />
            Сформировать расчет Fassade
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
      {calculatedFassades.length > 0 && (
        <div
          ref={resultsRef}
          className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-lg font-semibold text-white">Результаты расчетов Fassade</h2>
              <p className="text-xs text-slate-400">
                Кассеты, подсистема из направляющих, кронштейны и крепеж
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
            {calculatedFassades.map((fassade, index) => (
              <div
                key={fassade.id}
                className="bg-slate-950/70 border border-white/10 border-l-4 border-l-indigo-500 rounded-xl p-5 shadow-lg space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-400/30">
                        #{index + 1}
                      </span>
                      <h3 className="text-base font-semibold text-white">{fassade.name}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{fassade.params}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditCard(fassade.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/10 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-indigo-400" />
                      Редактировать
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResult(fassade.id)}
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
                        <th className="py-2.5 px-3 font-semibold">Размеры L x H (м)</th>
                        <th className="py-2.5 px-3 font-semibold text-indigo-300">Площадь (м²)</th>
                        <th className="py-2.5 px-3 font-semibold">По гориз. (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold">По верт. (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-purple-300">Всего кассет (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-sky-300">Профиль верт. (м)</th>
                        <th className="py-2.5 px-3 font-semibold text-amber-300">Кронштейны (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-emerald-300">Саморезы (шт.)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-white/5">
                        <td className="py-2.5 px-3 font-mono text-slate-300">
                          {fassade.length.toFixed(2)} x {fassade.height.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-indigo-300 font-mono text-sm">
                          {fassade.areaM2.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-200">{fassade.cassettesHorizontal}</td>
                        <td className="py-2.5 px-3 text-slate-200">{fassade.cassettesVertical}</td>
                        <td className="py-2.5 px-3 font-bold text-purple-300 font-mono text-sm">
                          {fassade.totalCassettes}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-sky-300 font-mono">
                          {fassade.verticalProfilesMeters.toFixed(2)} м
                        </td>
                        <td className="py-2.5 px-3 font-bold text-amber-300 font-mono">
                          {fassade.bracketsCount}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-300 font-mono">
                          {fassade.screwsCount}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* Grand Summary */}
          <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/40 border-l-4 border-l-indigo-400 rounded-xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-indigo-400 mb-3">
              ОБЩИЙ ИТОГ ПО ВСЕМ ФАСАДАМ
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Общая площадь</span>
                <p className="text-lg font-bold text-indigo-300 mt-0.5">{grandTotalArea.toFixed(2)} м²</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Всего кассет</span>
                <p className="text-lg font-bold text-purple-300 mt-0.5">{grandTotalCassettes} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Профиль направляющий</span>
                <p className="text-lg font-bold text-sky-300 mt-0.5">{grandTotalProfiles.toFixed(2)} м</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Кронштейны</span>
                <p className="text-lg font-bold text-amber-300 mt-0.5">{grandTotalBrackets} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Саморезы / Крепеж</span>
                <p className="text-lg font-bold text-emerald-300 mt-0.5">{grandTotalScrews} шт.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
