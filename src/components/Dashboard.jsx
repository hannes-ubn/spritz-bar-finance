import { useState, useMemo } from 'react';
import { generateDailyCurve, calculateMonthlyProfit, AVG_DECKUNGSBEITRAG } from '../utils/calculations';
import SimulationControls from './SimulationControls';
import FinancialCharts from './FinancialCharts';
import { TrendingUp, Users, Euro, Activity, GlassWater } from 'lucide-react';

export default function Dashboard() {
  const [fixedCosts, setFixedCosts] = useState({
    rent: 4500, electricity: 500, personnel: 6252, gema: 150,
    insurance: 200, marketing: 300, other: 200, ownerSalary: 2770,
  });

  const [simParams, setSimParams] = useState({
    seats: 55,
    openHour: 15,
    closeHour: 24,
    peakHour: 21,    // 9 PM peak
    stdDev: 2.5,     // curve width
    maxCapacity: 0.9,  // 90% full at peak
    turnoverRate: 1.5, // 1.5 waves per hour
    drinksPerGuest: 2.0, // drinks per guest per seating
    operatingDaysPerMonth: 20 
  });

  // Derived metrics
  const dailyData = useMemo(() => {
    return generateDailyCurve(
      simParams.openHour, simParams.closeHour, simParams.peakHour, 
      simParams.stdDev, simParams.maxCapacity, simParams.seats, 
      simParams.turnoverRate, simParams.drinksPerGuest
    );
  }, [simParams]);

  const monthlyDrinks = dailyData.totalDrinks * simParams.operatingDaysPerMonth;
  const pnl = calculateMonthlyProfit(monthlyDrinks, fixedCosts);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <p className="text-sm text-slate-500 font-medium">Umsatz pro Monat</p>
            <div className="p-2 bg-brand-50 text-brand-500 rounded-lg"><TrendingUp size={20}/></div>
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-4 tracking-tight">
            {new Intl.NumberFormat('de-DE', {style: 'currency', currency:'EUR', maximumFractionDigits: 0}).format(pnl.totalRevenue)}
          </p>
          <p className="text-xs text-slate-400 mt-1">Aus {monthFormat(monthlyDrinks)} Drinks</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <p className="text-sm text-slate-500 font-medium">Fixkosten (+ Lohn)</p>
            <div className="p-2 bg-red-50 text-red-500 rounded-lg"><Euro size={20}/></div>
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-4 tracking-tight">
            {new Intl.NumberFormat('de-DE', {style: 'currency', currency:'EUR', maximumFractionDigits: 0}).format(pnl.totalFixedCosts)}
          </p>
          <p className="text-xs text-slate-400 mt-1">Basis für Break-Even</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between relative z-10">
            <p className="text-sm text-slate-500 font-medium">Erwarteter Profit</p>
            <div className={`p-2 rounded-lg ${pnl.netProfit >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
              <Activity size={20}/>
            </div>
          </div>
          <p className={`text-3xl font-bold mt-4 tracking-tight relative z-10 ${pnl.netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {new Intl.NumberFormat('de-DE', {style: 'currency', currency:'EUR', maximumFractionDigits: 0}).format(pnl.netProfit)}
          </p>
          <p className="text-xs text-slate-400 mt-1 relative z-10">Nach allen Kosten</p>
          
          {pnl.netProfit >= 0 && (
            <div className="absolute -bottom-6 -right-6 text-emerald-500/10"><TrendingUp size={100}/></div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5 border border-slate-100 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <p className="text-sm text-slate-500 font-medium">Break-Even (Drinks)</p>
            <div className="p-2 bg-blue-50 text-blue-500 rounded-lg"><GlassWater size={20}/></div>
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-4 tracking-tight">
            {monthFormat(Math.round(pnl.breakEvenDrinks))} <span className="text-base font-normal text-slate-500"> / Monat</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">
            (ca. {Math.round(pnl.breakEvenDrinks / simParams.operatingDaysPerMonth)} Drinks / Tag)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <SimulationControls 
            params={simParams} setParams={setSimParams} 
            fixedCosts={fixedCosts} setFixedCosts={setFixedCosts} 
          />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <FinancialCharts dailyData={dailyData} pnl={pnl} simParams={simParams} />
        </div>
      </div>
    </div>
  );
}

function monthFormat(num) {
  return new Intl.NumberFormat('de-DE').format(num);
}
