import { useEffect, useState, type FormEvent } from "react";
import type { Country, Destination } from "../types/travel";

type DestinationFormProps = {
  countries: Country[];
  defaultValues?: Destination;
  submitLabel?: string;
  onSubmit: (data: Omit<Destination, "id">) => Promise<void> | void;
  onCancel?: () => void;
};

type FormErrors = {
  city?: string;
  nights?: string;
  budget?: string;
  countryId?: string;
};

const DestinationForm = ({
  countries,
  defaultValues,
  submitLabel = "Salva",
  onSubmit,
  onCancel,
}: DestinationFormProps) => {
  const [city, setCity] = useState(defaultValues?.city ?? "");
  const [nightsText, setNightsText] = useState(
    defaultValues ? String(defaultValues.nights) : "1"
  );
  const [budgetText, setBudgetText] = useState(
    defaultValues ? String(defaultValues.budget) : ""
  );
  const [visited, setVisited] = useState(defaultValues?.visited ?? false);
  const [countryId, setCountryId] = useState(defaultValues?.countryId ?? "");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function syncFromDefaults() {
    setCity(defaultValues?.city ?? "");
    setNightsText(defaultValues ? String(defaultValues.nights) : "1");
    setBudgetText(defaultValues ? String(defaultValues.budget) : "");
    setVisited(defaultValues?.visited ?? false);
    setCountryId(defaultValues?.countryId ?? countries[0]?.id ?? "");
    setErrors({});
  }

  useEffect(() => {
    if (defaultValues) {
      setCity(defaultValues.city);
      setNightsText(String(defaultValues.nights));
      setBudgetText(String(defaultValues.budget));
      setVisited(defaultValues.visited);
      setCountryId(defaultValues.countryId);
      setErrors({});
    }
  }, [defaultValues]);

  useEffect(() => {
    if (!defaultValues && countries.length > 0 && !countryId) {
      setCountryId(countries[0].id);
    }
  }, [countries, defaultValues, countryId]);

  function parseBudget(value: string): number {
    return Number(value.trim().replace(",", "."));
  }

  function validate(): FormErrors {
    const newErrors: FormErrors = {};

    if (!city.trim()) {
      newErrors.city = "Inserisci il nome della città.";
    }

    const nightsNumber = Number(nightsText);
    if (!nightsText.trim() || Number.isNaN(nightsNumber) || nightsNumber <= 0) {
      newErrors.nights = "Le notti devono essere un numero maggiore di zero.";
    }

    const normalizedBudget = budgetText.trim().replace(",", ".");
    const budgetNumber = Number(normalizedBudget);
    if (!normalizedBudget || Number.isNaN(budgetNumber) || budgetNumber < 0) {
      newErrors.budget = "Il budget deve essere un numero maggiore o uguale a zero.";
    }

    if (!countryId) {
      newErrors.countryId = "Seleziona un paese.";
    }

    return newErrors;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        city: city.trim(),
        nights: Number(nightsText),
        budget: parseBudget(budgetText),
        visited,
        countryId,
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    syncFromDefaults();
    onCancel?.();
  }

  const fieldClass =
    "rounded-xl border border-slate-400 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-slate-700 bg-slate-500 p-6 flex flex-col gap-4 text-slate-900 shadow-xs"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="city" className="text-sm font-medium text-slate-800">
          Città
        </label>
        <input
          id="city"
          type="text"
          value={city}
          disabled={submitting}
          onChange={(e) => setCity(e.target.value)}
          className={fieldClass}
        />
        {errors.city && <p className="text-sm text-red-700">{errors.city}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="countryId" className="text-sm font-medium text-slate-800">
          Paese
        </label>
        <select
          id="countryId"
          value={countryId}
          disabled={submitting}
          onChange={(e) => setCountryId(e.target.value)}
          className={fieldClass}
        >
          {countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name}
            </option>
          ))}
        </select>
        {errors.countryId && (
          <p className="text-sm text-red-700">{errors.countryId}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="nights" className="text-sm font-medium text-slate-800">
            Notti
          </label>
          <input
            id="nights"
            type="number"
            value={nightsText}
            disabled={submitting}
            onChange={(e) => setNightsText(e.target.value)}
            className={fieldClass}
          />
          {errors.nights && (
            <p className="text-sm text-red-700">{errors.nights}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="budget" className="text-sm font-medium text-slate-800">
            Budget (€)
          </label>
          <input
            id="budget"
            type="text"
            inputMode="decimal"
            placeholder=""
            value={budgetText}
            disabled={submitting}
            onChange={(e) => setBudgetText(e.target.value)}
            className={fieldClass}
          />
          {errors.budget && (
            <p className="text-sm text-red-700">{errors.budget}</p>
          )}
        </div>
      </div>

      <label
        htmlFor="visited"
        className="flex items-center gap-2.5 text-sm font-medium text-slate-800 pt-1 cursor-pointer"
      >
        <input
          id="visited"
          type="checkbox"
          checked={visited}
          disabled={submitting}
          onChange={(e) => setVisited(e.target.checked)}
          className="size-4 accent-blue-600"
        />
        Già visitata
      </label>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50"
        >
          {submitting ? "Salvataggio..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            disabled={submitting}
            onClick={handleCancel}
            className="rounded-xl border border-slate-400 bg-slate-100 hover:bg-slate-300 text-slate-900 px-4 py-2.5 text-sm font-medium transition disabled:opacity-50"
          >
            Annulla
          </button>
        )}
      </div>
    </form>
  );
};

export default DestinationForm;