import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { useServerFn } from "@tanstack/react-start";
import { Upload, Loader2, X, Image as ImageIcon } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Disclaimer } from "@/components/Disclaimer";
import { Markdown } from "@/components/Markdown";
import { analyzeImage } from "@/lib/ai/medi.functions";
import { saveHistory } from "@/utils/history";

export const Route = createFileRoute("/image")({
  head: () => ({
    meta: [
      { title: "Image Analyzer — MediAssist AI" },
      { name: "description", content: "Upload a medical image for AI visual analysis." },
    ],
  }),
  component: ImagePage,
});

const MAX = 8 * 1024 * 1024;

function toDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
}

function ImagePage() {
  const run = useServerFn(analyzeImage);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pick = (f: File) => {
    if (f.size > MAX) {
      setError("File too large. Please use an image under 8 MB.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
    setResult(null);
  };

  const submit = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    try {
      const dataUrl = await toDataUrl(file);
      const res = await run({ data: { mimeType: file.type, dataUrl, note: note || undefined } });
      setResult(res.reply);
      saveHistory({
        type: "image",
        title: file.name,
        input: note || "(image upload)",
        output: res.reply,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to analyze image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell>
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Image Analyzer</h1>
        <p className="text-sm text-muted-foreground">
          Upload a skin photo, scan screenshot, or other medical image for AI analysis.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        {!file ? (
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-10 text-center hover:border-primary/50 hover:bg-primary/5">
            <Upload className="h-7 w-7 text-muted-foreground" />
            <div className="text-sm font-medium">Click to upload an image</div>
            <div className="text-xs text-muted-foreground">JPG or PNG · up to 8 MB</div>
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) pick(f);
              }}
            />
          </label>
        ) : (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-border">
              {preview && (
                <img src={preview} alt="preview" className="max-h-72 w-full object-contain bg-muted/20" />
              )}
              <button
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                  setResult(null);
                }}
                className="absolute right-2 top-2 rounded-full bg-background/80 p-1 hover:bg-background"
                aria-label="Remove"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional: add a note (e.g. 'rash on forearm, itchy for 3 days')"
              rows={2}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        )}

        <button
          onClick={submit}
          disabled={!file || loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing…</> : <><ImageIcon className="h-4 w-4" /> Analyze image</>}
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
    </Shell>
  );
}
