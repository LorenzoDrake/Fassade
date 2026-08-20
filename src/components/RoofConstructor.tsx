import React, { useRef } from 'react';
import {
  Plus,
  Zap,
  Trash2,
  Edit2,
  FileSpreadsheet,
  Home,
} from 'lucide-react';
import { RoofInputData, RoofCalculatedData } from '../types';
import { calculateRoofData } from '../utils/calculations';

interface RoofConstructorProps {
  roofInputs: RoofInputData[];
  setRoofInputs: React.Dispatch<React.SetStateAction<RoofInputData[]>>;
  calculatedRoofs: RoofCalculatedData[];
  setCalculatedRoofs: React.Dispatch<React.SetStateAction<RoofCalculatedData[]>>;
  onExportExcel: () => void;
  isExporting: boolean;
}

export const RoofConstructor: React.FC<RoofConstructorProps> = ({
  roofInputs,
  setRoofInputs,
  calculatedRoofs,
  setCalculatedRoofs,
  onExportExcel,
  isExporting,
}) => {
  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const handleAddRoof = () => {
    const nextNum = roofInputs.length + 1;
    const newRoof: RoofInputData = {
      id: `roof_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: `Скат крыши #${nextNum}`,
      L: '8.00',
      W: '12.00',
      B: '1.035',
      HLeft: '3.80',
      HRight: '4.97',
      pfettenCount: '4',
      randbereichW: '2.48',
      addLength: '0.00',
      count: '1',
    };
    setRoofInputs((prev) => [...prev, newRoof]);
  };

  const handleRemoveRoof = (id: string) => {
    setRoofInputs((prev) => prev.filter((r) => r.id !== id));
  };

  const handleInputChange = (id: string, field: keyof RoofInputData, value: string) => {
    setRoofInputs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleCalculate = () => {
    if (roofInputs.length === 0) return;
    const newResults: RoofCalculatedData[] = roofInputs.map((input) => calculateRoofData(input));
    setCalculatedRoofs(newResults);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleResetAll = () => {
    if (window.confirm('Очистить все данные крыш?')) {
      setRoofInputs([
        {
          id: `roof_${Date.now()}`,
          name: 'Скат крыши #1',
          L: '8.00',
          W: '12.00',
          B: '1.035',
          HLeft: '3.80',
          HRight: '4.97',
          pfettenCount: '4',
          randbereichW: '2.48',
          addLength: '0.00',
          count: '1',
        },
      ]);
      setCalculatedRoofs([]);
    }
  };

  const handleEditCard = (roofId: string) => {
    cardRefs.current[roofId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleDeleteResult = (roofId: string) => {
    setCalculatedRoofs((prev) => prev.filter((r) => r.id !== roofId));
  };

  // Grand totals
  const grandTotalLength = calculatedRoofs.reduce((sum, r) => sum + r.totalLength, 0);
  const grandTotalSheets = calculatedRoofs.reduce((sum, r) => sum + r.totalSheets, 0);
  const grandTotalScrews20 = calculatedRoofs.reduce((sum, r) => sum + r.screws20, 0);
  const grandTotalScrews35 = calculatedRoofs.reduce((sum, r) => sum + r.screws35, 0);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Home className="w-6 h-6 text-emerald-400" />
          Конструктор Крыш
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Расчет длин листов по гипотенузе ската, прогонов Koppelpfetten и краевых зон Randbereich
        </p>
      </div>

      {/* Inputs Card */}
      <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">Параметры крыши</h2>
            <p className="text-xs text-slate-400">Геометрия ската, перепад высот и схема крепления</p>
          </div>
          <button
            type="button"
            onClick={handleAddRoof}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 active:scale-[0.98] text-white text-xs font-semibold border border-white/15 transition-all"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            Добавить скат/крышу
          </button>
        </div>

        {/* Roof Cards */}
        <div className="space-y-4">
          {roofInputs.map((roof) => (
            <div
              key={roof.id}
              ref={(el) => { cardRefs.current[roof.id] = el; }}
              className="bg-slate-950/60 border border-white/10 hover:border-emerald-500/30 rounded-xl p-4 transition-all duration-150"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span className="font-semibold text-sm text-emerald-300">
                    {roof.name || 'Скат без названия'}
                  </span>
                </div>
                {roofInputs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRoof(roof.id)}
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
                  <label className="text-xs text-slate-400 font-medium">Название объекта / ската</label>
                  <input
                    type="text"
                    value={roof.name}
                    onChange={(e) => handleInputChange(roof.id, 'name', e.target.value)}
                    placeholder="Скат 1"
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Length along slope L */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Длина по скату L (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={roof.L}
                    onChange={(e) => handleInputChange(roof.id, 'L', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Eaves width W */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Длина по карнизу W (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={roof.W}
                    onChange={(e) => handleInputChange(roof.id, 'W', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Sheet width B */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Ширина листа B (м)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={roof.B}
                    onChange={(e) => handleInputChange(roof.id, 'B', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Height Left */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Высота слева H_left (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={roof.HLeft}
                    onChange={(e) => handleInputChange(roof.id, 'HLeft', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Height Right */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Высота справа H_right (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={roof.HRight}
                    onChange={(e) => handleInputChange(roof.id, 'HRight', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Koppelpfetten count */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">
                    Koppelpfetten (прогонов, шт.)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={roof.pfettenCount}
                    onChange={(e) => handleInputChange(roof.id, 'pfettenCount', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Randbereich width */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">
                    Краевая зона Randbereich (м)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={roof.randbereichW}
                    onChange={(e) => handleInputChange(roof.id, 'randbereichW', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Additional length */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Доп. длина (м)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={roof.addLength}
                    onChange={(e) => handleInputChange(roof.id, 'addLength', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Slope count */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400 font-medium">Кол-во скатов (шт.)</label>
                  <input
                    type="number"
                    min="1"
                    value={roof.count}
                    onChange={(e) => handleInputChange(roof.id, 'count', e.target.value)}
                    className="bg-slate-900/90 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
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
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-emerald-700/25 transition-all"
          >
            <Zap className="w-4 h-4" />
            Сформировать расчет крыш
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
      {calculatedRoofs.length > 0 && (
        <div
          ref={resultsRef}
          className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-lg font-semibold text-white">Результаты расчетов крыш</h2>
              <p className="text-xs text-slate-400">
                Заказываемые длины, расчет нахлестов и крепежа Koppelpfetten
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

          {/* Roof Cards */}
          <div className="space-y-6">
            {calculatedRoofs.map((roof, index) => (
              <div
                key={roof.id}
                className="bg-slate-950/70 border border-white/10 border-l-4 border-l-emerald-500 rounded-xl p-5 shadow-lg space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
                        #{index + 1}
                      </span>
                      <h3 className="text-base font-semibold text-white">{roof.roofName}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{roof.params}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditCard(roof.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium border border-white/10 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-emerald-400" />
                      Редактировать
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResult(roof.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-medium border border-red-500/30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Удалить
                    </button>
                  </div>
                </div>

                {/* Roof Output Table */}
                <div className="overflow-x-auto rounded-lg border border-white/10 bg-slate-950/80">
                  <table className="w-full text-xs text-center border-collapse">
                    <thead>
                      <tr className="bg-white/5 text-slate-300 border-b border-white/10">
                        <th className="py-2.5 px-3 font-semibold">Гипотенуза (м)</th>
                        <th className="py-2.5 px-3 font-semibold text-emerald-300">
                          Заказываемая длина (м)
                        </th>
                        <th className="py-2.5 px-3 font-semibold">Листов на скат (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold">Всего листов (шт.)</th>
                        <th className="py-2.5 px-3 font-semibold text-sky-300">Общая длина (м)</th>
                        <th className="py-2.5 px-3 font-semibold text-amber-300">
                          Überlappung 4,8x20mm (шт.)
                        </th>
                        <th className="py-2.5 px-3 font-semibold text-emerald-300">
                          Koppelpfetten 4,8x35mm (шт.)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-white/5">
                        <td className="py-2.5 px-3 font-mono text-slate-300">
                          {roof.sheetLengthHypotenuse.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-emerald-400 font-mono text-sm">
                          {roof.orderLength.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-200">{roof.sheetsPerRoof}</td>
                        <td className="py-2.5 px-3 font-bold text-white">{roof.totalSheets}</td>
                        <td className="py-2.5 px-3 font-bold text-sky-300 font-mono">
                          {roof.totalLength.toFixed(2)} м
                        </td>
                        <td className="py-2.5 px-3 text-amber-300 font-mono font-semibold">
                          {roof.screws20}
                        </td>
                        <td className="py-2.5 px-3 text-emerald-300 font-mono font-semibold">
                          {roof.screws35}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* Grand Summary */}
          <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/40 border-l-4 border-l-emerald-400 rounded-xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-emerald-400 mb-3">ОБЩИЙ ИТОГ ПО ВСЕМ КРЫШАМ</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Всего заказываемая длина</span>
                <p className="text-lg font-bold text-white mt-0.5">{grandTotalLength.toFixed(2)} м</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Всего листов профнастила</span>
                <p className="text-lg font-bold text-white mt-0.5">{grandTotalSheets} шт.</p>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-lg border border-white/5">
                <span className="text-xs text-slate-400">Саморезы 4,8 x 20mm (нахлесты)</span>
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
