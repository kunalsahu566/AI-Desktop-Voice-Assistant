import { useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, Radio, RefreshCw } from "lucide-react";

export default function VoiceOrb({
  status, // 'idle' | 'listening' | 'processing' | 'speaking' | 'muted'
  statusText,
  isListening,
  startListening,
  stopListening,
  isMuted,
  toggleMute
}) {
  const canvasRef = useRef(null);

  // Canvas visualizer animation for speaking / listening spectrum
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;
      const bars = 36;
      const barWidth = 3;
      const spacing = (width - bars * barWidth) / (bars + 1);

      let colorGrad = "#06b6d4";
      if (status === "listening") colorGrad = "#f43f5e";
      else if (status === "processing") colorGrad = "#a855f7";
      else if (status === "speaking") colorGrad = "#10b981";
      else if (status === "muted") colorGrad = "#f59e0b";

      for (let i = 0; i < bars; i++) {
        const x = spacing + i * (barWidth + spacing);
        let amplitude;

        if (status === "listening") {
          amplitude = Math.sin(phase + i * 0.3) * 22 * (0.4 + Math.random() * 0.6);
        } else if (status === "speaking") {
          amplitude = Math.sin(phase * 1.5 + i * 0.4) * 28 * (0.5 + Math.random() * 0.5);
        } else if (status === "processing") {
          amplitude = Math.sin(phase * 2 + i * 0.2) * 12 + 8;
        } else {
          amplitude = Math.sin(phase + i * 0.1) * 5 + 4;
        }

        const barHeight = Math.max(4, Math.abs(amplitude));
        const gradient = ctx.createLinearGradient(0, centerY - barHeight, 0, centerY + barHeight);
        gradient.addColorStop(0, colorGrad);
        gradient.addColorStop(1, "rgba(15, 23, 42, 0.1)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, centerY - barHeight / 2, barWidth, barHeight, 2);
        ctx.fill();
      }

      phase += 0.08;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [status]);

  // Determine glow colors based on state
  const getOrbTheme = () => {
    switch (status) {
      case "listening":
        return {
          glowColor: "from-rose-500/40 via-pink-600/30 to-purple-600/20",
          borderColor: "border-rose-500/60",
          innerGlow: "shadow-[0_0_80px_rgba(244,63,94,0.6)]",
          ringColor: "border-rose-400/40",
          statusBg: "bg-rose-950/80 border-rose-500/40 text-rose-300",
          orbGradient: "from-rose-500 via-pink-500 to-indigo-600",
          label: "LISTENING..."
        };
      case "processing":
        return {
          glowColor: "from-purple-500/40 via-violet-600/30 to-cyan-600/20",
          borderColor: "border-purple-500/60",
          innerGlow: "shadow-[0_0_80px_rgba(168,85,247,0.6)]",
          ringColor: "border-purple-400/40",
          statusBg: "bg-purple-950/80 border-purple-500/40 text-purple-300",
          orbGradient: "from-purple-500 via-violet-600 to-cyan-500",
          label: "THINKING..."
        };
      case "speaking":
        return {
          glowColor: "from-emerald-500/40 via-teal-600/30 to-cyan-600/20",
          borderColor: "border-emerald-500/60",
          innerGlow: "shadow-[0_0_80px_rgba(16,185,129,0.6)]",
          ringColor: "border-emerald-400/40",
          statusBg: "bg-emerald-950/80 border-emerald-500/40 text-emerald-300",
          orbGradient: "from-emerald-400 via-cyan-500 to-blue-600",
          label: "SPEAKING"
        };
      case "muted":
        return {
          glowColor: "from-amber-500/20 via-orange-600/10 to-slate-800/10",
          borderColor: "border-amber-500/40",
          innerGlow: "shadow-[0_0_40px_rgba(245,158,11,0.2)]",
          ringColor: "border-amber-500/20",
          statusBg: "bg-amber-950/80 border-amber-500/40 text-amber-300",
          orbGradient: "from-slate-700 via-zinc-800 to-slate-900",
          label: "MIC MUTED"
        };
      default:
        return {
          glowColor: "from-cyan-500/30 via-blue-600/20 to-purple-600/20",
          borderColor: "border-cyan-500/40",
          innerGlow: "shadow-[0_0_70px_rgba(6,182,212,0.45)]",
          ringColor: "border-cyan-400/30",
          statusBg: "bg-slate-900/80 border-cyan-500/30 text-cyan-300",
          orbGradient: "from-cyan-400 via-blue-500 to-violet-600",
          label: "READY FOR VOICE"
        };
    }
  };

  const theme = getOrbTheme();

  return (
    <div className="flex flex-col items-center justify-center py-2 px-3 relative">
      
      {/* Outer Glow Halo Background */}
      <div
        className={`absolute w-44 h-44 rounded-full bg-gradient-to-tr ${theme.glowColor} blur-2xl transition-all duration-700 pointer-events-none opacity-80`}
      />

      {/* Main Interactive Orb Container */}
      <div className="relative flex items-center justify-center w-36 h-36 md:w-40 md:h-40 my-2 group cursor-pointer"
           onClick={isListening ? stopListening : startListening}>
        
        {/* Outer Rotating Cyber Tech Ring */}
        <div
          className={`absolute inset-0 rounded-full border border-dashed ${theme.ringColor} animate-spin-slow pointer-events-none transition-colors duration-500`}
        />

        {/* Middle Pulse Ring */}
        <div
          className={`absolute -inset-3 rounded-full border ${theme.borderColor} opacity-40 animate-pulse-ring pointer-events-none transition-colors duration-500`}
        />

        {/* Secondary Reverse Ring */}
        <div
          className={`absolute inset-2 rounded-full border border-dotted ${theme.ringColor} animate-reverse-spin opacity-60 pointer-events-none`}
        />

        {/* Core Animated Orb Sphere */}
        <div
          className={`relative w-28 h-28 md:w-32 md:h-32 rounded-full bg-gradient-to-tr ${theme.orbGradient} ${theme.innerGlow} flex items-center justify-center transition-all duration-500 transform group-hover:scale-105 border border-white/20`}
        >
          {/* Inner Glass Lens Overlay */}
          <div className="absolute inset-1.5 rounded-full bg-slate-950/40 backdrop-blur-sm border border-white/10 flex flex-col items-center justify-center overflow-hidden">
            
            {/* Center Dynamic Icon */}
            {status === "processing" ? (
              <RefreshCw className="w-7 h-7 text-purple-300 animate-spin" />
            ) : status === "speaking" ? (
              <Volume2 className="w-7 h-7 text-emerald-300 animate-pulse" />
            ) : isMuted ? (
              <MicOff className="w-7 h-7 text-amber-400" />
            ) : (
              <Mic className={`w-7 h-7 transition-all duration-300 ${isListening ? "text-rose-300 scale-110" : "text-cyan-300 group-hover:scale-110"}`} />
            )}

            {/* Click Hint */}
            <span className="text-[9px] font-mono tracking-widest text-slate-300/80 uppercase mt-1 font-semibold">
              {isListening ? "Stop" : "Speak"}
            </span>
          </div>

          {/* Shimmer Highlight */}
          <div className="absolute top-1 left-4 w-10 h-5 bg-white/20 rounded-full blur-md transform -rotate-45 pointer-events-none" />
        </div>
      </div>

      {/* Live Equalizer Spectrum Canvas */}
      <div className="w-full max-w-xs h-8 my-1.5 flex items-center justify-center bg-slate-900/40 rounded-xl border border-slate-800/60 p-1 backdrop-blur-md">
        <canvas ref={canvasRef} width={260} height={26} className="w-full h-full" />
      </div>

      {/* Assistant Status Badge & Controls */}
      <div className="flex flex-col items-center space-y-2 mt-1">
        <div className={`px-3 py-1 rounded-full border text-[11px] font-mono tracking-wider font-bold shadow-lg flex items-center space-x-1.5 backdrop-blur-xl transition-all duration-300 ${theme.statusBg}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
          <span>{theme.label}</span>
          <span className="text-slate-400 font-normal">|</span>
          <span className="text-slate-300 font-normal text-[10px] truncate max-w-[160px]">{statusText || "Ready for voice or text"}</span>
        </div>

        {/* Quick Voice Bar Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={isListening ? stopListening : startListening}
            className={`px-4 py-1.5 rounded-xl font-mono text-[11px] font-bold tracking-wider uppercase transition-all duration-200 flex items-center space-x-1.5 shadow-md ${
              isListening
                ? "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30"
                : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-500/30"
            }`}
          >
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>{isListening ? "Stop Voice" : "Start Voice"}</span>
          </button>

          <button
            onClick={toggleMute}
            className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/40 transition-all duration-200"
            title={isMuted ? "Unmute Mic" : "Mute Mic"}
          >
            {isMuted ? <MicOff className="w-3.5 h-3.5 text-amber-400" /> : <Mic className="w-3.5 h-3.5 text-cyan-400" />}
          </button>
        </div>
      </div>

    </div>
  );
}
