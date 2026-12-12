import { Link, NavLink } from "react-router";
import { useTrip } from "../context/TripContext";

export function Header() {
  const { trip } = useTrip();

  const totalNights = trip.reduce((sum, item) => sum + item.nights, 0);
  const totalBudget = trip.reduce((sum, item) => sum + item.budget, 0);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition ${
      isActive
        ? "text-sky-700 font-semibold dark:text-sky-400"
        : "text-slate-600 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400"
    }`;

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="max-w-3xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="font-bold text-xl tracking-tight text-sky-700 dark:text-sky-400"
          >
            Viaggi
          </Link>

          <nav className="flex items-center gap-4 text-sm font-medium">
            <NavLink to="/" end className={navLinkClass}>
              Lista mete
            </NavLink>
            <NavLink to="/destination/new" className={navLinkClass}>
              Nuova meta
            </NavLink>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
          <span className="rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-sky-800 dark:bg-sky-900/40 dark:border-sky-800 dark:text-sky-200">
            Mete: <strong>{trip.length}</strong>
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
            Notti: <strong>{totalNights}</strong>
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
            Budget: <strong>{totalBudget} €</strong>
          </span>
        </div>
      </div>
    </header>
  );
}