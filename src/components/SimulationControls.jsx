import { useState } from 'react';
import { Settings2, Wallet } from 'lucide-react';

export default function SimulationControls({ params, setParams, fixedCosts, setFixedCosts }) {
  const [activeTab, setActiveTab] = useState('auslastung'); // auslastung, kosten

  const updateParam = (key, value) => setParams(prev => ({ ...prev, [key]: Number(value) }));
  const updateFixedCost = (key, value) => setFixedCosts(prev => ({ ...prev, [key]: Number(value) }));

  // Helper for slider
  const SliderInput = ({ label, value, min, max, step, suffix, onChange }) => (
    <div className="mb-5">
      <div className="flex justify-between mb-2">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-sm font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
          {value}{suffix}
        </span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-500" 
      />
    </div>
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full overflow-hidden">
      <div className="flex border-b border-slate-100">
        <button 
          onClick={() => setActiveTab('auslastung')}
          className={`flex-1 py-4 text-sm font-semibold border-b-2 flex justify-center items-center gap-2 transition-colors
            ${activeTab === 'auslastung' ? 'border-brand-500 text-brand-600' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
        >
          <Settings2 size={16}/> Auslastung & Kurve
        </button>
        <button 
          onClick={() => setActiveTab('kosten')}
          className={`flex-1 py-4 text-sm font-semibold border-b-2 flex justify-center items-center gap-2 transition-colors
            ${activeTab === 'kosten' ? 'border-brand-500 text-brand-600' : 'border-transparent text-slate-500 hover:bg-slate-50'}`}
        >
          <Wallet size={16}/> Fixkosten Setup
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        {activeTab === 'auslastung' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-4">Gauß-Kurven Modellierung</h3>
            <SliderInput label="Auslastung am Peak" value={Math.round(params.maxCapacity * 100)} min={10} max={150} step={5} suffix="%" onChange={v => updateParam('maxCapacity', v / 100)} />
            <SliderInput label="Peak-Uhrzeit (Glockenspitze)" value={params.peakHour} min={16} max={25} step={0.5} suffix=" Uhr" onChange={v => updateParam('peakHour', v)} />
            <SliderInput label="Breite des Ansturms (Std.)" value={params.stdDev} min={1} max={6} step={0.1} suffix=" h" onChange={v => updateParam('stdDev', v)} />
            
            <hr className="my-6 border-slate-100"/>
            
            <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-4">Kapazität & Verhalten</h3>
            <SliderInput label="Sitzplätze (max. gleichzeitig)" value={params.seats} min={20} max={120} step={1} suffix=" Plätze" onChange={v => updateParam('seats', v)} />
            <SliderInput label="Turnover pro Stunde (Tischwechsel)" value={params.turnoverRate} min={0.5} max={3.0} step={0.1} suffix="x" onChange={v => updateParam('turnoverRate', v)} />
            <SliderInput label="Drinks pro Gast (pro Sitzung)" value={params.drinksPerGuest} min={1.0} max={5.0} step={0.1} suffix=" Drinks" onChange={v => updateParam('drinksPerGuest', v)} />
            
            <hr className="my-6 border-slate-100"/>
            <SliderInput label="Betriebstage pro Monat" value={params.operatingDaysPerMonth} min={10} max={31} step={1} suffix=" Tage" onChange={v => updateParam('operatingDaysPerMonth', v)} />
          </div>
        )}

        {activeTab === 'kosten' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-4">
            <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-4">Miete & Personal</h3>
            
            <div className="flex gap-4">
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">Miete warm (€)</label>
                <input type="number" value={fixedCosts.rent} onChange={e => updateFixedCost('rent', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-shadow" />
              </div>
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">Personal (Fix) (€)</label>
                <input type="number" value={fixedCosts.personnel} onChange={e => updateFixedCost('personnel', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-shadow" />
              </div>
            </div>

            <div className="flex gap-4">
               <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">Unternehmerlohn (€)</label>
                <input type="number" value={fixedCosts.ownerSalary} onChange={e => updateFixedCost('ownerSalary', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-shadow" />
              </div>
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">Strom & Energie (€)</label>
                <input type="number" value={fixedCosts.electricity} onChange={e => updateFixedCost('electricity', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-shadow" />
              </div>
            </div>

            <hr className="my-4 border-slate-100"/>
            <h3 className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-4">Sonstiges (€)</h3>
            
            <div className="flex gap-4">
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">GEMA</label>
                <input type="number" value={fixedCosts.gema} onChange={e => updateFixedCost('gema', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">Marketing</label>
                <input type="number" value={fixedCosts.marketing} onChange={e => updateFixedCost('marketing', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            
             <div className="flex gap-4">
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">Versicherungen</label>
                <input type="number" value={fixedCosts.insurance} onChange={e => updateFixedCost('insurance', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex-1 space-y-1">
                <label className="text-xs font-semibold text-slate-500">Sonstiges</label>
                <input type="number" value={fixedCosts.other} onChange={e => updateFixedCost('other', e.target.value)} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center">
              <span className="font-semibold text-slate-600">Summe Fixkosten:</span>
              <span className="font-bold text-lg text-slate-800">
                {new Intl.NumberFormat('de-DE', {style: 'currency', currency:'EUR'}).format(Object.values(fixedCosts).reduce((a,b)=>a+b,0))}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
