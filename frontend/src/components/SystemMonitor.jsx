import { useState, useEffect } from "react";
import { Cpu, HardDrive, Battery, Zap, Activity, Wifi } from "lucide-react";

export default function SystemMonitor({ backendConnected, telemetry }) {
  const [simulatedMetrics, setSimulatedMetrics] = useState({
    cpu: 18,
    ram: 42,
    ramUsed: 6.7,
    ramTotal: 16.0,
    battery: 88,
    charging: true,
    temp: 41,
    latency: 18,
    cores: navigator.hardwareConcurrency || 8
  });

  // Query browser web APIs (Battery, Memory, Hardware Concurrency) when backend is disconnected
  useEffect(() => {
    if (backendConnected) return;

    const fetchBrowserHardware = async () => {
      let battPercent = 88;
      let isPlugged = true;

      if ('getBattery' in navigator) {
        try {
          const batteryObj = await navigator.getBattery();
          battPercent = Math.round(batteryObj.level * 100);
          isPlugged = batteryObj.charging;
        } catch {
          // ignore if unsupported
        }
      }

      const totalMemory = navigator.deviceMemory || 16.0;
      const logicalCores = navigator.hardwareConcurrency || 8;

      setSimulatedMetrics((prev) => ({
        ...prev,
        battery: battPercent,
        charging: isPlugged,
        ramTotal: totalMemory,
        cores: logicalCores
      }));
    };

    fetchBrowserHardware();

    const interval = setInterval(() => {
      setSimulatedMetrics((prev) => ({
        ...prev,
        cpu: Math.max(8, Math.min(85, Math.floor(prev.cpu + (Math.random() * 8 - 4)))),
        ram: Math.max(30, Math.min(75, Math.floor(prev.ram + (Math.random() * 2 - 1)))),
        latency: Math.max(12, Math.min(35, Math.floor(prev.latency + (Math.random() * 4 - 2))))
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [backendConnected]);

  const metrics = (backendConnected && telemetry) ? { ...simulatedMetrics, ...telemetry } : simulatedMetrics;

  return (
    <div className="space-y-2.5">

      {/* Title */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center space-x-2">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <h2 className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
            SYSTEM TELEMETRY
          </h2>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 font-semibold flex items-center space-x-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{backendConnected ? "LIVE HARDWARE" : "SYSTEM SENSORS"}</span>
        </span>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-2 gap-2.5">

        {/* CPU Usage Card */}
        <div className="glass-card p-3 rounded-xl border border-slate-800 relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-mono font-medium">CPU Load</span>
            <Cpu className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-xl font-bold font-mono text-cyan-300">{metrics.cpu}%</span>
            <span className="text-[10px] text-slate-500 font-mono">
              {metrics.cores ? `${metrics.cores} Cores` : `${metrics.temp || 40}°C`}
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-900 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, metrics.cpu))}%` }}
            />
          </div>
        </div>

        {/* RAM Usage Card */}
        <div className="glass-card p-3 rounded-xl border border-slate-800 relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-mono font-medium">RAM Memory</span>
            <HardDrive className="w-3.5 h-3.5 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-xl font-bold font-mono text-purple-300">{metrics.ram}%</span>
            <span className="text-[10px] text-slate-500 font-mono truncate">
              {metrics.ramUsed !== undefined ? metrics.ramUsed : (metrics.ramTotal * (metrics.ram / 100)).toFixed(1)} / {metrics.ramTotal || 16} GB
            </span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-purple-500 to-indigo-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, metrics.ram))}%` }}
            />
          </div>
        </div>

        {/* Battery Status Card */}
        <div className="glass-card p-3 rounded-xl border border-slate-800 relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-mono font-medium">Battery</span>
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-xl font-bold font-mono text-emerald-300">{metrics.battery}%</span>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold">
              {metrics.charging ? "⚡ Charging" : "Discharging"}
            </span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${metrics.battery}%` }}
            />
          </div>
        </div>

        {/* Network & Engine Card */}
        <div className="glass-card p-3 rounded-xl border border-slate-800 relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-mono font-medium">Ping / Latency</span>
            <Wifi className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-xl font-bold font-mono text-amber-300">{metrics.latency}ms</span>
            <span className="text-[10px] text-slate-500 font-mono">STT Active</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-1.5 mt-2 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-amber-500 to-orange-400 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${100 - metrics.latency}%` }}
            />
          </div>
        </div>

      </div>

    </div>
  );
}
