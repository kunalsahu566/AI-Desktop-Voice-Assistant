import { Globe, CloudSun, Monitor, Play, Volume2, AppWindow, Sparkles } from "lucide-react";

export default function QuickActions({ runCommand }) {
  const actions = [
    {
      id: "open_chrome",
      title: "Launch Chrome",
      desc: "Open Google Chrome browser",
      icon: AppWindow,
      color: "from-cyan-500/20 to-blue-500/10 text-cyan-400 border-cyan-500/30",
      command: "open Google Chrome"
    },
    {
      id: "system_status",
      title: "System Health",
      desc: "Query CPU, RAM & battery status",
      icon: Monitor,
      color: "from-purple-500/20 to-indigo-500/10 text-purple-400 border-purple-500/30",
      command: "system status"
    },
    {
      id: "weather",
      title: "Weather Report",
      desc: "Fetch live temperature forecast",
      icon: CloudSun,
      color: "from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/30",
      command: "what is the weather"
    },
    {
      id: "web_search",
      title: "Google Search",
      desc: "Search query on web browser",
      icon: Globe,
      color: "from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/30",
      command: "search the web for artificial intelligence news"
    },
    {
      id: "voice_test",
      title: "Voice Synth Test",
      desc: "Test text-to-speech audio speaker",
      icon: Volume2,
      color: "from-rose-500/20 to-pink-500/10 text-rose-400 border-rose-500/30",
      command: "Hello! I am Athena, your AI Desktop Voice Assistant."
    },
    {
      id: "wake_phrase",
      title: "Trigger Wake Word",
      desc: "Simulate 'Hello Friday' wake phrase",
      icon: Sparkles,
      color: "from-violet-500/20 to-fuchsia-500/10 text-violet-400 border-violet-500/30",
      command: "hello friday weather in San Francisco"
    }
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center space-x-2">
          <Play className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase">
            QUICK DESKTOP ACTIONS
          </h2>
        </div>
        <span className="text-[11px] text-slate-500 font-mono">1-Tap Execution</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              onClick={() => runCommand(act.command)}
              className={`p-3.5 rounded-2xl bg-gradient-to-b ${act.color} border backdrop-blur-md text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg group relative overflow-hidden`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-xl bg-slate-950/60 border border-white/5">
                  <Icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </div>
                <span className="text-[10px] font-mono text-slate-500 group-hover:text-cyan-400">RUN →</span>
              </div>
              <h3 className="text-xs font-bold text-slate-100 font-mono tracking-wide">
                {act.title}
              </h3>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5 line-clamp-1">
                {act.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
