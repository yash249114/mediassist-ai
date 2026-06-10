import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

export function EmergencyAlert({
  matches,
  onDismiss,
}: {
  matches: string[];
  onDismiss: () => void;
}) {
  return (
    <AnimatePresence>
      {matches.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-destructive bg-card shadow-xl"
          >
            <div className="bg-destructive px-5 py-4 text-destructive-foreground">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" />
                <div>
                  <h2 className="text-lg font-semibold">Possible Emergency Detected</h2>
                  <p className="mt-1 text-sm opacity-95">
                    Seek immediate medical attention. Call your local emergency number now.
                  </p>
                </div>
                <button
                  onClick={onDismiss}
                  className="ml-auto rounded-md p-1 hover:bg-white/10"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="space-y-3 px-5 py-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Detected keywords
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {matches.map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={onDismiss}
                className="w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                I understand — continue
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
