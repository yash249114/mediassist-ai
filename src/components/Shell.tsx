import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Activity,
  LayoutDashboard,
  MessageSquareText,
  FileText,
  Image as ImageIcon,
  Pill,
  MessagesSquare,
  History,
  Menu,
  X,
} from "lucide-react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/symptoms", label: "Symptom Checker", icon: MessageSquareText },
  { to: "/report", label: "Report Analyzer", icon: FileText },
  { to: "/image", label: "Image Analyzer", icon: ImageIcon },
  { to: "/medicine", label: "Medicine", icon: Pill },
  { to: "/chat", label: "Health Chat", icon: MessagesSquare },
  { to: "/history", label: "History", icon: History },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({
    select: (r) => r.location.pathname,
  });

  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-border bg-card transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold"
            onClick={() => setOpen(false)}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="h-4 w-4" />
            </span>
            MediAssist AI
          </Link>

          <button
            onClick={() => setOpen(false)}
            className="md:hidden"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="space-y-1 overflow-y-auto p-3"
          style={{ height: "calc(100vh - 120px)" }}
        >
          {NAV.map((n) => {
            const active = path === n.to;

            return (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-3 left-3 right-3 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
          Educational use only. Not medical advice.
        </div>
      </aside>

      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>

          <span className="font-semibold">MediAssist AI</span>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-5xl px-4 py-6 md:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}