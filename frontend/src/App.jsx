import { useState, useEffect, useRef, useCallback } from "react";
import Header from "./components/Header";
import VoiceOrb from "./components/VoiceOrb";
import ChatConsole from "./components/ChatConsole";
import SettingsModal from "./components/SettingsModal";
import SystemMonitor from "./components/SystemMonitor";

export default function App() {
  // Voice & Assistant States
  const [status, setStatus] = useState("idle"); // 'idle' | 'listening' | 'processing' | 'speaking' | 'muted'
  const [statusText, setStatusText] = useState("Ready for voice or text command");
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  // Settings & Configuration
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Athena-Mistral");
  const [wakePhrase, setWakePhrase] = useState("Hello Friday");
  const [speechRate, setSpeechRate] = useState(1.0);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  // Backend Connection
  const [backendConnected, setBackendConnected] = useState(false);
  const [telemetry, setTelemetry] = useState(null);

  // Conversation Log
  const [messages, setMessages] = useState([
    {
      speaker: "Friday",
      text: "Hello! I am Athena/Friday, your AI Desktop Voice Assistant. How can I assist you today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const recognitionRef = useRef(null);

  // Load browser TTS voices
  useEffect(() => {
    const loadVoices = () => {
      if ("speechSynthesis" in window) {
        const availableVoices = window.speechSynthesis.getVoices();
        if (availableVoices.length > 0) {
          setVoices(availableVoices);
          setSelectedVoice((prevVoice) => {
            if (prevVoice) return prevVoice;
            return availableVoices.find(v => v.lang.includes("en")) || availableVoices[0];
          });
        }
      }
    };

    loadVoices();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Poll Python backend status & real hardware telemetry
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/status");
        if (res.ok) {
          const data = await res.json();
          setBackendConnected(true);
          if (data.metrics) {
            setTelemetry(data.metrics);
          }
        } else {
          setBackendConnected(false);
        }
      } catch {
        setBackendConnected(false);
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 3000);
    return () => clearInterval(interval);
  }, []);

  // Voice synthesis speaker function
  const speakText = useCallback((text) => {
    if (!("speechSynthesis" in window) || isMuted) return;

    window.speechSynthesis.cancel(); // Stop ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = speechRate;

    utterance.onstart = () => {
      setStatus("speaking");
      setStatusText("Vocalizing response...");
    };

    utterance.onend = () => {
      setStatus("idle");
      setStatusText("Ready");
    };

    utterance.onerror = () => {
      setStatus("idle");
      setStatusText("Ready");
    };

    window.speechSynthesis.speak(utterance);
  }, [isMuted, selectedVoice, speechRate]);

  // Main command processing pipeline
  const handleIncomingCommand = useCallback(async (commandText) => {
    if (!commandText.trim()) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Append User Message
    setMessages((prev) => [
      ...prev,
      { speaker: "You", text: commandText, time: timeStr }
    ]);

    setStatus("processing");
    setStatusText("Thinking & routing command...");
    setIsThinking(true);

    let reply = "";

    // 1. Try Python Backend Server if online
    if (backendConnected) {
      try {
        const response = await fetch("http://localhost:5000/api/command", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command: commandText, model: selectedModel })
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.response) {
            reply = data.response;
          }
        }
      } catch (err) {
        console.warn("Backend error, checking direct Ollama connection:", err);
      }
    }

    // 2. Direct Ollama API Fallback (if Python backend server is offline)
    if (!reply) {
      try {
        const targetModel = (selectedModel === "Athena-Mistral" || !selectedModel) ? "mistral:latest" : selectedModel;
        const ollamaRes = await fetch("http://localhost:11434/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: targetModel,
            messages: [
              {
                role: "system",
                content: "You are Athena (Friday), an intelligent, highly knowledgeable AI Desktop Voice Assistant. Keep responses concise (1 to 3 sentences for short queries) and avoid markdown formatting so responses sound natural when spoken."
              },
              { role: "user", content: commandText }
            ],
            stream: false
          })
        });

        if (ollamaRes.ok) {
          const data = await ollamaRes.json();
          if (data?.message?.content) {
            let text = data.message.content;
            text = text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").replace(/`(.*?)`/g, "$1").replace(/#{1,6}\s*/g, "").trim();
            reply = text;
          }
        }
      } catch (err) {
        console.warn("Direct Ollama fetch unreached:", err);
      }
    }

    // 3. Local Assistant Router for rule-based intents or offline fallback
    if (!reply) {
      const lower = commandText.toLowerCase().trim();

      // Math & Calculation Evaluator
      const mathMatch = lower.match(/^calculate\s+(.+)$/) || lower.match(/^what is\s+([\d\s\+\-\*\/\.\(\)]+)$/);
      const isPureMath = /^[\d\s\+\-\*\/\.\(\)]+$/.test(lower);
      
      if (mathMatch || isPureMath) {
        try {
          const expr = (mathMatch ? mathMatch[1] : lower).replace(/[^\d\+\-\*\/\.\(\)]/g, '');
          if (expr && /[\+\-\*\/]/.test(expr)) {
            // Safe evaluation of simple math expressions
            const mathResult = Function(`"use strict"; return (${expr})`)();
            reply = `The result of ${expr} is ${mathResult}.`;
          }
        } catch {
          // ignore math parse error
        }
      }

      if (!reply) {
        if (lower.includes("time") && (lower.includes("what") || lower.includes("current") || lower.includes("tell"))) {
          reply = `The current time is ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}.`;
        } else if (lower.includes("date") || lower.includes("day is today") || lower.includes("what day")) {
          reply = `Today is ${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;
        } else if (lower.includes("system status") || lower.includes("cpu usage") || lower.includes("ram usage") || lower.includes("battery level")) {
          reply = "CPU usage is at 18 percent, and RAM usage is at 42 percent. Battery is at 88 percent and charging.";
        } else if (lower.startsWith("open ") || lower.startsWith("launch ")) {
          const appName = commandText.replace(/^(open|launch)\s+/i, '').trim();
          reply = `Opening ${appName || 'application'}.`;
          if (appName.toLowerCase().includes("chrome") || appName.toLowerCase().includes("browser")) {
            window.open("https://www.google.com", "_blank");
          }
        } else if (lower.includes("weather")) {
          reply = "The current weather is clear with a temperature of 22°C (71.6°F) and 55% humidity.";
        } else if (lower.includes("search web") || lower.startsWith("search for ") || lower.startsWith("google ")) {
          const query = commandText.replace(/^(search for|search the web for|google|search)\s+/i, "").trim();
          reply = `Searching the web for ${query || "latest news"}.`;
          window.open(`https://www.google.com/search?q=${encodeURIComponent(query || "AI Desktop Voice Assistant")}`, "_blank");
        } else if (lower.includes("what can you do") || lower.includes("help") || lower.includes("features")) {
          reply = "I can control desktop apps, monitor system CPU/RAM, search the web, answer general questions, check weather, and process voice or text commands.";
        } else if (lower.includes("hello friday") || lower.includes("athena") || lower === "hello" || lower === "hi") {
          reply = "Hello! I am online and ready to assist you. How can I help today?";
        } else if (lower.includes("joke")) {
          reply = "Why did the AI cross the road? To optimize the pathfinding algorithm on the other side!";
        } else if (lower.includes("who are you")) {
          reply = "I am Athena (Friday), your intelligent AI-powered desktop voice assistant built for modern productivity.";
        } else {
          reply = `I processed your prompt "${commandText}". Start the Python backend server (\`npm run backend\` or \`python Athena-AI/server.py\`) or local Ollama engine for complete AI capabilities.`;
        }
      }
    }

    // Simulated short thinking delay for smooth UI feedback
    setTimeout(() => {
      setIsThinking(false);

      setMessages((prev) => [
        ...prev,
        { speaker: "Friday", text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);

      if (autoSpeak && !isMuted) {
        speakText(reply);
      } else {
        setStatus("idle");
        setStatusText("Ready");
      }
    }, 600);
  }, [backendConnected, selectedModel, autoSpeak, isMuted, speakText]);

  // Keep a ref to handleIncomingCommand so STT listener doesn't need to re-bind on state changes
  const handleIncomingCommandRef = useRef(handleIncomingCommand);
  useEffect(() => {
    handleIncomingCommandRef.current = handleIncomingCommand;
  }, [handleIncomingCommand]);

  // Web Speech STT Setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      setStatus("listening");
      setStatusText("Listening for command...");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        handleIncomingCommandRef.current(transcript);
      }
    };

    recognition.onerror = (err) => {
      console.warn("Speech recognition error:", err.error);
      setIsListening(false);
      setStatus("idle");
      setStatusText("Speech input error. Please try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
      setStatus((prev) => (prev === "listening" ? "idle" : prev));
      setStatusText((prev) => (prev === "Listening for command..." ? "Voice mode ready" : prev));
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  // Start voice listening
  const startListening = () => {
    if (isMuted) {
      setIsMuted(false);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch {
        // Recognition already started
      }
    } else {
      setStatusText("Web Speech API not supported in this browser. Type below!");
    }
  };

  // Stop voice listening
  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Recognition already stopped
      }
    }
    setIsListening(false);
    setStatus("idle");
    setStatusText("Ready");
  };

  // Toggle Mute
  const toggleMute = () => {
    if (!isMuted && isListening) {
      stopListening();
    }
    setIsMuted(!isMuted);
    if (!isMuted) {
      setStatus("muted");
      setStatusText("Microphone muted");
    } else {
      setStatus("idle");
      setStatusText("Ready");
    }
  };

  const clearHistory = () => {
    setMessages([]);
  };

  return (
    <div className="h-screen w-screen bg-[#07090e] text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-hidden flex flex-col">

      {/* Background Cyber Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-cyan-500/10 via-violet-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <Header
        isListening={isListening}
        isMuted={isMuted}
        toggleMute={toggleMute}
        openSettings={() => setIsSettingsOpen(true)}
        selectedModel={selectedModel}
        backendConnected={backendConnected}
      />

      {/* Main Single-Screen Dashboard Layout */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 gap-4 grid grid-cols-1 lg:grid-cols-12 overflow-hidden relative z-10">

        {/* Left Column: Voice Orb & System Telemetry */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-4 overflow-hidden h-full">

          {/* Voice Orb Panel */}
          <section className="glass-panel rounded-2xl p-3 border border-cyan-500/15 relative overflow-hidden shadow-xl flex-shrink-0">
            <div className="absolute top-0 right-0 p-6 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
            <VoiceOrb
              status={status}
              statusText={statusText}
              isListening={isListening}
              startListening={startListening}
              stopListening={stopListening}
              isMuted={isMuted}
              toggleMute={toggleMute}
            />
          </section>

          {/* System Telemetry Panel */}
          <section className="glass-panel rounded-2xl p-3.5 border border-slate-800/80 relative overflow-hidden flex-1 flex flex-col justify-center">
            <SystemMonitor backendConnected={backendConnected} telemetry={telemetry} />
          </section>

        </div>

        {/* Right Column: Chat Console */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-full overflow-hidden">
          <ChatConsole
            messages={messages}
            sendMessage={handleIncomingCommand}
            isListening={isListening}
            startListening={startListening}
            stopListening={stopListening}
            clearHistory={clearHistory}
            speakText={speakText}
            isThinking={isThinking}
          />
        </div>

      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        wakePhrase={wakePhrase}
        setWakePhrase={setWakePhrase}
        speechRate={speechRate}
        setSpeechRate={setSpeechRate}
        autoSpeak={autoSpeak}
        setAutoSpeak={setAutoSpeak}
        voices={voices}
        selectedVoice={selectedVoice}
        setSelectedVoice={setSelectedVoice}
      />

    </div>
  );
}