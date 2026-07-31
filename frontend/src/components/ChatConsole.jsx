import { useState, useRef, useEffect } from "react";
import { Send, Mic, Volume2, Copy, Check, Trash2, Bot, User, ArrowUpRight } from "lucide-react";

export default function ChatConsole({
  messages,
  sendMessage,
  isListening,
  startListening,
  stopListening,
  clearHistory,
  speakText,
  isThinking
}) {
  const [input, setInput] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const chatEndRef = useRef(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput("");
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const suggestions = [
    "💻 System status check",
    "🌐 Search web for latest tech news",
    "🌤️ Weather report for London",
    "🚀 Open Chrome browser",
    "🤖 Tell me a sci-fi joke"
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden glass-panel rounded-2xl border border-slate-800/80 shadow-2xl relative">
      
      {/* Header Bar */}
      <div className="px-6 py-4 border-b border-slate-800/80 bg-slate-950/60 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold font-mono tracking-wide text-slate-200">
              COMMAND CONSOLE
            </h2>
            <p className="text-[11px] text-slate-400 font-mono">
              Voice & Text Command Stream
            </p>
          </div>
        </div>

        <button
          onClick={clearHistory}
          className="p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-950/20 transition-all duration-200 text-xs flex items-center space-x-1.5"
          title="Clear Conversation History"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="font-mono hidden sm:inline">Clear</span>
        </button>
      </div>

      {/* Message Stream */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4 scroll-smooth">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
            <Bot className="w-12 h-12 mb-3 text-cyan-500/30 animate-pulse" />
            <p className="font-mono text-sm text-slate-400 font-medium">Athena AI is active and listening.</p>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Speak using the mic button or type a command below to control your desktop, query LLM, or get system stats.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isUser = msg.speaker.toLowerCase() === "you" || msg.speaker.toLowerCase() === "user";
            return (
              <div
                key={index}
                className={`flex space-x-3 ${isUser ? "justify-end" : "justify-start"} animate-fadeIn`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0 mt-1 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[80%] rounded-2xl p-4 text-xs font-sans leading-relaxed relative group shadow-lg ${
                  isUser
                    ? "bg-gradient-to-r from-cyan-600/20 via-blue-600/20 to-slate-900/90 border border-cyan-500/30 text-slate-100 rounded-tr-none"
                    : "bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-none"
                }`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${isUser ? "text-cyan-400" : "text-violet-400"}`}>
                      {msg.speaker}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{msg.time || "Just now"}</span>
                  </div>

                  <p className="whitespace-pre-wrap text-sm text-slate-200">{msg.text}</p>

                  {/* Actions bar for AI replies */}
                  {!isUser && (
                    <div className="flex items-center space-x-2 mt-3 pt-2 border-t border-slate-800/60">
                      <button
                        onClick={() => speakText(msg.text)}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
                        title="Read Aloud (TTS)"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleCopy(msg.text, index)}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors"
                        title="Copy to Clipboard"
                      >
                        {copiedIndex === index ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 flex-shrink-0 mt-1 shadow-sm">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {isThinking && (
          <div className="flex space-x-3 justify-start animate-pulse">
            <div className="w-8 h-8 rounded-xl bg-purple-950/80 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl rounded-tl-none p-3 px-4 text-xs font-mono text-slate-400 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce delay-100" />
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce delay-200" />
              <span className="ml-2 text-purple-300">Athena is processing response...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Quick Suggestion Pills */}
      <div className="px-6 py-2 bg-slate-950/40 border-t border-slate-800/60 overflow-x-auto flex space-x-2 no-scrollbar">
        {suggestions.map((suggestion, i) => (
          <button
            key={i}
            onClick={() => sendMessage(suggestion.replace(/^[^\w\s]+/, '').trim())}
            className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] font-sans text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 hover:bg-slate-800 transition-all duration-200 flex-shrink-0 flex items-center space-x-1"
          >
            <span>{suggestion}</span>
            <ArrowUpRight className="w-3 h-3 text-slate-500" />
          </button>
        ))}
      </div>

      {/* Input Box Bar */}
      <form onSubmit={handleSubmit} className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center space-x-3">
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={`p-3 rounded-2xl border transition-all duration-200 ${
            isListening
              ? "bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse"
              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/30"
          }`}
          title={isListening ? "Stop Voice Input" : "Voice Input"}
        >
          <Mic className="w-5 h-5" />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Athena AI or type a desktop command..."
          className="flex-1 bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-sans"
        />

        <button
          type="submit"
          disabled={!input.trim()}
          className={`p-3 rounded-2xl font-semibold text-xs transition-all duration-200 flex items-center justify-center ${
            input.trim()
              ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 hover:opacity-90"
              : "bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed"
          }`}
        >
          <Send className="w-5 h-5" />
        </button>
      </form>

    </div>
  );
}
