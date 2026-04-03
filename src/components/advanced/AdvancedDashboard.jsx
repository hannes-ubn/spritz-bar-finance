import { useState, useMemo } from 'react';
import { generateAdvancedDailyCurve, calculateAdvancedMonthlyProfit } from '../../utils/advancedCalculations';
import AdvancedControls from './AdvancedControls';
import AdvancedCharts from './AdvancedCharts';
import { TrendingUp, Users, Euro, Activity, Info, GlassWater } from 'lucide-react';

export default function AdvancedDashboard() {
  const [pricing, setPricing] = useState({ price: 5.40, cost: 1.90 }); 
  
  const [personnel, setPersonnel] = useState({ 
    hourlyRate: 18.07, 
    hoursMiDo: 6, // 1 staff * 6h
    hoursFrSa: 24, // 2 staff * 12h
    hoursSo: 20 // 2 staff * 10h
  });
  
  const [profiles, setProfiles] = useState({
    MiDo: { openHour: 16, closeHour: 22, peakHour: 19, stdDev: 2.5, maxCapacity: 0.6, seats: 55, turnoverRate: 1.0, drinksPerGuest: 1.5 },
    FrSa: { openHour: 12, closeHour: 24, peakHour: 21, stdDev: 3.0, maxCapacity: 1.0, seats: 55, turnoverRate: 2.0, drinksPerGuest: 2.5 },
    So: { openHour: 12, closeHour: 22, peakHour: 16, stdDev: 3.5, maxCapacity: 0.8, seats: 55, turnoverRate: 1.5, drinksPerGuest: 2.0 }
  });
  
  const [fixedCosts, setFixedCosts] = useState({ 
    rent: 4500, electricity: 500, gema: 150, 
    insurance: 200, marketing: 300, other: 200, ownerSalary: 2770 
  });

  const [activeTab, setActiveTab] = useState('FrSa');
  
  // Track open detail overlays
  const [showDetails, setShowDetails] = useState(null); // 'revenue' | 'costs' | 'profit' | null

  // Derived metrics
  const profilesData = useMemo(() => {
    return {
      MiDo: generateAdvancedDailyCurve(profiles.MiDo, pricing),
      FrSa: generateAdvancedDailyCurve(profiles.FrSa, pricing),
      So: generateAdvancedDailyCurve(profiles.So, pricing)
    };
  }, [profiles, pricing]);

  const pnl = useMemo(() => {
    return calculateAdvancedMonthlyProfit(profilesData, fixedCosts, pricing, personnel);
  }, [profilesData, fixedCosts, pricing, personnel]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Drinks KPI (NEW) */}
        <div 
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 cursor-pointer hover:border-blue-300 transition-colors relative overflow-hidden"
          onClick={() => setShowDetails(showDetails === 'drinks' ? null : 'drinks')}
        >
          <div className="flex items-start justify-between relative z-10">
            <p className="text-sm text-slate-500 font-medium">Getränke (Monat)</p>
            <div className="p-2 bg-blue-50 text-blue-500 rounded-lg"><GlassWater size={20}/></div>
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-4 tracking-tight relative z-10">
            {new Intl.NumberFormat('de-DE').format(Math.round(pnl.monthlyDrinks))}
          </p>
          <div className="flex items-center gap-1 mt-1 text-xs text-blue-500 font-medium relative z-10">
            <Info size={12}/> Klick für Details
          </div>
          <div className="absolute -bottom-6 -right-6 text-blue-50/50 pointer-events-none z-0"><GlassWater size={100}/></div>

          {showDetails === 'drinks' && (
            <div className="absolute top-full left-0 mt-2 w-full z-20 bg-slate-800 text-white p-4 rounded-xl shadow-xl text-sm animate-in fade-in slide-in-from-top-2">
              <h4 className="font-bold border-b border-slate-600 pb-2 mb-2">Gesamte Drinks - Kalkulation</h4>
              <p className="text-xs text-slate-400 mb-3 font-mono bg-slate-900 p-2 rounded border border-slate-700">Formel: Summe(Tages-Drinks) × Wochen pro Monat (ca. 4,33)</p>
              <div className="flex justify-between mb-1"><span>Mi-Do ({pnl.daysInMonth['MiDo'].toFixed(2)} Tage/M):</span> <span className="font-mono">{Math.round(pnl.weeklyBreakdown.find(w => w.type==='MiDo').drinksPerDay * pnl.daysInMonth['MiDo'])}</span></div>
              <div className="flex justify-between mb-1"><span>Fr-Sa ({pnl.daysInMonth['FrSa'].toFixed(2)} Tage/M):</span> <span className="font-mono">{Math.round(pnl.weeklyBreakdown.find(w => w.type==='FrSa').drinksPerDay * pnl.daysInMonth['FrSa'])}</span></div>
              <div className="flex justify-between mb-1"><span>Sonn ({pnl.daysInMonth['So'].toFixed(2)} Tage/M):</span> <span className="font-mono">{Math.round(pnl.weeklyBreakdown.find(w => w.type==='So').drinksPerDay * pnl.daysInMonth['So'])}</span></div>
              <div className="flex justify-between border-t border-slate-600 pt-1 mt-1 font-semibold text-blue-300">
                <span>= Gesamt:</span> <span className="font-mono">{Math.round(pnl.monthlyDrinks)} Drinks</span>
              </div>
            </div>
          )}
        </div>

        {/* Revenue KPI */}
        <div 
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 cursor-pointer hover:border-brand-300 transition-colors relative"
          onClick={() => setShowDetails(showDetails === 'revenue' ? null : 'revenue')}
        >
          <div className="flex items-start justify-between">
            <p className="text-sm text-slate-500 font-medium">Umsatz pro Monat</p>
            <div className="p-2 bg-brand-50 text-brand-500 rounded-lg"><TrendingUp size={20}/></div>
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-4 tracking-tight">
            {formatCurrency(pnl.monthlyRevenue)}
          </p>
          <div className="flex items-center gap-1 mt-1 text-xs text-brand-500 font-medium">
            <Info size={12}/> Klick für Details
          </div>
          
          {showDetails === 'revenue' && (
            <div className="absolute top-full left-0 mt-2 w-full z-20 bg-slate-800 text-white p-4 rounded-xl shadow-xl text-sm animate-in fade-in slide-in-from-top-2">
              <h4 className="font-bold border-b border-slate-600 pb-2 mb-2">Umsatz-Kalkulation</h4>
              <p className="text-xs text-slate-400 mb-3 font-mono bg-slate-900 p-2 rounded border border-slate-700">Formel: Summe aller Drinks (Monat) × Ø Drink Preis</p>
              <div className="flex justify-between mb-1"><span>Getränke gesamt:</span> <span className="font-mono">{new Intl.NumberFormat('de-DE').format(pnl.monthlyDrinks)} Drinks</span></div>
              <div className="flex justify-between mb-1"><span>× Ø Preis pro Drink:</span> <span className="font-mono">{formatCurrency(pricing.price)}</span></div>
              <div className="flex justify-between border-t border-slate-600 pt-1 mt-1 font-semibold text-brand-300">
                <span>= Gesamtumsatz:</span> <span className="font-mono">{formatCurrency(pnl.monthlyRevenue)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Costs KPI */}
        <div 
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 cursor-pointer hover:border-red-300 transition-colors relative"
          onClick={() => setShowDetails(showDetails === 'costs' ? null : 'costs')}
        >
          <div className="flex items-start justify-between">
            <p className="text-sm text-slate-500 font-medium">Kosten gesamt (Monat)</p>
            <div className="p-2 bg-red-50 text-red-500 rounded-lg"><Euro size={20}/></div>
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-4 tracking-tight">
            {formatCurrency(pnl.totalFixedCosts + pnl.monthlyWKS)}
          </p>
          <div className="flex items-center gap-1 mt-1 text-xs text-red-500 font-medium">
            <Info size={12}/> Klick für Details
          </div>

          {showDetails === 'costs' && (
            <div className="absolute top-full left-0 mt-2 w-full z-20 bg-slate-800 text-white p-4 rounded-xl shadow-xl text-sm animate-in fade-in slide-in-from-top-2">
              <h4 className="font-bold border-b border-slate-600 pb-2 mb-2">Kosten-Kalkulation</h4>
              <p className="text-xs text-slate-400 mb-3 font-mono bg-slate-900 p-2 rounded border border-slate-700 max-h-32 overflow-y-auto">
                <span className="block mb-1 font-bold text-slate-300">Formeln:</span>
                1. Wareneinsatz = Monatliche Drinks × {formatCurrency(pricing.cost)}<br/>
                2. Personal = (Std MiDo×{pnl.daysInMonth['MiDo'].toFixed(2)} + Std FrSa×{pnl.daysInMonth['FrSa'].toFixed(2)} + Std So×{pnl.daysInMonth['So'].toFixed(2)}) × Lohn<br/>
                3. Fixkosten = Miete + Strom + GEMA + ...
              </p>
              <div className="flex justify-between mb-1"><span>Wareneinsatz:</span> <span className="font-mono">{formatCurrency(pnl.monthlyWKS)}</span></div>
              <div className="flex justify-between mb-1"><span>Personal (Monat):</span> <span className="font-mono">{formatCurrency(pnl.personnelMonthly)}</span></div>
              <div className="flex justify-between mb-1"><span>Starre Fixkosten:</span> <span className="font-mono">{formatCurrency(pnl.otherFixed)}</span></div>
              <div className="flex justify-between border-t border-slate-600 pt-1 mt-1 font-semibold text-red-300">
                <span>= Gesamtkosten:</span> <span className="font-mono">{formatCurrency(pnl.totalFixedCosts + pnl.monthlyWKS)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Profit KPI */}
        <div 
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 cursor-pointer hover:border-emerald-300 transition-colors relative overflow-hidden"
          onClick={() => setShowDetails(showDetails === 'profit' ? null : 'profit')}
        >
          <div className="flex items-start justify-between relative z-10">
            <p className="text-sm text-slate-500 font-medium">Netto-Profit</p>
            <div className={`p-2 rounded-lg ${pnl.netProfit >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
              <Activity size={20}/>
            </div>
          </div>
          <p className={`text-3xl font-bold mt-4 tracking-tight relative z-10 ${pnl.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {formatCurrency(pnl.netProfit)}
          </p>
          <div className={`flex items-center gap-1 mt-1 text-xs font-medium relative z-10 ${pnl.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            <Info size={12}/> Klick für Details
          </div>

          {pnl.netProfit >= 0 && <div className="absolute -bottom-6 -right-6 text-emerald-500/10 pointer-events-none z-0"><TrendingUp size={100}/></div>}

          {showDetails === 'profit' && (
            <div className="absolute top-full left-0 mt-2 w-full z-20 bg-slate-800 text-white p-4 rounded-xl shadow-xl text-sm animate-in fade-in slide-in-from-top-2">
              <h4 className="font-bold border-b border-slate-600 pb-2 mb-2">Ergebnis-Kalkulation</h4>
              <p className="text-xs text-slate-400 mb-3 font-mono bg-slate-900 p-2 rounded border border-slate-700">Formel: Gesamtumsatz - Gesamtkosten</p>
              <div className="flex justify-between mb-1 text-brand-300"><span>+ Umsatz:</span> <span className="font-mono">{formatCurrency(pnl.monthlyRevenue)}</span></div>
              <div className="flex justify-between mb-1 text-red-300"><span>- Alle Kosten:</span> <span className="font-mono">{formatCurrency(pnl.totalFixedCosts + pnl.monthlyWKS)}</span></div>
              <div className="flex justify-between border-t border-slate-600 pt-1 mt-1 font-semibold text-emerald-300">
                <span>= Profit:</span> <span className="font-mono">{formatCurrency(pnl.netProfit)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <AdvancedControls 
            profiles={profiles} setProfiles={setProfiles}
            pricing={pricing} setPricing={setPricing}
            personnel={personnel} setPersonnel={setPersonnel}
            fixedCosts={fixedCosts} setFixedCosts={setFixedCosts}
            activeTab={activeTab} setActiveTab={setActiveTab}
            pnl={pnl}
          />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <AdvancedCharts 
            profilesData={profilesData} 
            pnl={pnl} 
            activeTab={activeTab} 
          />
        </div>
      </div>
    </div>
  );
}

function formatCurrency(num) {
  return new Intl.NumberFormat('de-DE', {style: 'currency', currency:'EUR', maximumFractionDigits: 0}).format(num);
}
