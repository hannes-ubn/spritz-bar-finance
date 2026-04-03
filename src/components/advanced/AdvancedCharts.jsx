import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend, ComposedChart, Line } from 'recharts';

export default function AdvancedCharts({ profilesData, pnl, activeTab }) {
  
  // Decide what to show for the utilization graph
  const curveToShow = ['MiDo', 'FrSa', 'So'].includes(activeTab) ? activeTab : 'FrSa';
  const displayData = profilesData[curveToShow];
  
  // Data for the Donut Chart (Costs vs Margin)
  const donutData = [
    { name: 'Wareneinsatz', value: pnl.monthlyWKS, fill: '#64748b' },
    { name: 'Personal (Var.)', value: pnl.personnelMonthly, fill: '#3b82f6' },
    { name: 'Sonst. Fixkosten', value: pnl.otherFixed, fill: '#ef4444' },
    { name: 'Netto-Profit', value: Math.max(0, pnl.netProfit), fill: '#10b981' } // Don't show negative in pie
  ];

  return (
    <div className="space-y-6">
      
      {/* Chart 1: Active Profile Utilization OR Gesamt view */}
      {activeTab === 'GESAMT' ? (
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="mb-6 flex justify-between items-end">
              <div>
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-green-700">Tagesumsatz vs. Var. Kosten (Woche)</h2>
                <p className="text-xs text-slate-500">Exemplarische 7-Tage-Woche</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-green-600 text-lg">
                  {new Intl.NumberFormat('de-DE', {style: 'currency', currency:'EUR', maximumFractionDigits: 0}).format(pnl.representativeWeek.reduce((sum, d) => sum + d.revenue, 0))}
                </span>
                <span className="text-slate-500 text-xs ml-1"> Wochen-Umsatz</span>
              </div>
            </div>
            <div className="h-40 w-full animate-in fade-in slide-in-from-bottom-2 duration-500">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={pnl.representativeWeek} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    formatter={(val, name) => [Math.round(val) + ' €', name === 'revenue' ? 'Tagesumsatz' : 'Var. Kosten']} 
                  />
                  <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} name="Tagesumsatz" />
                  <Line type="monotone" dataKey="totalVarCost" stroke="#ef4444" strokeWidth={3} name="Var. Kosten" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="mb-6 flex justify-between items-end">
              <div>
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider text-orange-600">Verkaufte Drinks pro Tag (Woche)</h2>
                <p className="text-xs text-slate-500">Exemplarische 7-Tage-Woche</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-orange-600 text-lg">
                  {new Intl.NumberFormat('de-DE').format(Math.round(pnl.representativeWeek.reduce((sum, d) => sum + d.drinks, 0)))}
                </span>
                <span className="text-slate-500 text-xs ml-1"> Wochen-Drinks</span>
              </div>
            </div>
            <div className="h-40 w-full animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pnl.representativeWeek} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    formatter={(val) => [Math.round(val), 'Verkaufte Drinks']} 
                  />
                  <Bar dataKey="drinks" fill="#ff6b00" radius={[4, 4, 0, 0]} name="Verkaufte Drinks" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 animate-in fade-in duration-300">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Stoßzeiten-Visualisierung ({curveToShow === 'MiDo' ? 'Mi-Do' : curveToShow === 'FrSa' ? 'Fr-Sa' : 'Sonntag'})
            </h2>
            <p className="text-sm text-slate-500">Verkaufte Drinks pro Stunde (Gauß-Kurve).</p>
          </div>
          <div className="text-right">
            <span className="font-bold text-brand-600 text-xl">{displayData.totalDrinks}</span>
            <span className="text-slate-500 text-sm ml-1">Drinks / Tag</span>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={displayData.hours} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorUtil" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff6b00" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#ff6b00" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(val, name) => [Math.round(val), name === 'drinksSold' ? 'Verk. Drinks / Stunde' : name]} 
              />
              <Area type="monotone" dataKey="drinksSold" stroke="#ff6b00" strokeWidth={3} fillOpacity={1} fill="url(#colorUtil)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Chart 2: Weekly Breakdown BarChart */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-sm font-bold text-slate-800 mb-4">Umsatzverteilung Wochentage</h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pnl.weeklyBreakdown} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748B'}} />
                <Tooltip cursor={{fill: '#f8fafc'}} formatter={(val) => [`${Math.round(val)} €`, 'Tagesumsatz']} />
                <Bar dataKey="revenuePerDay" fill="#cbd5e1" radius={[4, 4, 0, 0]}>
                  {pnl.weeklyBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.type === 'FrSa' ? '#ff6b00' : '#cbd5e1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Cost Donut Chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-sm font-bold text-slate-800 mb-4">Umsatz-Aufteilung (Monat)</h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%" cy="50%"
                  innerRadius={50} outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [`${Math.round(val)} €`, '']} />
                <Legend iconType="circle" wrapperStyle={{fontSize: '11px', color: '#64748b'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
