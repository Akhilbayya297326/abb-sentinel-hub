import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import { 
  Shield, 
  Radio, 
  AlertTriangle, 
  Cpu, 
  EyeOff, 
  Monitor, 
  Smartphone, 
  Sliders, 
  Server 
} from 'lucide-react';

const socket = io('http://localhost:5000');

function App() {
  const [telemetry, setTelemetry] = useState({});
  const [alarms, setAlarms] = useState([]);
  const [role, setRole] = useState('Operator'); 
  const [priorityLens, setPriorityLens] = useState(false); 
  const [aiDiagnosis, setAiDiagnosis] = useState('Standby. Activate core diagnostics to process current system logs.');
  const [loadingAi, setLoadingAi] = useState(false);
  const [activeTab, setActiveTab] = useState('matrix'); 

  useEffect(() => {
    socket.on('ui_telemetry', (data) => {
      setTelemetry(prev => ({ ...prev, [data.machineId]: data }));
    });

    socket.on('ui_alarm', (alarm) => {
      setAlarms(prev => [alarm, ...prev.slice(0, 20)]);
    });

    return () => {
      socket.off('ui_telemetry');
      socket.off('ui_alarm');
    };
  }, []);

  const triggerAiDiagnostic = async () => {
    setLoadingAi(true);
    try {
      const response = await fetch('http://localhost:5000/api/ai-diagnostic');
      const data = await response.json();
      setAiDiagnosis(data.diagnosis);
    } catch (err) {
      setAiDiagnosis('Secure handshake with Gemini AI Engine failed. Check backend endpoints.');
    }
    setLoadingAi(false);
  };

  return (
    <div className="min-h-screen bg-[#05070f] text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* GLOBAL ENTERPRISE TOP BAR */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0b101f]/95 border-b-2 border-slate-800/90 px-6 py-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between sm:justify-start sm:space-x-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-widest text-white uppercase">
              ABB <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent font-light">Sentinel Hub</span>
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <span className="hidden sm:inline-block text-xs bg-slate-800 text-slate-300 border-2 border-slate-700/80 px-3 py-1 rounded-full font-mono font-bold tracking-widest uppercase">
              v1.0-LIVE_NODE
            </span>
          </div>
        </div>
        
        {/* ACTION CONTROL PANEL */}
        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:space-x-4">
          <button 
            onClick={() => setPriorityLens(!priorityLens)} 
            className={`flex items-center justify-center space-x-3 px-5 py-3 rounded-xl text-xs sm:text-base font-extrabold tracking-wide transition-all duration-300 border-2 ${
              priorityLens 
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border-transparent shadow-xl shadow-amber-500/20 scale-105' 
                : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800'
            }`}
          >
            <EyeOff size={18} />
            <span>Lens: {priorityLens ? 'Filter Active' : 'All Streams'}</span>
          </button>

          <div className="relative w-full sm:w-auto">
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl text-xs sm:text-base px-4 py-3 text-white font-extrabold appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
            >
              <option value="Operator">🧑‍💻 Operator Console</option>
              <option value="Engineer">🛠️ Systems Engineer</option>
            </select>
          </div>
        </div>
      </header>

      {/* MOBILE ONLY TAB SYSTEM */}
      <div className="flex xl:hidden border-b-2 border-slate-800 bg-[#0c1222]/50 p-2 gap-2 sticky top-[84px] z-40 backdrop-blur-md">
        <button 
          onClick={() => setActiveTab('matrix')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-xs font-black tracking-wide transition-all ${
            activeTab === 'matrix' ? 'bg-slate-800 text-white border-2 border-slate-700' : 'text-slate-400'
          }`}
        >
          <Sliders size={16} />
          <span>Telemetry Matrix</span>
        </button>
        <button 
          onClick={() => setActiveTab('incidents')}
          className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl text-xs font-black tracking-wide transition-all ${
            activeTab === 'incidents' ? 'bg-slate-800 text-white border-2 border-slate-700' : 'text-slate-400'
          }`}
        >
          <AlertTriangle size={16} />
          <span>Incident Desk ({alarms.length})</span>
        </button>
      </div>

      {/* ENTERPRISE WORKSPACE */}
      <main className="flex-1 p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-3 gap-8 max-w-[1800px] w-full mx-auto">
        
        {/* MONITORING WALL */}
        <div className={`xl:col-span-2 space-y-6 ${activeTab !== 'matrix' ? 'hidden xl:block' : 'block'}`}>
          
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
            <h2 className="text-base sm:text-lg font-black tracking-widest text-slate-400 uppercase flex items-center space-x-3">
              <Radio className="text-emerald-400 animate-pulse" size={20} />
              <span>Plant Telemetry Matrix</span>
            </h2>
            <div className="flex items-center space-x-4 text-xs font-mono font-bold text-slate-500">
              <span className="flex items-center space-x-1.5"><Monitor size={14} /><span>HMI Desktop View</span></span>
            </div>
          </div>

          {/* SYSTEM GRID OVERSIZE CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {Object.keys(telemetry).length === 0 ? (
              <div className="sm:col-span-2 text-center py-24 border-2 border-dashed border-slate-800 rounded-3xl bg-[#0c1222]/10">
                <Server className="mx-auto text-slate-700 mb-4 animate-bounce" size={40} />
                <p className="text-base font-mono text-slate-400">Awaiting incoming data packets from industrial assets...</p>
              </div>
            ) : (
              Object.keys(telemetry).map((machineId) => {
                const item = telemetry[machineId];
                const isWarning = item.status === 'Warning';
                const isCritical = item.status === 'Critical';

                if (priorityLens && item.status === 'Optimal') return null;

                return (
                  <div 
                    key={machineId} 
                    className={`group p-6 sm:p-8 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden backdrop-blur-sm shadow-xl ${
                      isCritical 
                        ? 'bg-gradient-to-br from-red-950/40 via-red-950/20 to-red-900/5 border-red-500/60 shadow-red-500/10 scale-[1.01]' 
                        : isWarning 
                          ? 'bg-gradient-to-br from-amber-950/40 via-amber-950/20 to-amber-900/5 border-amber-500/60 shadow-amber-500/10' 
                          : 'bg-[#0d1224]/80 hover:bg-[#121933]/90 border-slate-800/90'
                    }`}
                  >
                    {/* Status Accent Glow Strip */}
                    <div className={`absolute top-0 left-0 right-0 h-1.5 transition-all ${
                      isCritical ? 'bg-gradient-to-r from-red-500 to-orange-500' : isWarning ? 'bg-gradient-to-r from-amber-500 to-yellow-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                    }`} />

                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">{item.machineId}</h3>
                        <p className="text-xs sm:text-sm text-slate-400 font-bold uppercase tracking-wider mt-0.5">{item.type} Sensor</p>
                      </div>
                      <span className={`px-3 py-1 rounded-lg text-xs font-mono font-black uppercase tracking-widest ${
                        isCritical ? 'bg-red-500/20 text-red-400 border border-red-500/30' : isWarning ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {item.status}
                      </span>
                    </div>

                    {/* OVERSIZED CORE INDICATION DATA */}
                    <div className="flex items-baseline space-x-2 mb-4">
                      <span className="text-5xl sm:text-6xl font-black tracking-tighter text-white font-mono">{item.value}</span>
                      <span className="text-slate-400 text-lg font-black font-mono uppercase">{item.unit}</span>
                    </div>

                    {/* DYNAMIC ROLE CARD DETAILS */}
                    {role === 'Engineer' && (
                      <div className="mt-6 pt-4 border-t-2 border-slate-800/80 text-xs font-mono text-slate-300 flex justify-between items-center bg-black/30 p-3 rounded-xl border border-slate-800/40">
                        <span className="text-slate-500 uppercase font-bold tracking-wider">Node: SEC_FLR_N4</span>
                        <span className="flex items-center gap-2 font-bold">
                          <span className={`h-2 w-2 rounded-full ${isCritical ? 'bg-red-400 animate-pulse' : 'bg-emerald-400'}`}></span>
                          SYSTEM_BUS: {isCritical ? 'CRIT_OVERLOAD' : 'NOMINAL'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* AI ACTION PANEL */}
          <div className="bg-gradient-to-br from-indigo-950/40 via-[#0e142b] to-[#070b16] border-2 border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute -right-16 -top-16 h-40 w-40 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />
            
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-5">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-indigo-500/10 rounded-2xl border-2 border-indigo-500/25 shadow-inner">
                  <Cpu className="text-indigo-400" size={24} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wider">Root-Cause Diagnostic Layer</h3>
                  <p className="text-xs text-indigo-400 font-mono font-bold tracking-widest uppercase">Gemini Neural Fabric Core</p>
                </div>
              </div>
              <button 
                onClick={triggerAiDiagnostic}
                disabled={loadingAi}
                className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-indigo-950 disabled:to-indigo-950 text-white px-6 py-3.5 rounded-xl text-xs sm:text-sm font-mono font-black tracking-widest transition-all shadow-xl shadow-indigo-600/20 uppercase active:scale-95 border border-indigo-400/20"
              >
                {loadingAi ? '🧠 SYNTHESIZING PACKETS...' : 'EXECUTE ROOT DIAGNOSTIC'}
              </button>
            </div>
            <div className="text-sm sm:text-base text-indigo-200 bg-[#05070f]/95 border-2 border-slate-800 p-5 rounded-2xl leading-relaxed font-mono font-bold shadow-inner tracking-wide">
              {aiDiagnosis}
            </div>
          </div>
        </div>

        {/* HIGH CONTRAST ALERT SIDEBAR */}
        <div className={`space-y-6 xl:border-l-2 xl:border-slate-800/80 xl:pl-6 ${activeTab !== 'incidents' ? 'hidden xl:block' : 'block'}`}>
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
            <h2 className="text-base sm:text-lg font-black tracking-widest text-slate-400 uppercase flex items-center space-x-3">
              <AlertTriangle className="text-red-400 animate-pulse" size={20} />
              <span>Active Incident Log</span>
            </h2>
            <span className="text-xs font-mono bg-red-500/20 text-red-400 px-3 py-1 rounded-lg font-black border border-red-500/30 uppercase tracking-wider">
              {alarms.length} Alarms
            </span>
          </div>

          {/* ACTIVE ALARM ROSTER */}
          <div className="space-y-4 max-h-[78vh] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {alarms.length === 0 ? (
              <div className="text-center py-24 border-2 border-dashed border-slate-800 rounded-3xl bg-[#0c1222]/10">
                <Shield className="mx-auto text-slate-600 mb-3" size={32} />
                <p className="text-sm font-mono text-slate-500 font-bold uppercase tracking-wider">No active threshold alerts.</p>
              </div>
            ) : (
              alarms.map((alarm, idx) => (
                <div 
                  key={idx} 
                  className="p-5 bg-[#0e1429] border-2 border-slate-800/80 border-l-8 border-l-red-500 rounded-2xl shadow-xl hover:border-slate-700 transition duration-200 animate-fadeIn"
                >
                  <div className="flex justify-between items-center text-xs font-mono font-black mb-2 text-slate-400 tracking-wider">
                    <span className="text-red-400 bg-red-500/10 px-2.5 py-1 rounded-md border border-red-500/20 uppercase">{alarm.machineId}</span>
                    <span className="text-slate-500 font-bold">{new Date(alarm.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-mono font-bold tracking-wide">{alarm.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;