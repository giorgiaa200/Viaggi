import { Link, Outlet, useLocation } from "react-router";
import { useTrip } from "../context/TripContext";

const MainLayout = () => {
  const { trip, totalNights, totalBudget } = useTrip();
  const { pathname } = useLocation();
  const activeTripCount = trip.filter((item) => !item.visited).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-400 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-400 bg-white/95 backdrop-blur px-6 py-4 shadow-xs">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <nav className="flex items-center gap-6">
            <Link
              to="/"
              className="font-bold text-xl tracking-tight text-blue-700"
            >
              Viaggi
            </Link>
            <Link
              to="/"
              className={`text-sm font-medium transition ${
                pathname === "/"
                  ? "text-blue-700 font-semibold"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              Le mie mete
            </Link>
            <Link
              to="/destination/new"
              className={`text-sm font-medium transition ${
                pathname === "/destination/new"
                  ? "text-blue-700 font-semibold"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              Nuova meta
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1 text-slate-700">
              Mete: <strong className="text-slate-900">{activeTripCount}</strong>
            </span>
            <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1 text-slate-700">
              Notti: <strong className="text-slate-900">{totalNights}</strong>
            </span>
            <span className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-1 text-blue-900">
              Budget: <strong>{totalBudget} €</strong>
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;