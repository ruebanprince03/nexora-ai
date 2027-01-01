"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, Bot, Command, LoaderCircle, Plus, Send, Sparkles, User } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
const starters = ["Explain a difficult idea simply","Help me write a professional email","Give me ideas for a creative project"];

export default function ChatPage() {
  const [messages,setMessages] = useState<Message[]>([{role:"assistant",content:"Hey! I'm Nexora, your AI assistant. What would you like to explore today?"}]);
  const [input,setInput] = useState("");
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(()=>{bottom.current?.scrollIntoView({behavior:"smooth"});},[messages,loading]);

  async function send(e?:FormEvent<HTMLFormElement>, suggested?:string) {
    e?.preventDefault();
    const text=(suggested ?? input).trim();
    if(!text || loading) return;
    const next=[...messages,{role:"user" as const,content:text}];
    setMessages(next); setInput(""); setError(""); setLoading(true);
    try {
      const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || "Nexora couldn't respond. Please try again.");
      setMessages(current=>[...current,{role:"assistant",content:data.text}]);
    } catch(err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  return <main className="min-h-screen bg-[#fbfbfa]">
    <header className="border-b border-neutral-200 bg-white/90 px-5 backdrop-blur"><div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between">
      <a href="/" className="flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900"><ArrowLeft size={16}/> Back to NEXORA</a>
      <a href="/" className="flex items-center gap-2 font-semibold tracking-tight text-neutral-900"><span className="grid h-8 w-8 place-items-center rounded-lg bg-neutral-900 text-white"><Command size={16}/></span>NEXORA <span className="font-normal text-neutral-400">AI</span></a>
      <span className="rounded-full border border-neutral-200 px-3 py-1 text-[11px] text-neutral-500">AI Chat</span>
    </div></header>
    <section className="mx-auto flex max-w-5xl flex-col px-4 py-8 sm:px-6">
      <div className="mb-6 text-center"><div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-violet-100 text-violet-700"><Sparkles size={20}/></div><h1 className="text-3xl font-semibold tracking-tight">What can I help with?</h1><p className="mt-2 text-sm text-neutral-500">Ask anything. Explore ideas. Make something happen.</p></div>
      <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-neutral-200 px-5 py-4"><span className="grid h-9 w-9 place-items-center rounded-xl bg-neutral-900 text-white"><Bot size={18}/></span><div><p className="text-sm font-semibold">Nexora Assistant</p><p className="text-[10px] text-neutral-400">POWERED BY AI GATEWAY</p></div><button onClick={()=>{setMessages([{role:"assistant",content:"A fresh start! What would you like to explore?"}]);setError("");}} className="ml-auto flex items-center gap-1.5 rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-600 hover:bg-neutral-50"><Plus size={14}/> New chat</button></div>
        <div className="min-h-[420px] max-h-[58vh] space-y-5 overflow-y-auto bg-[#fdfdfc] p-5 sm:p-7">
          {messages.map((m,i)=><div key={i} className={`flex gap-3 ${m.role==="user"?"justify-end":""}`}>{m.role==="assistant"&&<span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700"><Bot size={16}/></span>}<div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${m.role==="user"?"bg-neutral-900 text-white":"border border-neutral-200 bg-white text-neutral-700"}`}>{m.content}</div>{m.role==="user"&&<span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-neutral-200 text-neutral-600"><User size={16}/></span>}</div>)}
          {loading&&<div className="flex items-center gap-3 text-sm text-neutral-400"><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-100 text-violet-700"><Bot size={16}/></span><LoaderCircle size={16} className="animate-spin"/> Nexora is thinking…</div>}
          {error&&<div className="ml-11 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">{error}</div>}<div ref={bottom}/>
        </div>
        {messages.length===1&&!loading&&<div className="flex flex-wrap gap-2 border-t border-neutral-100 px-5 py-4">{starters.map(s=><button key={s} onClick={()=>send(undefined,s)} className="rounded-full border border-neutral-200 px-3 py-2 text-xs text-neutral-600 hover:bg-neutral-50">{s}</button>)}</div>}
        <form onSubmit={send} className="m-4 flex gap-2 rounded-2xl border border-neutral-200 bg-white p-2 pl-4 shadow-sm"><input value={input} onChange={e=>setInput(e.target.value)} disabled={loading} placeholder="Message Nexora..." className="min-w-0 flex-1 bg-transparent text-sm outline-none disabled:opacity-50"/><button disabled={loading||!input.trim()} aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white hover:bg-neutral-700 disabled:opacity-30"><Send size={16}/></button></form>
        <p className="px-5 pb-4 text-center text-[10px] text-neutral-400">AI can make mistakes. Avoid sharing sensitive personal information.</p>
      </div>
    </section>
  </main>;
}
