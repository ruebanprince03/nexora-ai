"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, Bot, Command, LoaderCircle, Plus, Send, Sparkles, User, Cpu, RotateCcw, MessageSquare } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type LocalEngine = {
  chat: { completions: { create: (args: { messages: Array<{ role: "system" | "user" | "assistant"; content: string }>; temperature?: number; max_tokens?: number }) => Promise<{ choices: Array<{ message: { content: string | null } }> }> } };
};
const MODEL_ID = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
const STORAGE_KEY = "nexora-chat-v1";
const welcome: Message = { role: "assistant", content: "Hey! I'm Nexora. Ask me anything. Your conversation is saved locally in this browser." };
const starters = ["Explain a difficult idea simply", "Help me write a professional email", "Give me ideas for a creative project"];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("AI model not loaded");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [historyReady, setHistoryReady] = useState(false);
  const engineRef = useRef<LocalEngine | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Message[];
        if (Array.isArray(parsed) && parsed.every(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")) setMessages(parsed);
      }
    } catch { /* Ignore damaged or unavailable local storage. */ }
    setHistoryReady(true);
  }, []);
  useEffect(() => {
    if (historyReady) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); } catch { setError("Browser storage is unavailable; this conversation may not be saved."); }
    }
  }, [messages, historyReady]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading, progress]);

  async function loadModel() {
    if (engineRef.current) return engineRef.current;
    if (!("gpu" in navigator)) throw new Error("This browser doesn't expose WebGPU. Try a recent version of Chrome, Edge, or Safari on a supported device.");
    setStatus("Preparing on-device AI…");
    setProgress("Connecting to the model files…");
    const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
    const engine = await CreateMLCEngine(MODEL_ID, {
      initProgressCallback: report => {
        setProgress(report.text || "Downloading and preparing the model…");
        if (report.progress >= 1) setStatus("AI ready on this device");
      }
    });
    engineRef.current = engine as unknown as LocalEngine;
    setStatus("AI ready on this device");
    setProgress("Model is ready. You can chat offline after the initial download.");
    return engineRef.current;
  }

  async function generate(history: Message[]) {
    setLoading(true); setError("");
    try {
      const engine = await loadModel();
      const result = await engine.chat.completions.create({
        messages: [
          { role: "system", content: "You are Nexora, a helpful and thoughtful AI assistant. Be clear, warm, accurate, and useful. Use short paragraphs and clear lists when helpful. Explain complex ideas simply. If unsure, say so. Never claim to have performed actions you cannot perform." },
          ...history.filter(m => m.content.trim()).slice(-12).map(m => ({ role: m.role, content: m.content }))
        ],
        temperature: 0.7,
        max_tokens: 700
      });
      const answer = result.choices?.[0]?.message?.content?.trim();
      if (!answer) throw new Error("The local model returned an empty response. Please try again.");
      setMessages(current => [...current, { role: "assistant", content: answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nexora couldn't start the local AI model. Please try again.");
    } finally { setLoading(false); }
  }

  async function send(e?: FormEvent<HTMLFormElement>, suggested?: string) {
    e?.preventDefault();
    const text = (suggested ?? input).trim();
    if (!text || loading) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next); setInput("");
    await generate(next);
  }

  async function regenerate() {
    if (loading) return;
    const lastAssistant = messages.findLastIndex(m => m.role === "assistant");
    if (lastAssistant < 0) return;
    const previous = messages.slice(0, lastAssistant);
    const lastUser = previous.findLastIndex(m => m.role === "user");
    if (lastUser < 0) return;
    const context = previous.slice(0, lastUser + 1);
    setMessages(context);
    await generate(context);
  }

  function newChat() {
    if (loading) return;
    setMessages([{ role: "assistant", content: "A fresh start! What would you like to explore?" }]);
    setError(""); setProgress("");
  }

  const canRegenerate = !loading && messages.length > 1 && messages[messages.length - 1]?.role === "assistant" && messages.some(m => m.role === "user");

  return <main className="min-h-screen bg-[#fbfbfa]">
    <header className="border-b border-neutral-200 bg-white/90 px-5 backdrop-blur"><div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between">
      <a href="/" className="flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900"><ArrowLeft size={16}/> Back to NEXORA</a>
      <a href="/" className="flex items-center gap-2 font-semibold tracking-tight text-neutral-900"><span className="grid h-8 w-8 place-items-center rounded-lg bg-neutral-900 text-white"><Command size={16}/></span>NEXORA <span className="font-normal text-neutral-400">AI</span></a>
      <span className="rounded-full border border-neutral-200 px-3 py-1 text-[11px] text-neutral-500">AI Chat</span>
    </div></header>
    <section className="mx-auto flex max-w-5xl flex-col px-4 py-8 sm:px-6">
      <div className="mb-6 text-center"><div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-violet-100 text-violet-700"><Sparkles size={20}/></div><h1 className="text-3xl font-semibold tracking-tight">What can I help with?</h1><p className="mt-2 text-sm text-neutral-500">Private, on-device AI. No API key or account needed.</p></div>
      <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-200 px-5 py-4"><span className="grid h-9 w-9 place-items-center rounded-xl bg-neutral-900 text-white"><Bot size={18}/></span><div className="min-w-0"><p className="text-sm font-semibold">Nexora Assistant</p><p className="text-[10px] text-neutral-400">{status.toUpperCase()}</p></div><button onClick={newChat} disabled={loading} className="ml-auto flex items-center gap-1.5 rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-600 hover:bg-neutral-50 disabled:opacity-40"><Plus size={14}/> New chat</button></div>
        <div className="min-h-[420px] max-h-[58vh] space-y-5 overflow-y-auto bg-[#fdfdfc] p-5 sm:p-7">
          {messages.map((m, i) => <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>{m.role === "assistant" && <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700"><Bot size={16}/></span>}<div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${m.role === "user" ? "bg-neutral-900 text-white" : "border border-neutral-200 bg-white text-neutral-700"}`}>{m.content}</div>{m.role === "user" && <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-neutral-200 text-neutral-600"><User size={16}/></span>}</div>)}
          {loading && <div className="flex items-center gap-3 text-sm text-neutral-400"><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-100 text-violet-700"><Bot size={16}/></span><LoaderCircle size={16} className="animate-spin"/> {status.includes("Preparing") ? "Preparing your local AI…" : "Nexora is thinking…"}</div>}
          {progress && <div className="ml-11 text-xs text-neutral-500">{progress}</div>}
          {error && <div className="ml-11 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">{error}</div>}<div ref={bottom}/>
        </div>
        {messages.length === 1 && !loading && <div className="flex flex-wrap gap-2 border-t border-neutral-100 px-5 py-4">{starters.map(s => <button key={s} onClick={() => send(undefined, s)} className="rounded-full border border-neutral-200 px-3 py-2 text-xs text-neutral-600 hover:bg-neutral-50">{s}</button>)}</div>}
        {canRegenerate && <div className="px-5 pb-1"><button onClick={regenerate} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"><RotateCcw size={13}/> Regenerate response</button></div>}
        <form onSubmit={send} className="m-4 flex gap-2 rounded-2xl border border-neutral-200 bg-white p-2 pl-4 shadow-sm"><input value={input} onChange={e => setInput(e.target.value)} disabled={loading} placeholder="Message Nexora..." className="min-w-0 flex-1 bg-transparent text-sm outline-none disabled:opacity-50"/><button disabled={loading || !input.trim()} aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white hover:bg-neutral-700 disabled:opacity-30"><Send size={16}/></button></form>
        <div className="flex items-center justify-center gap-2 px-5 pb-3 text-center text-[10px] text-neutral-400"><Cpu size={12}/> Runs on this device · First load needs an internet connection</div>
        <p className="px-5 pb-4 text-center text-[10px] text-neutral-400">Chat is saved in this browser only. Clearing browser data removes it. AI can make mistakes.</p>
      </div>
    </section>
  </main>;
}
