import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import type { Country, Destination } from "../types/travel";
import { env } from "../utils/env";
import DestinationForm from "../components/DestinationForm";

const NewDestinationPage = () => {
  const navigate = useNavigate();
  const [countries, setCountries] = useState<Country[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    document.title = "Nuova meta | Viaggi";

    fetch(`${env.backendUrl}/countries`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Country[]) => setCountries(data))
      .catch(() => setCountries([]));
  }, []);

  async function onCreateDestination(data: Omit<Destination, "id">) {
    setErrorMessage("");
    try {
      const res = await fetch(`${env.backendUrl}/destinations`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error();

      navigate("/");
    } catch {
      setErrorMessage(
        "Non è stato possibile salvare la meta. Controlla che il server sia acceso e riprova."
      );
    }
  }

  return (
    <div className="max-w-xl mx-auto mt-6 text-slate-900">
      <div className="flex items-center gap-3 mb-6">
        <Link
          to="/"
          aria-label="Torna alla lista"
          className="inline-flex items-center justify-center rounded-lg border border-slate-400 bg-slate-100 hover:bg-slate-200 text-slate-900 p-2 transition shadow-xs"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="font-bold text-3xl text-slate-900">
          Aggiungi nuova meta
        </h1>
      </div>

      {errorMessage && (
        <p className="rounded-xl border border-red-300 bg-red-50 p-4 mb-6 text-center text-red-800">
          {errorMessage}
        </p>
      )}

      <DestinationForm
        countries={countries}
        submitLabel="Crea meta"
        onSubmit={onCreateDestination}
      />
    </div>
  );
};

export default NewDestinationPage;