// src/pages/NotFoundPage.tsx
import { Link } from "react-router";
import { ArrowLeft, SearchX } from "lucide-react";

type NotFoundPageProps = {
  title?: string;
  message?: string;
};

// NotFoundPage --> usata sia per rotte inesistenti (*) sia per mete non trovate (404)
const NotFoundPage = ({
  title = "Pagina non trovata",
  message = "L'indirizzo che hai aperto non esiste.",
}: NotFoundPageProps) => {
  return (
    <div className="max-w-xl mx-auto mt-12 rounded-xl border border-slate-200 bg-white p-8 flex flex-col items-center gap-4 text-center dark:border-slate-700 dark:bg-slate-800">
      <SearchX className="size-12 text-slate-400 dark:text-slate-500" />
      <h1 className="font-bold text-3xl">{title}</h1>
      <p className="text-slate-500 dark:text-slate-400">{message}</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-sm font-semibold transition"
      >
        <ArrowLeft className="size-4" /> Torna alle mete
      </Link>
    </div>
  );
};

export default NotFoundPage;