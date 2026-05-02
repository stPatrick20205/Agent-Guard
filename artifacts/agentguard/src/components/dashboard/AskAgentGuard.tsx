import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, Loader2, Sparkles, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTED = [
  "What's my biggest risk right now?",
  "Why are actions getting blocked?",
  "Suggest a rule to add.",
];

export function AskAgentGuard() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question || loading) return;
    setMessages((m) => [...m, { role: "user", content: question }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.answer ?? data.error ?? "Something went wrong." },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Couldn't reach the assistant. Try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-40 h-12 px-4 rounded-full flex items-center gap-2 text-sm font-semibold shadow-2xl transition-all hover:scale-105"
        style={{
          background: "linear-gradient(135deg, hsl(257 55% 57%), hsl(28 91% 54%))",
          color: "white",
          boxShadow: "0 8px 32px hsl(257 55% 57% / 0.4)",
        }}
        data-testid="ask-agentguard-toggle"
      >
        {open ? <X className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        Ask AgentGuard
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed bottom-24 right-6 z-40 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] rounded-2xl flex flex-col overflow-hidden"
            style={{
              background: "hsl(240 18% 7%)",
              border: "1px solid hsl(240 15% 16%)",
              boxShadow: "0 24px 80px hsl(240 30% 2% / 0.6)",
            }}
          >
            <div
              className="px-4 py-3 flex items-center gap-2.5"
              style={{ borderBottom: "1px solid hsl(240 15% 14%)" }}
            >
              <div
                className="h-7 w-7 rounded-lg flex items-center justify-center"
                style={{
                  background: "hsl(257 55% 57% / 0.15)",
                  border: "1px solid hsl(257 55% 57% / 0.30)",
                }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: "hsl(257 70% 75%)" }} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-white">Ask AgentGuard</div>
                <div className="text-[11px]" style={{ color: "hsl(215 16% 50%)" }}>
                  Your AI safety co-pilot
                </div>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {messages.length === 0 && !loading && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <MessageCircle
                      className="h-5 w-5 mt-1 flex-shrink-0"
                      style={{ color: "hsl(215 16% 50%)" }}
                    />
                    <div className="text-sm leading-relaxed" style={{ color: "hsl(210 20% 78%)" }}>
                      Hi! I can summarise your activity, explain blocked actions, and suggest rules.
                      Try one of these:
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2">
                    {SUGGESTED.map((s) => (
                      <button
                        key={s}
                        onClick={() => ask(s)}
                        className="w-full text-left text-xs px-3 py-2 rounded-lg transition-colors hover:bg-white/[0.04]"
                        style={{
                          background: "hsl(240 18% 9%)",
                          border: "1px solid hsl(240 15% 14%)",
                          color: "hsl(210 20% 75%)",
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words"
                    style={
                      m.role === "user"
                        ? {
                            background: "hsl(257 55% 57% / 0.18)",
                            border: "1px solid hsl(257 55% 57% / 0.35)",
                            color: "hsl(210 30% 92%)",
                          }
                        : {
                            background: "hsl(240 18% 9%)",
                            border: "1px solid hsl(240 15% 14%)",
                            color: "hsl(210 20% 85%)",
                          }
                    }
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div
                    className="rounded-2xl px-3.5 py-2.5 text-sm flex items-center gap-2"
                    style={{
                      background: "hsl(240 18% 9%)",
                      border: "1px solid hsl(240 15% 14%)",
                      color: "hsl(215 16% 55%)",
                    }}
                  >
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Thinking…
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="p-3 flex gap-2"
              style={{ borderTop: "1px solid hsl(240 15% 14%)" }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about your AI safety…"
                className="flex-1 text-sm rounded-lg px-3 py-2 outline-none focus:ring-1"
                style={{
                  background: "hsl(240 18% 9%)",
                  border: "1px solid hsl(240 15% 16%)",
                  color: "hsl(210 30% 90%)",
                }}
                data-testid="ask-agentguard-input"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="h-9 w-9 rounded-lg flex items-center justify-center transition-opacity disabled:opacity-40"
                style={{
                  background: "linear-gradient(135deg, hsl(257 55% 57%), hsl(28 91% 54%))",
                  color: "white",
                }}
                data-testid="ask-agentguard-send"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
