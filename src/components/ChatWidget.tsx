"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; error?: boolean; sources?: string[] };

const MAX_CHARS = 500;

const UI = {
  en: {
    subtitle: "AI assistant · answers from this site only",
    greeting: `Hi! I'm an AI assistant that answers questions about ${site.shortName} using only the information on this site. You can ask in English or Arabic.`,
    suggestions: [
      "What has he built with Flutter?",
      "Tell me about the Specto app",
      "Does he have AI / RAG experience?",
      "How can I contact him?",
    ],
    placeholder: "Ask about projects, skills, experience…",
    sources: "Sources",
    disclaimer: `AI can make mistakes. For anything important, email ${site.email}.`,
    other: "العربية",
  },
  ar: {
    subtitle: "مساعد ذكي · يجيب من محتوى هذا الموقع فقط",
    greeting: `أهلاً! أنا مساعد ذكي أجيب عن أسئلتك حول عمر من المعلومات الموجودة في هذا الموقع فقط. يمكنك السؤال بالعربية أو الإنجليزية.`,
    suggestions: [
      "ما خبرة عمر في الذكاء الاصطناعي و RAG؟",
      "حدثني عن تطبيق Specto",
      "ما المشاريع التي بناها باستخدام Flutter؟",
      "كيف أتواصل معه؟",
    ],
    placeholder: "اسأل عن المشاريع أو المهارات أو الخبرة…",
    sources: "المصادر",
    disclaimer: `قد يخطئ الذكاء الاصطناعي. للأمور المهمة راسل ${site.email}.`,
    other: "English",
  },
};
type Lang = keyof typeof UI;
const hasArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const t = UI[lang];


  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  // Focus the input when opened; Escape closes and returns focus to the launcher.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_CHARS);
    if (!question || loading) return;
    if (hasArabic(question)) setLang("ar");

    // Send only real conversation turns (skip error bubbles).
    const payload = [...messages.filter((m) => !m.error), { role: "user" as const, content: question }].map(
      ({ role, content }) => ({ role, content }),
    );
    setMessages((m) => [...m, { role: "user", content: question }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let started = false;
    // Appends to the assistant bubble for this answer, creating it on the first event.
    const patch = (fn: (m: Msg) => Msg) =>
      setMessages((m) => {
        if (!started) {
          started = true;
          return [...m, fn({ role: "assistant", content: "" })];
        }
        return [...m.slice(0, -1), fn(m[m.length - 1])];
      });

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payload }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        patch((m) => ({ ...m, content: data.error ?? "Something went wrong. Please try again.", error: true }));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as { type: string; text?: string; items?: string[]; message?: string };
          if (ev.type === "text") {
            setLoading(false);
            patch((m) => ({ ...m, content: m.content + ev.text }));
          } else if (ev.type === "sources") patch((m) => ({ ...m, sources: ev.items }));
          else if (ev.type === "error") patch((m) => ({ ...m, content: m.content || (ev.message ?? ""), error: !m.content }));
        }
      }
      if (!started) patch((m) => ({ ...m, content: "I couldn't come up with an answer. Please rephrase your question.", error: true }));
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      patch((m) => ({ ...m, content: "Couldn't reach the server. Check your connection and try again.", error: true }));
    } finally {
      setLoading(false);
    }
  }

  const onlyGreeting = messages.length === 0;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            role="dialog"
            aria-label={`Ask ${site.shortName}`}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            dir={lang === "ar" ? "rtl" : "ltr"}
            className="fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-border bg-surface/95 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:right-6"
          >
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-white">
                <Sparkles className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold leading-tight">Ask Omar</p>
                <p className="truncate text-xs text-muted">{t.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLang(lang === "en" ? "ar" : "en")}
                lang={lang === "en" ? "ar" : "en"}
                className="rounded-full px-2.5 py-1 text-xs text-muted transition hover:bg-white/[0.07] hover:text-fg"
              >
                {t.other}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  launcherRef.current?.focus();
                }}
                aria-label="Close chat"
                className="rounded-full p-1.5 text-muted transition hover:bg-white/[0.07] hover:text-fg"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </header>

            <div ref={listRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {[{ role: "assistant", content: t.greeting } as Msg, ...messages].map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div
                    dir="auto"
                    className={cn(
                      "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                      m.role === "user"
                        ? "rounded-br-md bg-gradient-to-r from-accent to-accent-2 text-white"
                        : m.error
                          ? "rounded-bl-md border border-red-400/30 bg-red-400/10 text-red-200"
                          : "rounded-bl-md bg-surface-2 text-fg",
                    )}
                  >
                    {m.content}
                    {m.sources && m.sources.length > 0 && (
                      <p className="mt-2 border-t border-border pt-1.5 text-[11px] text-muted">
                        {t.sources}: {m.sources.join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start" aria-label="Omar's assistant is typing">
                  <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-3">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="size-1.5 animate-bounce rounded-full bg-muted"
                        style={{ animationDelay: `${d * 120}ms` }}
                      />
                    ))}
                  </span>
                </div>
              )}

              {onlyGreeting && !loading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {t.suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-border bg-white/[0.03] px-3 py-1.5 text-start text-xs text-muted transition hover:border-accent hover:text-fg"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t border-border p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={MAX_CHARS}
                  placeholder={t.placeholder}
                  dir="auto"
                  aria-label="Your question"
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-full border border-border bg-white/[0.03] px-4 py-2.5 text-sm text-fg placeholder:text-muted/70 transition focus:border-accent focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send question"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-r from-accent to-accent-2 text-white transition hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-muted/80">
                {t.disclaimer}
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={launcherRef}
        type="button"
        onClick={() => {
          // First open: start in Arabic for visitors whose browser is set to Arabic.
          if (!open && messages.length === 0 && navigator.language?.toLowerCase().startsWith("ar")) setLang("ar");
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-label={open ? "Close Ask Omar chat" : "Open Ask Omar chat"}
        className="fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-2 px-4 py-3 text-sm font-medium text-white shadow-[0_8px_30px_-10px_rgba(124,108,255,0.8)] transition hover:brightness-110 active:scale-95 sm:right-6"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <MessageCircle className="size-5" aria-hidden="true" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask Omar"}</span>
      </button>
    </>
  );
}
