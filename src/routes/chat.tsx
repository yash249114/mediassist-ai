import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useServerFn } from "@tanstack/react-start";
import { Send, Loader2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Disclaimer } from "@/components/Disclaimer";
import { Markdown } from "@/components/Markdown";
import { healthQuestion } from "@/lib/ai/medi.functions";
import { saveHistory } from "@/utils/history";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Health Chat — MediAssist AI" },
      { name: "description", content: "Ask general healthcare questions and get educational answers." },
    ],
  }),
  component: ChatPage,
});

type Msg = { role: "user" | "assistant"; text: string };
const KEY = "mediassist.chat.history";

const SUGGESTIONS = [
  "What causes diabetes?",
  "How much water should I drink daily?",
  "What is hypertension?",
  "How can I improve my sleep?",
];

function ChatPage() {
  const run = useServerFn(healthQuestion);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setMessages(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(messages));
    } catch {}
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await run({ data: { question: q } });
      setMessages((m) => [...m, { role: "assistant", text: res.reply }]);
      saveHistory({ type: "chat", title: q.slice(0, 80), input: q, output: res.reply });
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: `⚠️ ${e instanceof Error ? e.message : "Something went wrong."}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell>
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Health Chat</h1>
        <p className="text-sm text-muted-foreground">
          Ask any general healthcare question. Educational answers only.
        </p>
      </div>

      <div
        ref={scrollRef}
        className="space-y-3 overflow-y-auto rounded-2xl border border-border bg-card/40 p-4"
        style={{ minHeight: "50vh", maxHeight: "65vh" }}
      >
        {messages.length === 0 && (
          <div className="space-y-3 py-6">
            <p className="text-center text-sm text-muted-foreground">Try one of these:</p>
            <div className="mx-auto flex max-w-md flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs hover:border-primary/50 hover:bg-primary/5"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
          >
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                  : "max-w-[90%] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3"
              }
            >
              {m.role === "user" ? m.text : <Markdown text={m.text} />}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-3 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a health question…"
          className="flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          <Send className="h-4 w-4" /> Send
        </button>
      </form>

      <div className="mt-3">
        <Disclaimer />
      </div>
    </Shell>
  );
}
