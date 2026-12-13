import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Plus, RotateCw } from "lucide-react";
import type { Country, Destination } from "../types/travel";
import { env } from "../utils/env";
import { useTrip } from "../context/TripContext";

type SortField = "default" | "city-asc" | "city-desc" | "budget-asc" | "budget-desc";

const PAGE_SIZE = 10;

type PaginatedDestinationsResponse = {
  data?: unknown;
  pages?: unknown;
};

// BUG METE VISITATE: le mete già visitate (destination.visited === true) non si
// possono aggiungere al viaggio e vengono rimosse dal viaggio se risultano già inserite.
function buildSortParam(sortParam: SortField): string | null {
  switch (sortParam) {
    case "city-asc":
      return "city";
    case "city-desc":
      return "-city";
    case "budget-asc":
      return "budget";
    case "budget-desc":
      return "-budget";
    default:
      return null;
  }
}

function parsePagedDestinations(raw: unknown, fallbackPage: number): {
  items: Destination[];
  totalPages: number;
} {
  if (Array.isArray(raw)) {
    const items = raw as Destination[];
    return {
      items,
      totalPages: Math.max(1, Math.ceil(items.length / PAGE_SIZE)),
    };
  }

  if (raw && typeof raw === "object") {
    const paged = raw as PaginatedDestinationsResponse;
    const items = Array.isArray(paged.data) ? (paged.data as Destination[]) : [];
    const serverPages =
      typeof paged.pages === "number" && Number.isFinite(paged.pages) && paged.pages >= 1
        ? Math.floor(paged.pages)
        : Math.max(1, fallbackPage);
    return { items, totalPages: serverPages };
  }

  return { items: [], totalPages: 1 };
}

const DestinationsPage = () => {
  const { trip, addToTrip, removeFromTrip, updateInTrip } = useTrip();
  const [searchParams, setSearchParams] = useSearchParams();

  const cityQuery = searchParams.get("city") ?? "";
  const countryFilter = searchParams.get("countryId") ?? "";
  const sortParam = (searchParams.get("sort") as SortField) || "default";
  const pageParam = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [listState, setListState] = useState({
    loading: true,
    error: false,
    destinations: [] as Destination[],
    totalPages: 1,
  });
  const [countries, setCountries] = useState<Country[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  function updateQueryParam(key: string, value: string, resetPage = true) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value.trim() !== "") {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      if (resetPage) {
        next.delete("page");
      }
      return next;
    });
  }

  function syncTripWithServer(serverDestinations: Destination[]) {
    const serverIds = new Set(serverDestinations.map((item) => String(item.id)));

    for (const tripItem of trip) {
      if (!serverIds.has(String(tripItem.id))) {
        removeFromTrip(String(tripItem.id));
      }
    }

    for (const serverDest of serverDestinations) {
      const existing = trip.find((item) => String(item.id) === String(serverDest.id));
      if (!existing) continue;

      if (serverDest.visited) {
        removeFromTrip(String(serverDest.id));
      } else if (
        existing.nights !== serverDest.nights ||
        existing.budget !== serverDest.budget ||
        existing.visited !== serverDest.visited ||
        existing.city !== serverDest.city ||
        existing.countryId !== serverDest.countryId
      ) {
        updateInTrip(serverDest);
      }
    }
  }

  async function loadDestinations(targetPage = pageParam, targetSort = sortParam) {
    setListState((prev) => ({ ...prev, loading: true, error: false }));

    const params = new URLSearchParams();
    const sortField = buildSortParam(targetSort);
    if (sortField) {
      params.set("_sort", sortField);
    }
    params.set("_page", String(targetPage));
    params.set("_per_page", String(PAGE_SIZE));

    try {
      const res = await fetch(`${env.backendUrl}/destinations?${params.toString()}`);
      if (!res.ok) throw new Error();
      const raw: unknown = await res.json();
      const { items, totalPages } = parsePagedDestinations(raw, targetPage);

      setListState({
        loading: false,
        error: false,
        destinations: items,
        totalPages,
      });
      syncTripWithServer(items);
    } catch {
      setListState({
        loading: false,
        error: true,
        destinations: [],
        totalPages: 1,
      });
    }
  }

  async function loadCountries() {
    try {
      const res = await fetch(`${env.backendUrl}/countries`);
      if (!res.ok) throw new Error();
      const data: Country[] = await res.json();
      setCountries(data);
    } catch {
      setCountries([]);
    }
  }

  async function onDeleteDestination(destinationToDelete: Destination) {
    setErrorMessage("");
    const previousDestinations = listState.destinations;
    const wasInTrip = trip.some((item) => String(item.id) === String(destinationToDelete.id));

    setListState((prev) => ({
      ...prev,
      destinations: prev.destinations.filter(
        (item) => String(item.id) !== String(destinationToDelete.id)
      ),
    }));
    if (wasInTrip) {
      removeFromTrip(String(destinationToDelete.id));
    }

    try {
      const res = await fetch(`${env.backendUrl}/destinations/${destinationToDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      await loadDestinations(pageParam, sortParam);
    } catch {
      setListState((prev) => ({
        ...prev,
        destinations: previousDestinations,
      }));
      if (wasInTrip) {
        addToTrip(destinationToDelete);
      }
      setErrorMessage(
        "Eliminazione non riuscita: la meta è stata ripristinata. Controlla il server e riprova."
      );
    }
  }

  useEffect(() => {
    document.title = "Viaggi";
    void loadCountries();
  }, []);

  useEffect(() => {
    void loadDestinations(pageParam, sortParam);
  }, [pageParam, sortParam]);

  function getCountryName(countryId: string) {
    return (
      countries.find((item) => String(item.id) === String(countryId))?.name ||
      "Paese sconosciuto"
    );
  }

  const normalizedCity = cityQuery.trim().toLowerCase();

  const visibleDestinations = listState.destinations.filter((item) => {
    const matchesCity =
      !normalizedCity || item.city.toLowerCase().includes(normalizedCity);
    const matchesCountry =
      !countryFilter || String(item.countryId) === String(countryFilter);
    return matchesCity && matchesCountry;
  });

  const safePage = Math.min(pageParam, listState.totalPages);

  function handlePageChange(nextPage: number) {
    const targetPage = Math.min(Math.max(1, nextPage), listState.totalPages);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (targetPage <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(targetPage));
      }
      return next;
    });
  }

  return (
    <div className="max-w-3xl mx-auto text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-bold text-4xl tracking-tight text-slate-900">
          Le mie mete
        </h1>

        <Link
          to="/destination/new"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold transition shadow-xs"
        >
          <Plus className="size-4" /> Nuova meta
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div>
          <label htmlFor="city-search" className="block text-sm font-medium text-slate-900 mb-1">
            Cerca per città
          </label>
          <input
            id="city-search"
            type="text"
            value={cityQuery}
            onChange={(e) => updateQueryParam("city", e.target.value, true)}
            placeholder="Es. Roma, Madrid..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="country-filter" className="block text-sm font-medium text-slate-900 mb-1">
            Filtra per paese
          </label>
          <select
            id="country-filter"
            value={countryFilter}
            onChange={(e) => updateQueryParam("countryId", e.target.value, true)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs focus:border-blue-600 focus:outline-none"
          >
            <option value="">Tutti i paesi</option>
            {countries.map((country) => (
              <option key={country.id} value={country.id}>
                {country.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sort-select" className="block text-sm font-medium text-slate-900 mb-1">
            Ordina per
          </label>
          <select
            id="sort-select"
            value={sortParam}
            onChange={(e) => updateQueryParam("sort", e.target.value, false)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs focus:border-blue-600 focus:outline-none"
          >
            <option value="default">Ordine predefinito</option>
            <option value="city-asc">Città (A → Z)</option>
            <option value="city-desc">Città (Z → A)</option>
            <option value="budget-asc">Budget (crescente)</option>
            <option value="budget-desc">Budget (decrescente)</option>
          </select>
        </div>
      </div>

      {errorMessage && (
        <p className="rounded-xl border border-red-300 bg-red-50 p-4 mb-6 text-center text-red-800">
          {errorMessage}
        </p>
      )}

      {listState.loading ? (
        <div className="rounded-xl border border-slate-400 bg-slate-200 p-6 text-center text-slate-800 shadow-xs">
          Caricamento in corso...
        </div>
      ) : listState.error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-6 flex flex-col items-center gap-3 text-center">
          <p className="font-semibold text-red-800">
            Non riesco a caricare le mete
          </p>
          <p className="text-sm text-red-700">
            Controlla che il server sia acceso e riprova.
          </p>
          <button
            type="button"
            onClick={() => {
              void loadDestinations(pageParam, sortParam);
              void loadCountries();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-sm font-medium transition"
          >
            <RotateCw className="size-4" /> Riprova
          </button>
        </div>
      ) : visibleDestinations.length === 0 ? (
        <p className="rounded-xl border border-slate-400 bg-slate-200 p-6 text-slate-800 text-center italic shadow-xs">
          Non ci sono mete corrispondenti.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {visibleDestinations.map((destination) => {
              const inTrip = trip.some((item) => String(item.id) === String(destination.id));

              return (
                <div
                  key={destination.id}
                  className="rounded-xl border border-slate-400 bg-slate-500 p-4 hover:border-blue-600 transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/destination/${destination.id}`}
                        className="font-bold text-lg text-slate-900 hover:text-black-400 hover:underline transition"
                      >
                        {destination.city}
                      </Link>
                      <span className="rounded-md bg-slate-300 border border-slate-400 px-2.5 py-0.5 text-xs font-medium text-slate-900">
                        {getCountryName(destination.countryId)}
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-medium ${
                          destination.visited
                            ? "bg-blue-100 border border-blue-300 text-blue-950"
                            : "bg-amber-100 border border-amber-300 text-amber-950"
                        }`}
                      >
                        {destination.visited ? "Visitata" : "Da visitare"}
                      </span>
                    </div>

                    <p className="text-sm text-slate-800">
                      Notti: <strong className="text-slate-950">{destination.nights}</strong> · Budget:{" "}
                      <strong className="text-slate-950">{destination.budget} €</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {destination.visited ? (
                      <span
                        title="Le mete già visitate non possono essere aggiunte al viaggio"
                        className="rounded-xl border border-slate-400 bg-slate-300/70 text-slate-600 px-3 py-1.5 text-sm font-medium cursor-not-allowed select-none"
                      >
                        Già visitata
                      </span>
                    ) : inTrip ? (
                      <button
                        type="button"
                        onClick={() => removeFromTrip(String(destination.id))}
                        className="rounded-xl border border-blue-300 bg-blue-100 hover:bg-blue-200 text-blue-950 px-3 py-1.5 text-sm font-medium transition"
                      >
                        Nel viaggio
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToTrip(destination)}
                        className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 text-sm font-medium transition"
                      >
                        Aggiungi al viaggio
                      </button>
                    )}

                    <Link
                      to={`/destination/${destination.id}`}
                      className="rounded-xl border border-slate-400 bg-slate-300 hover:bg-slate-400/70 text-slate-950 px-3 py-1.5 text-sm font-medium transition"
                    >
                      Dettaglio
                    </Link>

                    <button
                      type="button"
                      onClick={() => void onDeleteDestination(destination)}
                      className="rounded-xl border border-red-300 bg-red-50 text-red-800 hover:bg-red-100 px-3 py-1.5 text-sm font-medium transition"
                    >
                      Elimina
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-900 disabled:opacity-40"
            >
              Precedente
            </button>

            <span className="text-sm font-medium text-slate-900">
              Pagina {safePage} di {listState.totalPages}
            </span>

            <button
              type="button"
              disabled={safePage >= listState.totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-900 disabled:opacity-40"
            >
              Successiva
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default DestinationsPage;