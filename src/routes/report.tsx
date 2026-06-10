import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { useServerFn } from "@tanstack/react-start";
import { Upload, Loader2, FileText, X } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Disclaimer } from "@/components/Disclaimer";
import { Markdown } from "@/components/Markdown";
import { analyzeReport } from "@/lib/ai/medi.functions";
import { saveHistory } from "@/utils/history";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report Analyzer — MediAssist AI" },
      {
        name: "description",
        content:
          "Upload a medical report (PDF, JPG, PNG) for a plain-language AI summary, key findings, and abnormal values.",
      },
      { property: "og:title", content: "Report Analyzer — MediAssist AI" },
      {
        property: "og:description",
        content:
          "Plain-language AI summaries of lab and medical reports — key findings, abnormal values, and questions for your doctor.",
      },
      { property: "og:url", content: "/report" },
    ],
    links: [{ rel: "canonical", href: "/report" }],
  }),
  component: ReportPage,
});

const MAX_BYTES = 8 * 1024 * 1024;

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function ReportPage() {
  const run = useServerFn(analyzeReport);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    if (!file || loading) return;
    setError(null);
    setResult(null);
    if (file.size > MAX_BYTES) {
      setError("File too large. Please use a file under 8 MB.");
      return;
    }
    setLoading(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await run({
        data: { filename: file.name, mimeType: file.type, dataUrl },
      });
      setResult(res.reply);
      saveHistory({ type: "report", title: file.name, input: file.name, output: res.reply });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to analyze report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell>
      <div>
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-foreground">Report Analyzer</h1>
          <p className="text-sm text-muted-foreground">
            Upload a medical report — we'll explain it in plain language.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          {!file ? (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-10 text-center transition-colors hover:border-primary/50 hover:bg-primary/5">
              <Upload className="h-7 w-7 text-muted-foreground" />
              <div className="text-sm font-medium text-foreground">
                Click to upload a report
              </div>
              <div className="text-xs text-muted-foreground">PDF, JPG, or PNG · up to 8 MB</div>
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setFile(f);
                }}
              />
            </label>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3">
              <FileText className="h-5 w-5 text-primary" />
              <div className="flex-1 truncate text-sm">
                <div className="truncate font-medium text-foreground">{file.name}</div>
                <div className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(0)} KB · {file.type || "unknown"}
                </div>
              </div>
              <button
                onClick={() => {
                  setFile(null);
                  setResult(null);
                  setError(null);
                }}
                className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label="Remove"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            onClick={onSubmit}
            disabled={!file || loading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              "Analyze report"
            )}
          </button>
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
              AI Analysis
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
