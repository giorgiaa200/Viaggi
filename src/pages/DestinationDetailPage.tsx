import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, RotateCw } from "lucide-react";
import type { Country, Destination } from "../types/travel";
import { env } from "../utils/env";
import { useTrip } from "../context/TripContext";
import DestinationForm from "../components/DestinationForm";
import NotFoundPage from "./NotFoundPage";

const DestinationDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trip, addToTrip, removeFromTrip, updateInTrip } = useTrip();

  const [destination, setDestination] = useState<Destination>();
  const [countries, setCountries] = useState<Country[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  function loadDestination() {
    if (!id) {
      setNotFound(true);
      return;
    }

    setNotFound(false);
    setLoadError(false);
    setDestination(undefined);

    fetch(`${env.backendUrl}/destinations/${id}`)
      .then((res) => {
        if (res.status === 404) {
          setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Destination | null) => {
        if (!data) return;
        setDestination(data);
        document.title = `${data.city} | Viaggi`;
      })
      .catch(() => {
        setLoadError(true);
      });
  }

  function loadCountries() {
    fetch(`${env.backendUrl}/countries`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Country[]) => setCountries(data))
      .catch(() => setCountries([]));
  }

  useEffect(() => {
    loadDestination();
  }, [id]);

  useEffect(() => {
    loadCountries();
  }, []);

  async function onUpdateDestination(data: Omit<Destination, "id">) {
    if (!id) return;
    setSaveError("");
    try {
      const payload: Destination = {
        id: destination?.id ?? id,
        ...data,
      };
      const res = await fetch(`${env.backendUrl}/destinations/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error();

      const updated: Destination = await res.json();
      setDestination(updated);
      updateInTrip(updated);
      navigate("/");
    } catch {
      setSaveError(
        "Non è stato possibile salvare le modifiche. Controlla che il server sia acceso e riprova."
      );
    }
  }

  async function onDeleteDestination() {
    if (!id || isDeleting) return;
    setDeleteError("");
    setIsDeleting(true);

    try {
      const res = await fetch(`${env.backendUrl}/destinations/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();

      removeFromTrip(id);
      navigate("/");
    } catch {
      setIsDeleting(false);
      setDeleteError(
        "Non è stato possibile eliminare la meta. Controlla che il server sia acceso e riprova."
      );
    }
  }

  function resetForm() {
    if (destination) {
      setDestination({ ...destination });
    }
  }

  if (notFound) {
    return (
      <NotFoundPage
        title="Meta non trovata"
        message="Forse è stata eliminata, oppure l'indirizzo è sbagliato."
      />
    );
  }

  const countryName = countries.find(
    (item) => String(item.id) === String(destination?.countryId)
  )?.name;
  const inTrip = trip.some((item) => String(item.id) === String(destination?.id));

  return (
    <div className="max-w-xl mx-auto mt-6 text-slate-900">
      <div className="flex items-center gap-3 mb-6">
        <Link
          to="/"
          aria-label="Torna alla lista"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 p-2 transition"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <p className="text-slate-600 font-medium">Le mie mete</p>
      </div>

      {loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex flex-col items-center gap-3 text-center">
          <p className="font-semibold text-red-800">
            Non riesco a caricare la meta
          </p>
          <p className="text-sm text-red-700">
            Controlla che il server sia acceso e riprova.
          </p>
          <button
            type="button"
            onClick={() => {
              loadDestination();
              loadCountries();
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-red-700 px-4 py-2 text-sm font-medium transition"
          >
            <RotateCw className="size-4" /> Riprova
          </button>
        </div>
      ) : !destination ? (
        <p className="text-slate-600">Caricamento meta...</p>
      ) : (
        <>
          {deleteError && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-4 mb-6 text-center text-red-800">
              {deleteError}
            </p>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-6 mb-8 flex flex-col gap-3 shadow-xs">
            <h1 className="font-bold text-3xl text-slate-900">{destination.city}</h1>
            <p className="text-sm text-slate-600">
              Paese: <strong className="text-slate-900">{countryName || "Paese sconosciuto"}</strong> | Notti:{" "}
              <strong className="text-slate-900">{destination.nights}</strong> | Budget:{" "}
              <strong className="text-slate-900">{destination.budget} €</strong> | Stato:{" "}
              <strong className="text-slate-900">{destination.visited ? "Già visitata" : "Da visitare"}</strong>
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {destination.visited ? (
                <span
                  title="Le mete già visitate non possono essere aggiunte al viaggio"
                  className="rounded-xl border border-slate-300 bg-slate-100 text-slate-500 px-3.5 py-1.5 text-sm font-medium cursor-not-allowed select-none"
                >
                  Già visitata
                </span>
              ) : inTrip ? (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => removeFromTrip(String(destination.id))}
                  className="rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 px-3.5 py-1.5 text-sm font-medium transition disabled:opacity-50"
                >
                  Rimuovi dal viaggio
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => addToTrip(destination)}
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 text-sm font-medium transition disabled:opacity-50"
                >
                  Aggiungi al viaggio
                </button>
              )}

              <button
                type="button"
                disabled={isDeleting}
                onClick={onDeleteDestination}
                className="rounded-xl border border-red-200 bg-white text-red-700 hover:bg-red-50 px-3.5 py-1.5 text-sm font-medium transition disabled:opacity-50"
              >
                {isDeleting ? "Eliminazione..." : "Elimina meta"}
              </button>
            </div>
          </div>

          <div>
            <h2 className="font-bold text-2xl text-slate-900 mb-4">Modifica meta</h2>
            {saveError && (
              <p className="rounded-xl border border-red-200 bg-red-50 p-4 mb-4 text-center text-red-800">
                {saveError}
              </p>
            )}
            <DestinationForm
              countries={countries}
              defaultValues={destination}
              submitLabel="Salva modifiche"
              onSubmit={onUpdateDestination}
              onCancel={resetForm}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default DestinationDetailPage;