import { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, 
  AreaChart, Area, CartesianGrid, ReferenceLine
} from 'recharts';

export default function FinancialCharts({ dailyData, pnl, simParams }) {
  // Compute monthly projection array for cost vs revenue area chart
  const monthlyProjectionData = useMemo(() => {
    const days = simParams.operatingDaysPerMonth;
    const data = [];
    let accDrinks = 0;
    
    // We sample every 2 days to build a smooth curve
    for (let i = 1; i <= days; i += 1) {
      accDrinks += dailyData.totalDrinks;
      const accDB = accDrinks * 3.09; // avg DB
      const costBasis = pnl.totalFixedCosts; // fixed cost is flat
      
      data.push({
        day: `Tag ${i}`,
        profit: accDB - costBasis,
        kosten: costBasis,
        erloes: accDB, // Deckungsbeitrag gesammelt
      });
    }
    return data;
  }, [dailyData, pnl, simParams]);

  const CustomTooltip1 = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-lg text-sm">
          <p className="font-semibold text-slate-700 mb-1">{payload[0].payload.time} Uhr</p>
          <p className="text-brand-600">Auslastung: {Math.round(payload[0].payload.utilizationPercent)}%</p>
          <p className="text-slate-600">Gäste: {payload[0].payload.guestsServed}</p>
          <p className="text-slate-600">Verkaufte Drinks: {payload[0].payload.drinksSold}</p>
        </div>
      );
    }
    return null;
  };

  const CustomTooltip2 = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-lg text-sm">
          <p className="font-semibold text-slate-700 mb-1">{p.day}</p>
          <p className="text-red-500">Fixkosten: {Math.round(p.kosten)} €</p>
          <p className="text-emerald-500">Ges. DB: {Math.round(p.erloes)} €</p>
          <p className={`font-bold mt-1 ${p.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            Netto: {Math.round(p.profit)} €
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* Chart 1: Daily Utilization (Google Popular Times Style) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Stoßzeiten-Visualisierung (Populare Zeiten)</h2>
          <p className="text-sm text-slate-500">Projizierte Tagesauslastung an einem aktiven Tag (Gauß-Kurve). Ø {dailyData.totalDrinks} Drinks/Tag.</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyData.hours} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
              <RechartsTooltip content={<CustomTooltip1 />} cursor={{fill: '#f1f5f9'}} />
              <Bar 
                dataKey="utilizationPercent" 
                fill="#ff6b00" 
                radius={[4, 4, 0, 0]}
                activeBar={{ fill: '#e65c00' }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Profitability / Break Even */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Monatliche Profitkurve (Break-Even Ansicht)</h2>
          <p className="text-sm text-slate-500">Wann im Monat decken die angesammelten Deckungsbeiträge die Fixkosten?</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyProjectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorErloes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorKosten" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} minTickGap={30} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
              <RechartsTooltip content={<CustomTooltip2 />} />
              <ReferenceLine y={pnl.totalFixedCosts} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: 'Fixkosten', fill: '#ef4444', fontSize: 12 }} />
              <Area type="monotone" dataKey="kosten" stroke="#ef4444" fillOpacity={1} fill="url(#colorKosten)" />
              <Area type="monotone" dataKey="erloes" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorErloes)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
