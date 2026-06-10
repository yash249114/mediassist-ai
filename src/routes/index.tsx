import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  MessageSquareText,
  FileText,
  Image as ImageIcon,
  Pill,
  MessagesSquare,
  History as HistoryIcon,
  ArrowRight,
  Activity,
  BarChart3,
} from "lucide-react";
import { Shell } from "@/components/Shell";
import { Disclaimer } from "@/components/Disclaimer";
import { loadHistory, countByType, type HistoryEntry } from "@/utils/history";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediAssist AI — Your AI healthcare copilot" },
      {
        name: "description",
        content:
          "Check symptoms, analyze reports & images, explain medicines, and ask health questions. Educational guidance powered by AI.",
      },
      { property: "og:title", content: "MediAssist AI" },
      {
        property: "og:description",
        content: "AI-powered symptom checker, report & image analyzer, medicine explainer, and health chat.",
      },
    ],
  }),
  component: Dashboard,
});

const CARDS = [
  { to: "/symptoms" as const, title: "Symptom Checker", desc: "Describe how you feel and get possible causes.", icon: MessageSquareText },
  { to: "/report" as const, title: "Report Analyzer", desc: "Upload PDFs or images of lab reports.", icon: FileText },
  { to: "/image" as const, title: "Image Analyzer", desc: "Upload skin photos or scan screenshots.", icon: ImageIcon },
  { to: "/medicine" as const, title: "Medicine Explainer", desc: "Look up uses, side effects, and interactions.", icon: Pill },
  { to: "/chat" as const, title: "Health Chat", desc: "General healthcare questions, explained simply.", icon: MessagesSquare },
  { to: "/history" as const, title: "History", desc: "Revisit your previous analyses.", icon: HistoryIcon },
];

function Dashboard() {
  const [items, setItems] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const update = () => setItems(loadHistory());
    update();
    window.addEventListener("mediassist:history", update);
    return () => window.removeEventListener("mediassist:history", update);
  }, []);

  const counts = countByType(items);
  const totalAnalyses = items.length;
  const reportsUploaded = (counts.report ?? 0) + (counts.image ?? 0);
  const questionsAsked = (counts.chat ?? 0) + (counts.symptom ?? 0) + (counts.medicine ?? 0);
  const recent = items.slice(0, 5);

  return (
    <Shell>
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Welcome to MediAssist AI</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Your educational healthcare copilot — symptoms, reports, images, medicines, and more.
        </p>
      </motion.section>

      {/* Stats */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Total Analyses" value={totalAnalyses} icon={BarChart3} />
        <Stat label="Reports & Images" value={reportsUploaded} icon={FileText} />
        <Stat label="Questions Asked" value={questionsAsked} icon={Activity} />
      </div>

      {/* Tools */}
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tools</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((c, i) => (
          <motion.div
            key={c.to}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Link
              to={c.to}
              className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <c.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold">{c.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.desc}</p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent activity */}
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Recent Activity
      </h2>
      {recent.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-center text-sm text-muted-foreground">
          No activity yet. Pick a tool above to get started.
        </div>
      ) : (
        <div className="space-y-2">
          {recent.map((r) => (
            <Link
              key={r.id}
              to="/history"
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 hover:border-primary/40"
            >
              <div className="min-w-0">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">{r.type}</div>
                <div className="truncate text-sm font-medium">{r.title}</div>
              </div>
              <div className="text-xs text-muted-foreground">
                {new Date(r.timestamp).toLocaleDateString()}
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Disclaimer />
      </div>
    </Shell>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof BarChart3;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}
