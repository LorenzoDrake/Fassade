import React from 'react';
import {
  Layers,
  Home,
  Ruler,
  Maximize2,
  Building,
  FileSpreadsheet,
  BarChart3,
} from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  wallCount: number;
  roofCount: number;
  haubeCount: number;
  sockelCount: number;
  fassadeCount: number;
  onExportExcel: () => void;
  isExporting: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  wallCount,
  roofCount,
  haubeCount,
  sockelCount,
  fassadeCount,
  onExportExcel,
  isExporting,
}) => {
  const navItems: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badgeCount?: number;
  }[] = [
    {
      id: 'wall',
      label: 'Конструктор Стен',
      icon: <Layers className="w-4 h-4 text-sky-400" />,
      badgeCount: wallCount,
    },
    {
      id: 'roof',
      label: 'Конструктор Крыш',
      icon: <Home className="w-4 h-4 text-emerald-400" />,
      badgeCount: roofCount,
    },
    {
      id: 'haube',
      label: 'Конструктор Ortganghaube',
      icon: <Ruler className="w-4 h-4 text-amber-400" />,
      badgeCount: haubeCount,
    },
    {
      id: 'sockel',
      label: 'Конструктор Sockelprofil',
      icon: <Maximize2 className="w-4 h-4 text-purple-400" />,
      badgeCount: sockelCount,
    },
    {
      id: 'fassade',
      label: 'Конструктор Fassade',
      icon: <Building className="w-4 h-4 text-indigo-400" />,
      badgeCount: fassadeCount,
    },
    {
      id: 'summary',
      label: 'Сводный отчет проекта',
      icon: <BarChart3 className="w-4 h-4 text-cyan-400" />,
    },
  ];

  return (
    <aside className="w-64 bg-slate-900/90 backdrop-blur-xl border-r border-white/10 p-5 flex flex-col fixed top-0 bottom-0 left-0 z-40 shrink-0">
      {/* Brand Header */}
      <div className="mb-6 pl-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-sky-500/20">
            <span className="font-black text-white text-base">TB</span>
          </div>
          <div>
            <h2 className="text-lg font-bold bg-gradient-to-r from-white via-sky-100 to-sky-400 bg-clip-text text-transparent leading-tight">
              Trapezblech
            </h2>
            <p className="text-xs text-slate-400 font-medium">Инженерный калькулятор</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1.5 flex-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left ${
                isActive
                  ? 'bg-sky-500/20 text-sky-300 font-semibold border border-sky-500/40 shadow-sm shadow-sky-500/10'
                  : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-sky-500/30 text-sky-200 border border-sky-400/30">
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Excel Quick Export */}
      <div className="pt-4 border-t border-white/10 mt-auto">
        <button
          type="button"
          onClick={onExportExcel}
          disabled={isExporting}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-semibold shadow-lg shadow-emerald-700/25 transition-all duration-150 disabled:opacity-50"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{isExporting ? 'Создание Excel...' : 'Экспорт в Excel (.xlsx)'}</span>
        </button>
        <p className="text-[11px] text-slate-500 text-center mt-2">
          Сводный отчет со всеми листами
        </p>
      </div>
    </aside>
  );
};
