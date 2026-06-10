import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  MessageSquareText,
  FileText,
  Image as ImageIcon,
  Pill,
  MessagesSquare,
  Trash2,
} from "lucide-react";
import { Shell } from "@/components/Shell";
import { Disclaimer } from "@/components/Disclaimer";
import { Markdown } from "@/components/Markdown";
import { loadHistory, clearHistory, type HistoryEntry, type HistoryType } from "@/utils/history";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — MediAssist AI" },
      { name: "description", content: "Your past analyses, chats, and reports." },
    ],
  }),
  component: HistoryPage,
});

const ICONS: Record<HistoryType, typeof MessageSquareText> = {
  symptom: MessageSquareText,
  report: FileText,
  image: ImageIcon,
  medicine: Pill,
  chat: MessagesSquare,
};

const LABELS: Record<HistoryType, string> = {
  symptom: "Symptom",
  report: "Report",
  image: "Image",
  medicine: "Medicine",
  chat: "Chat",
};

function HistoryPage() {
  const [items, setItems] = useState<HistoryEntry[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setItems(loadHistory());
    update();
    window.addEventListener("mediassist:history", update);
    return () => window.removeEventListener("mediassist:history", update);
  }, []);

  return (
    <Shell>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">History</h1>
          <p className="text-sm text-muted-foreground">
            Your past analyses are stored locally on this device.
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={() => {
              if (confirm("Clear all history?")) clearHistory();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-destructive/50 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center text-sm text-muted-foreground">
          No history yet. Use any of the tools to start building your timeline.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((it) => {
            const Icon = ICONS[it.type];
            const isOpen = open === it.id;
            return (
              <motion.div
                key={it.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-border bg-card"
              >
                <button
                  onClick={() => setOpen(isOpen ? null : it.id)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        {LABELS[it.type]}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(it.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-sm font-medium">{it.title}</div>
                  </div>
                </button>
                {isOpen && (
                  <div className="border-t border-border px-4 py-3">
                    <Markdown text={it.output} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="mt-4">
        <Disclaimer />
      </div>
    </Shell>
  );
}
