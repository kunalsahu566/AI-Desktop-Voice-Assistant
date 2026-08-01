import { Cpu, Settings, Mic, MicOff, Zap, Activity, Radio } from "lucide-react";

export default function Header({
  isListening,
  isMuted,
  toggleMute,
  openSettings,
  selectedModel,
  backendConnected
}) {
  return (
    <header className="sticky top-0 z-40 w-full px-6 py-4 border-b border-cyan-500/10 bg-slate-950/80 backdrop-blur-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left: Brand / Title */}
        <div className="flex items-center space-x-4">
          <div className="relative group flex items-center justify-center">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500 opacity-60 blur-md group-hover:opacity-100 transition duration-500 animate-pulse"></div>
            <div className="relative w-11 h-11 rounded-xl bg-slate-900 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-inner">
              <Zap className="w-6 h-6 animate-bounce text-cyan-400" />
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-xl font-bold tracking-wider text-gradient-cyan">
                ATHENA AI
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 font-semibold shadow-sm">
                v2.5 Pro
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono flex items-center space-x-1.5 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${backendConnected ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400 animate-ping'}`} />
              <span>{backendConnected ? "Connected to Desktop Backend" : "Web Voice Engine Standby"}</span>
            </p>
          </div>
        </div>

        {/* Center: Live Status Indicators */}
        <div className="hidden md:flex items-center space-x-3 bg-slate-900/60 p-1.5 px-4 rounded-full border border-slate-800/80 backdrop-blur-md">
          <div className="flex items-center space-x-2 text-xs font-mono text-slate-300 border-r border-slate-800 pr-3">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-400">Model:</span>
            <span className="text-cyan-300 font-semibold">{selectedModel || "Athena-Mistral"}</span>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono text-slate-300 border-r border-slate-800 pr-3">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">Latency:</span>
            <span className="text-emerald-400 font-semibold">18ms</span>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono text-slate-300">
            <Radio className={`w-4 h-4 ${isListening ? 'text-rose-400 animate-pulse' : 'text-slate-500'}`} />
            <span className="text-slate-400">State:</span>
            <span className={`font-semibold uppercase ${isListening ? 'text-rose-400' : 'text-slate-400'}`}>
              {isListening ? "Listening..." : "Idle"}
            </span>
          </div>
        </div>

        {/* Right: Quick Controls & Settings */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleMute}
            className={`p-2.5 rounded-xl border font-medium text-xs flex items-center space-x-2 transition-all duration-200 ${
              isMuted
                ? "bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20"
                : "bg-cyan-500/10 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20"
            }`}
            title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {isMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4 text-cyan-400" />}
            <span className="hidden sm:inline font-mono">{isMuted ? "MUTED" : "MIC ON"}</span>
          </button>

          <button
            onClick={openSettings}
            className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 hover:bg-slate-800/80 transition-all duration-200"
            title="Assistant Settings"
          >
            <Settings className="w-4 h-4 hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

      </div>
    </header>
  );
}