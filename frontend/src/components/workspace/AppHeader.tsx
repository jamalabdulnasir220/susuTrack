import { CircleDollarSign, LogOut } from "lucide-react";
import type { User } from "../../types";

type AppHeaderProps = {
  user: User;
  onLogout: () => void;
};

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-slate-950 text-emerald-300">
            <CircleDollarSign size={22} />
          </div>
          <div>
            <p className="text-lg font-semibold">SusuTrack</p>
            <p className="text-sm text-slate-500">{user.name}</p>
          </div>
        </div>
        <button className="icon-button" type="button" onClick={onLogout} aria-label="Logout" title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
