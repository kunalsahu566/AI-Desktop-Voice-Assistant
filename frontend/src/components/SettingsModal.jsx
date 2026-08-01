import { X, Sliders, Cpu, Mic, Volume2, Check } from "lucide-react";

export default function SettingsModal({
  isOpen,
  onClose,
  selectedModel,
  setSelectedModel,
  wakePhrase,
  setWakePhrase,
  speechRate,
  setSpeechRate,
  autoSpeak,
  setAutoSpeak,
  voices,
  selectedVoice,
  setSelectedVoice
}) {
  if (!isOpen) return null;

  const models = [
    { id: "Athena-Mistral", name: "Athena Core (Local Ollama)", desc: "Fast offline LLM execution" },
    { id: "GPT-4-Turbo", name: "OpenAI GPT-4 Turbo", desc: "Cloud deep reasoning model" },
    { id: "Gemini-1.5-Pro", name: "Google Gemini 1.5 Pro", desc: "High precision multimodal LLM" }
  ];

  const wakeWords = ["Hello Friday", "Athena", "Computer", "Jarvis"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      
      <div className="w-full max-w-xl glass-panel-glow rounded-3xl border border-cyan-500/30 overflow-hidden shadow-2xl relative animate-scaleUp">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-mono text-slate-100">
                ASSISTANT SETTINGS
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Configure AI engine, voice & wake phrase parameters
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* AI Model Selection */}
          <div className="space-y-3">
            <label className="text-xs font-mono font-bold text-slate-300 flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>AI INTELLIGENCE MODEL</span>
            </label>
            <div className="space-y-2">
              {models.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedModel(m.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    selectedModel === m.id
                      ? "bg-cyan-950/60 border-cyan-500/50 text-cyan-200 shadow-md"
                      : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-900 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-bold font-mono">{m.name}</h4>
                    <p className="text-[11px] text-slate-500">{m.desc}</p>
                  </div>
                  {selectedModel === m.id && <Check className="w-4 h-4 text-cyan-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Wake Word Selector */}
          <div className="space-y-3">
            <label className="text-xs font-mono font-bold text-slate-300 flex items-center space-x-2">
              <Mic className="w-4 h-4 text-purple-400" />
              <span>WAKE PHRASE TRIGGER</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {wakeWords.map((phrase) => (
                <button
                  key={phrase}
                  onClick={() => setWakePhrase(phrase)}
                  className={`p-3 rounded-xl border text-xs font-mono text-center font-semibold transition-all ${
                    wakePhrase === phrase
                      ? "bg-purple-950/80 border-purple-500/50 text-purple-300"
                      : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-900"
                  }`}
                >
                  "{phrase}"
                </button>
              ))}
            </div>
          </div>

          {/* Voice Speech Synthesis (TTS) Settings */}
          <div className="space-y-3">
            <label className="text-xs font-mono font-bold text-slate-300 flex items-center space-x-2">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>TEXT-TO-SPEECH VOICE</span>
            </label>

            {voices.length > 0 && (
              <select
                value={selectedVoice?.name || ""}
                onChange={(e) => {
                  const v = voices.find((v) => v.name === e.target.value);
                  if (v) setSelectedVoice(v);
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500/50"
              >
                {voices.map((v, i) => (
                  <option key={i} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            )}

            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Speaking Rate Speed</span>
                <span className="text-emerald-400">{speechRate}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.1"
                value={speechRate}
                onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Auto Speak Replies Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
            <div>
              <h4 className="text-xs font-mono font-bold text-slate-200">Auto Speak Vocal Replies</h4>
              <p className="text-[11px] text-slate-500">Vocalize assistant replies automatically</p>
            </div>
            <button
              onClick={() => setAutoSpeak(!autoSpeak)}
              className={`w-12 h-6 rounded-full transition-colors relative ${autoSpeak ? "bg-cyan-500" : "bg-slate-800"}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${autoSpeak ? "right-1" : "left-1"}`} />
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950/80 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 font-mono text-xs font-bold text-white shadow-lg shadow-cyan-500/25 hover:opacity-90 transition-all"
          >
            SAVE PREFERENCES
          </button>
        </div>

      </div>
    </div>
  );
}
