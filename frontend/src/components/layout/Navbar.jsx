import { useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Sparkles, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isDashboard = location.pathname === "/";
  const isAddPage = location.pathname === "/add-associate";

  return (
    <header className="glass-nav sticky top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="group flex items-center gap-3 text-left"
        >
          <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/30">
            <span className="relative z-10">AH</span>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_50%)]" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-base font-bold tracking-tight text-slate-900 group-hover:text-blue-700">
              Associate Hub
              </p>
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <p className="text-xs font-medium text-slate-500">
              Innova Solutions · Resource Management
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/80 p-1 shadow-sm">
          <Button
            variant={isDashboard ? "default" : "ghost"}
            size="sm"
            className={isDashboard ? "rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md shadow-blue-500/25" : "rounded-xl"}
            onClick={() => navigate("/")}
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </Button>

          <Button
            variant={isAddPage ? "default" : "ghost"}
            size="sm"
            className={isAddPage ? "rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md shadow-blue-500/25" : "rounded-xl"}
            onClick={() => navigate("/add-associate")}
          >
            <UserPlus className="mr-2 h-4 w-4" />
            Add Associate
          </Button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
