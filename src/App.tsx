import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { WallConstructor } from './components/WallConstructor';
import { RoofConstructor } from './components/RoofConstructor';
import { HaubeConstructor } from './components/HaubeConstructor';
import { SockelConstructor } from './components/SockelConstructor';
import { FassadeConstructor } from './components/FassadeConstructor';
import { GrandSummary } from './components/GrandSummary';
import { exportAllToExcel } from './utils/excelExport';
import {
  ActiveTab,
  WallInputData,
  WallCalculatedData,
  RoofInputData,
  RoofCalculatedData,
  HaubeInputData,
  HaubeCalculatedData,
  SockelInputData,
  SockelCalculatedData,
  FassadeInputData,
  FassadeCalculatedData,
} from './types';
import { Menu, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('wall');
  const [isExporting, setIsExporting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 1. Walls State
  const [wallInputs, setWallInputs] = useState<WallInputData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_walls');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: `wall_${Date.now()}_1`,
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
    ];
  });

  const [calculatedWalls, setCalculatedWalls] = useState<WallCalculatedData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_results');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // 2. Roofs State
  const [roofInputs, setRoofInputs] = useState<RoofInputData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_roofs');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: `roof_${Date.now()}_1`,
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
    ];
  });

  const [calculatedRoofs, setCalculatedRoofs] = useState<RoofCalculatedData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_roof_results');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // 3. Ortganghaube State
  const [haubeInputs, setHaubeInputs] = useState<HaubeInputData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_haubes');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: `haube_${Date.now()}_1`,
        type: 'Ortganghaube A - Typ 1',
        selectedRoofId: '',
        length: '4.00',
        overlap: '210',
        screwStep: '1.00',
      },
    ];
  });

  const [calculatedHaubes, setCalculatedHaubes] = useState<HaubeCalculatedData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_haube_results');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // 4. Sockel State
  const [sockelInputs, setSockelInputs] = useState<SockelInputData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_sockels');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: `sockel_${Date.now()}_1`,
        name: 'Цоколь #1',
        perimeter: '48.00',
        profileLength: '2.50',
        overlapMm: '50',
        cornerCount: '4',
        fastenerStep: '0.50',
        count: '1',
      },
    ];
  });

  const [calculatedSockels, setCalculatedSockels] = useState<SockelCalculatedData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_sockel_results');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // 5. Fassade State
  const [fassadeInputs, setFassadeInputs] = useState<FassadeInputData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_fassades');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: `fassade_${Date.now()}_1`,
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
    ];
  });

  const [calculatedFassades, setCalculatedFassades] = useState<FassadeCalculatedData[]>(() => {
    try {
      const saved = localStorage.getItem('trapezblech_fassade_results');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // LocalStorage sync
  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_walls', JSON.stringify(wallInputs));
    } catch (e) {
      console.error(e);
    }
  }, [wallInputs]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_results', JSON.stringify(calculatedWalls));
    } catch (e) {
      console.error(e);
    }
  }, [calculatedWalls]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_roofs', JSON.stringify(roofInputs));
    } catch (e) {
      console.error(e);
    }
  }, [roofInputs]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_roof_results', JSON.stringify(calculatedRoofs));
    } catch (e) {
      console.error(e);
    }
  }, [calculatedRoofs]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_haubes', JSON.stringify(haubeInputs));
    } catch (e) {
      console.error(e);
    }
  }, [haubeInputs]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_haube_results', JSON.stringify(calculatedHaubes));
    } catch (e) {
      console.error(e);
    }
  }, [calculatedHaubes]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_sockels', JSON.stringify(sockelInputs));
    } catch (e) {
      console.error(e);
    }
  }, [sockelInputs]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_sockel_results', JSON.stringify(calculatedSockels));
    } catch (e) {
      console.error(e);
    }
  }, [calculatedSockels]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_fassades', JSON.stringify(fassadeInputs));
    } catch (e) {
      console.error(e);
    }
  }, [fassadeInputs]);

  useEffect(() => {
    try {
      localStorage.setItem('trapezblech_fassade_results', JSON.stringify(calculatedFassades));
    } catch (e) {
      console.error(e);
    }
  }, [calculatedFassades]);

  // Master Excel Export
  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      await exportAllToExcel(
        calculatedWalls,
        calculatedRoofs,
        calculatedHaubes,
        calculatedSockels,
        calculatedFassades
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Ошибка при экспорте Excel';
      alert(message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row antialiased selection:bg-sky-500/30 selection:text-sky-200">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-slate-900/90 border-b border-white/10 sticky top-0 z-50 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-sky-500/20">
            TB
          </div>
          <span className="font-bold text-white">Trapezblech Rechner</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-15 z-40 bg-slate-950/95 backdrop-blur-2xl p-6 overflow-y-auto">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setActiveTab(tab);
              setMobileMenuOpen(false);
            }}
            wallCount={calculatedWalls.length}
            roofCount={calculatedRoofs.length}
            haubeCount={calculatedHaubes.length}
            sockelCount={calculatedSockels.length}
            fassadeCount={calculatedFassades.length}
            onExportExcel={() => {
              handleExportExcel();
              setMobileMenuOpen(false);
            }}
            isExporting={isExporting}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 shrink-0">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          wallCount={calculatedWalls.length}
          roofCount={calculatedRoofs.length}
          haubeCount={calculatedHaubes.length}
          sockelCount={calculatedSockels.length}
          fassadeCount={calculatedFassades.length}
          onExportExcel={handleExportExcel}
          isExporting={isExporting}
        />
      </div>

      {/* Main Workspace Area */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
        {activeTab === 'wall' && (
          <WallConstructor
            wallInputs={wallInputs}
            setWallInputs={setWallInputs}
            calculatedWalls={calculatedWalls}
            setCalculatedWalls={setCalculatedWalls}
            onExportExcel={handleExportExcel}
            isExporting={isExporting}
          />
        )}

        {activeTab === 'roof' && (
          <RoofConstructor
            roofInputs={roofInputs}
            setRoofInputs={setRoofInputs}
            calculatedRoofs={calculatedRoofs}
            setCalculatedRoofs={setCalculatedRoofs}
            onExportExcel={handleExportExcel}
            isExporting={isExporting}
          />
        )}

        {activeTab === 'haube' && (
          <HaubeConstructor
            haubeInputs={haubeInputs}
            setHaubeInputs={setHaubeInputs}
            calculatedHaubes={calculatedHaubes}
            setCalculatedHaubes={setCalculatedHaubes}
            calculatedRoofs={calculatedRoofs}
            onExportExcel={handleExportExcel}
            isExporting={isExporting}
          />
        )}

        {activeTab === 'sockel' && (
          <SockelConstructor
            sockelInputs={sockelInputs}
            setSockelInputs={setSockelInputs}
            calculatedSockels={calculatedSockels}
            setCalculatedSockels={setCalculatedSockels}
            onExportExcel={handleExportExcel}
            isExporting={isExporting}
          />
        )}

        {activeTab === 'fassade' && (
          <FassadeConstructor
            fassadeInputs={fassadeInputs}
            setFassadeInputs={setFassadeInputs}
            calculatedFassades={calculatedFassades}
            setCalculatedFassades={setCalculatedFassades}
            onExportExcel={handleExportExcel}
            isExporting={isExporting}
          />
        )}

        {activeTab === 'summary' && (
          <GrandSummary
            walls={calculatedWalls}
            roofs={calculatedRoofs}
            haubes={calculatedHaubes}
            sockels={calculatedSockels}
            fassades={calculatedFassades}
            setActiveTab={setActiveTab}
            onExportExcel={handleExportExcel}
            isExporting={isExporting}
          />
        )}
      </main>
    </div>
  );
}
