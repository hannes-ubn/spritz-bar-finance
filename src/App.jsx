import { useState } from 'react'
import Dashboard from './components/Dashboard'
import AdvancedDashboard from './components/advanced/AdvancedDashboard'
import { GlassWater, Sparkles } from 'lucide-react'

function App() {
  const [useAdvanced, setUseAdvanced] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-500 selection:text-white pb-20">
      <header className={`${useAdvanced ? 'bg-slate-900' : 'bg-gradient-to-r from-brand-600 to-brand-500'} text-white shadow-lg sticky top-0 z-50 transition-colors duration-500`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between py-4 px-6 md:px-8">
          
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${useAdvanced ? 'bg-brand-500' : 'bg-white/20'} backdrop-blur-sm shadow flex items-center justify-center border border-white/20`}>
              <GlassWater size={22} className="text-white"/>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">Spritz Bar Finance</h1>
              <p className={`${useAdvanced ? 'text-slate-400' : 'text-brand-100'} text-xs md:text-sm font-medium transition-colors`}>
                {useAdvanced ? 'Professionelles Mehr-Kurven Modell' : 'Interaktive Modellierung & Auslastungssimulation'}
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <div className="flex items-center bg-black/20 rounded-lg p-1">
            <button 
              onClick={() => setUseAdvanced(false)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${!useAdvanced ? 'bg-white text-slate-900 shadow-sm' : 'text-white/70 hover:text-white'}`}
            >
              Einfach
            </button>
            <button 
              onClick={() => setUseAdvanced(true)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all flex items-center gap-1 ${useAdvanced ? 'bg-brand-500 text-white shadow-sm' : 'text-white/70 hover:text-white'}`}
            >
              <Sparkles size={14}/> Erweitert
            </button>
          </div>

        </div>
      </header>
      
      <main className="max-w-7xl mx-auto p-4 md:p-8 animate-in fade-in duration-500">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {useAdvanced ? 'Pro Profiler' : 'Schnell-Dashboard'}
            </h2>
            <p className="text-slate-500 mt-1">
              {useAdvanced 
                ? 'Simuliere Wochentage isoliert, verwalte Personalstunden dynamisch und klicke auf KPIs für Rechenwege.' 
                : 'Simuliere pauschale Monats-Szenarien durch Anpassen der Auslastungs-Kurve und Fixkosten.'}
            </p>
          </div>
        </div>
        
        {useAdvanced ? <AdvancedDashboard /> : <Dashboard />}
      </main>
    </div>
  )
}

export default App
