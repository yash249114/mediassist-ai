import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useServerFn } from "@tanstack/react-start";
import { Send, Loader2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Disclaimer } from "@/components/Disclaimer";
import { Markdown } from "@/components/Markdown";
import { EmergencyAlert } from "@/components/EmergencyAlert";
import { checkSymptoms } from "@/lib/ai/medi.functions";
import { detectEmergency } from "@/utils/emergencyKeywords";
import { saveHistory } from "@/utils/history";

export const Route = createFileRoute("/symptoms")({
  head: () => ({
    meta: [
      { title: "Symptom Checker — MediAssist AI" },
      {
        name: "description",
        content:
          "Describe your symptoms and get AI-generated possible causes, severity estimates, self-care tips, and red flags.",
      },
      { property: "og:title", content: "Symptom Checker — MediAssist AI" },
      {
        property: "og:description",
        content:
          "Educational AI symptom checker: possible causes, severity, self-care, and when to see a doctor.",
      },
      { property: "og:url", content: "/symptoms" },
    ],
    links: [{ rel: "canonical", href: "/symptoms" }],
  }),
  component: SymptomsPage,
});

type Msg = { role: "user" | "assistant"; text: string };
const STORAGE_KEY = "mediassist.symptoms.history";

function SymptomsPage() {
  const run = useServerFn(checkSymptoms);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [emergencyMatches, setEmergencyMatches] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setMessages(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {}
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const matches = detectEmergency(text);
    if (matches.length) setEmergencyMatches(matches);

    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await run({ data: { symptoms: text } });
      setMessages((m) => [...m, { role: "assistant", text: res.reply }]);
      saveHistory({ type: "symptom", title: text.slice(0, 80), input: text, output: res.reply });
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
      <EmergencyAlert matches={emergencyMatches} onDismiss={() => setEmergencyMatches([])} />
      <div className="flex flex-col">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-foreground">Symptom Checker</h1>
          <p className="text-sm text-muted-foreground">
            Describe what you're feeling. The more detail, the better.
          </p>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-border bg-card/40 p-4"
          style={{ minHeight: "50vh" }}
        >
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center text-sm text-muted-foreground">
              <p>Try: "I've had a fever and headache since yesterday."</p>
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
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking…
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
            placeholder="Describe your symptoms…"
            aria-label="Describe your symptoms"
            className="flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>

        <div className="mt-3">
          <Disclaimer />
        </div>
      </div>
    </Shell>
  );
}
