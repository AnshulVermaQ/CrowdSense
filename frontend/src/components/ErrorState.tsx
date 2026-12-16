import { AlertTriangle } from "lucide-react";
export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-xl border border-critical/30 bg-critical-soft p-8 text-center"
    >
      <AlertTriangle className="size-8 text-critical" />
      <p className="font-medium">{message}</p>
      <button
        onClick={onRetry}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Try again
      </button>
    </div>
  );
}
