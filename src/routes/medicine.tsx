import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { useServerFn } from "@tanstack/react-start";
import { Search, Loader2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Disclaimer } from "@/components/Disclaimer";
import { Markdown } from "@/components/Markdown";
import { explainMedicine } from "@/lib/ai/medi.functions";
import { saveHistory } from "@/utils/history";

export const Route = createFileRoute("/medicine")({
  head: () => ({
    meta: [
      { title: "Medicine Explainer — MediAssist AI" },
      {
        name: "description",
        content:
          "Look up uses, side effects, precautions, and drug interactions for any medicine — explained in plain language by AI.",
      },
      { property: "og:title", content: "Medicine Explainer — MediAssist AI" },
      {
        property: "og:description",
        content:
          "Plain-language explanations of medicines: uses, side effects, precautions, and interactions.",
      },
      { property: "og:url", content: "/medicine" },
    ],
    links: [{ rel: "canonical", href: "/medicine" }],
  }),
  component: MedicinePage,
});

const SUGGESTIONS = ["Paracetamol", "Ibuprofen", "Amoxicillin", "Metformin", "Aspirin"];

function MedicinePage() {
  const run = useServerFn(explainMedicine);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (med?: string) => {
    const value = (med ?? name).trim();
    if (!value || loading) return;
    setName(value);
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await run({ data: { medicine: value } });
      setResult(res.reply);
      saveHistory({ type: "medicine", title: value, input: value, output: res.reply });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load explanation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell>
      <div>
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-foreground">Medicine Explainer</h1>
          <p className="text-sm text-muted-foreground">
            Enter a medicine name to learn what it does and what to watch for.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Paracetamol"
              aria-label="Medicine name"
              className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Explain"}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => submit(s)}
              disabled={loading}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-2xl border border-border bg-card p-5"
          >
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {name}
            </h2>
            <Markdown text={result} />
          </motion.div>
        )}

        <div className="mt-4">
          <Disclaimer />
        </div>
      </div>
    </Shell>
  );
}
