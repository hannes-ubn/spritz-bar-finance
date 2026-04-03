import { Settings2, Wallet, Users, PiggyBank } from 'lucide-react';

export default function AdvancedControls({ 
  profiles, setProfiles, 
  pricing, setPricing, 
  personnel, setPersonnel, 
  fixedCosts, setFixedCosts,
  activeTab, setActiveTab, pnl
}) {
  const updateProfile = (key, value) => {
    setProfiles(prev => ({
      ...prev,
      [activeTab]: { ...prev[activeTab], [key]: Number(value) }
    }));
  };

  const SliderInput = ({ label, value, min, max, step, suffix, onChange, annotation }) => (
    <div className="mb-5">
      <div className="flex justify-between mb-2">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <div className="flex items-center gap-2">
          {annotation && <span className="text-xs text-slate-400">{annotation}</span>}
          <span className="text-sm font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
            {value}{suffix}
          </span>
        </div>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-500" 
      />
    </div>
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[700px] overflow-hidden">
      {/* Top Tabs */}
      <div className="flex flex-wrap border-b border-slate-100 bg-slate-50">
        <button onClick={() => setActiveTab('MiDo')} className={`flex-1 py-3 text-xs font-bold uppercase transition-colors ${activeTab === 'MiDo' ? 'bg-white text-brand-600 border-t-2 border-brand-500' : 'text-slate-500 hover:bg-slate-100'}`}>Mi - Do</button>
        <button onClick={() => setActiveTab('FrSa')} className={`flex-1 py-3 text-xs font-bold uppercase transition-colors ${activeTab === 'FrSa' ? 'bg-white text-brand-600 border-t-2 border-brand-500' : 'text-slate-500 hover:bg-slate-100'}`}>Fr - Sa</button>
        <button onClick={() => setActiveTab('So')} className={`flex-1 py-3 text-xs font-bold uppercase transition-colors ${activeTab === 'So' ? 'bg-white text-brand-600 border-t-2 border-brand-500' : 'text-slate-500 hover:bg-slate-100'}`}>Sonn</button>
        <button onClick={() => setActiveTab('GESAMT')} className={`flex-1 py-3 text-xs font-bold uppercase border-l border-slate-200 transition-colors ${activeTab === 'GESAMT' ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-200'}`}>Gesamt</button>
      </div>
      <div className="flex flex-wrap border-b border-slate-200 bg-slate-50">
        <button onClick={() => setActiveTab('personnel')} className={`flex-1 py-2 text-xs font-bold transition-colors flex items-center justify-center gap-1 ${activeTab === 'personnel' ? 'bg-white text-blue-600 border-t-2 border-blue-500' : 'text-slate-500 hover:bg-slate-100'}`}><Users size={14}/> Personal</button>
        <button onClick={() => setActiveTab('finance')} className={`flex-1 py-2 text-xs font-bold transition-colors flex items-center justify-center gap-1 ${activeTab === 'finance' ? 'bg-white text-red-600 border-t-2 border-red-500' : 'text-slate-500 hover:bg-slate-100'}`}><PiggyBank size={14}/> Finanzen</button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        
        {/* DAY PROFILE CONTROLS */}
        {['MiDo', 'FrSa', 'So'].includes(activeTab) && (
          <div className="animate-in fade-in duration-300">
            <h3 className="text-lg font-bold text-slate-800 mb-1">{activeTab === 'MiDo' ? 'Mittwoch & Donnerstag' : activeTab === 'FrSa' ? 'Freitag & Samstag' : 'Sonntag'} Profile</h3>
            <p className="text-xs text-slate-500 mb-5">Passe die Gastsituation für diese Tage an.</p>
            
            <SliderInput label="Auslastung am Peak" value={Math.round(profiles[activeTab].maxCapacity * 100)} min={10} max={150} step={5} suffix="%" onChange={v => updateProfile('maxCapacity', v / 100)} />
            <SliderInput label="Peak-Uhrzeit" value={profiles[activeTab].peakHour} min={12} max={25} step={0.5} suffix=" Uhr" onChange={v => updateProfile('peakHour', v)} />
            <SliderInput label="Breite des Ansturms" value={profiles[activeTab].stdDev} min={1} max={6} step={0.1} suffix=" h" onChange={v => updateProfile('stdDev', v)} />
            
            <hr className="my-6 border-slate-100"/>
            
            <SliderInput label="Sitzplätze (Anzahl bei 100% Auslastung)" value={profiles[activeTab].seats} min={20} max={120} step={1} suffix=" Plätze" onChange={v => updateProfile('seats', v)} />
            <SliderInput label="Turnover pro Stunde" value={profiles[activeTab].turnoverRate} min={0.5} max={3.0} step={0.1} suffix="x" onChange={v => updateProfile('turnoverRate', v)} />
            <SliderInput label="Drinks pro Gast" value={profiles[activeTab].drinksPerGuest} min={1.0} max={5.0} step={0.1} suffix=" Dr." onChange={v => updateProfile('drinksPerGuest', v)} />

            <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
              <span className="font-bold text-slate-800">Formel (Drinks pro Stunde):</span><br/>
              Sitzplätze × Auslastung(%) × Turnover × Drinks/Gast
            </div>
          </div>
        )}

        {/* MONTHLY OVERVIEW MSG */}
        {activeTab === 'GESAMT' && (
          <div className="animate-in fade-in duration-300 flex flex-col items-center justify-center h-full text-center p-6 pb-20">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Gesamtübersicht</h3>
            <p className="text-sm text-slate-500">Du hast den Tab für die Monats/Wochen-Vogelperspektive gewählt. In den Charts rechts siehst du nun den Gesamtverlauf!</p>
          </div>
        )}

        {/* PERSONNEL CONTROLS */}
        {activeTab === 'personnel' && (
               <div className="animate-in fade-in duration-300 space-y-5">
            <h3 className="text-lg font-bold text-slate-800 mb-1">Personalplanung (Variabel)</h3>
            <p className="text-xs text-slate-500 mb-5">Wieviel Zusatz-Arbeitsstunden brauchst du pro Schicht an diesen Tagen?</p>
            
             <SliderInput 
                label="Zusatz-Stunden (Mi-Do Schicht)" 
                value={personnel.hoursMiDo} min={0} max={20} step={1} suffix=" h" 
                annotation={`× 8,67 Tage/Monat = ${Math.round(personnel.hoursMiDo * personnel.hourlyRate * pnl.daysInMonth['MiDo'])} €/M`}
                onChange={v => setPersonnel(p => ({...p, hoursMiDo: Number(v)}))} 
             />
             <SliderInput 
                label="Zusatz-Stunden (Fr-Sa Schicht)" 
                value={personnel.hoursFrSa} min={0} max={50} step={1} suffix=" h" 
                annotation={`× 8,67 Tage/Monat = ${Math.round(personnel.hoursFrSa * personnel.hourlyRate * pnl.daysInMonth['FrSa'])} €/M`}
                onChange={v => setPersonnel(p => ({...p, hoursFrSa: Number(v)}))} 
             />
             <SliderInput 
                label="Zusatz-Stunden (So Schicht)" 
                value={personnel.hoursSo} min={0} max={30} step={1} suffix=" h" 
                annotation={`× 4,33 Tage/Monat = ${Math.round(personnel.hoursSo * personnel.hourlyRate * pnl.daysInMonth['So'])} €/M`}
                onChange={v => setPersonnel(p => ({...p, hoursSo: Number(v)}))} 
             />
             
             <hr className="my-6 border-slate-100"/>
             
             <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Stundenlohn (inkl. Lohnnebenkosten)</label>
                <div className="flex items-center">
                  <input type="number" step="any" value={personnel.hourlyRate} onChange={e => setPersonnel(p => ({...p, hourlyRate: Number(e.target.value)}))} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                  <span className="ml-2 font-bold text-slate-600">€/h</span>
                </div>
              </div>
          </div>
        )}

        {/* FINANCE CONTROLS */}
        {activeTab === 'finance' && (
          <div className="animate-in fade-in duration-300 space-y-5">
             <h3 className="text-lg font-bold text-slate-800 mb-1">Margen & Fixkosten</h3>
             <p className="text-xs text-slate-500 mb-5">Passe den Deckungsbeitrag pro Drink und feste Ausgaben an.</p>
             
             <div className="flex gap-4">
               <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Ø Drink Preis (€)</label>
                  <input type="number" step="any" value={pricing.price} onChange={e => setPricing(p => ({...p, price: Number(e.target.value)}))} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2" />
               </div>
               <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Ø Wareneinsatz (€)</label>
                  <input type="number" step="any" value={pricing.cost} onChange={e => setPricing(p => ({...p, cost: Number(e.target.value)}))} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2" />
               </div>
             </div>

             <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm border border-emerald-100">
               <strong>Ø Deckungsbeitrag:</strong> {(pricing.price - pricing.cost).toFixed(2)} € pro Drink
             </div>
             
             <hr className="my-4 border-slate-100"/>

             {/* Fix costs simple loop */}
             <div className="space-y-3">
               {[
                 {key: 'rent', label: 'Miete'}, {key: 'ownerSalary', label: 'Unternehmerlohn'},
                 {key: 'electricity', label: 'Strom'}, {key: 'marketing', label: 'Marketing'},
                 {key: 'gema', label: 'GEMA'}, {key: 'insurance', label: 'Versicherung'}, {key: 'other', label: 'Sonstiges'}
               ].map(i => (
                 <div key={i.key} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <label className="text-xs font-medium text-slate-600 w-1/2">{i.label}</label>
                    <input type="number" step="any" value={fixedCosts[i.key]} onChange={e => setFixedCosts(f => ({...f, [i.key]: Number(e.target.value)}))} 
                      className="w-1/2 bg-white border border-slate-200 rounded px-2 py-1 text-sm text-right" />
                 </div>
               ))}
             </div>
          </div>
        )}

      </div>
    </div>
  );
}
