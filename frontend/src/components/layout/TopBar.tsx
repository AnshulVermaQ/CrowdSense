import { Menu } from "lucide-react";
import type { Session } from "@/types";

interface Props {
  onMenu: () => void;
  session: Session | null;
}

export function TopBar({ onMenu, session }: Props) {
  const date = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const initials = (session?.name ?? "U").slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center border-b border-border/60 bg-card/70 px-4 backdrop-blur-xl sm:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-md p-2 hover:bg-muted lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </button>
      <div className="ml-auto flex items-center gap-4">
        <span className="hidden text-sm text-muted-foreground md:block">{date}</span>
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-full bg-gradient-primary text-sm font-semibold text-primary-foreground">
            {initials}
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-medium">{session?.name ?? "User"}</p>
            <p className="text-xs text-muted-foreground">{session?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
