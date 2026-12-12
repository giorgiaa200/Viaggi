import { createContext, use, useEffect, useState, type ReactNode } from "react";
import type { Destination } from "../types/travel";

type TripContextType = {
  trip: Destination[];
  addToTrip: (destination: Destination) => void;
  removeFromTrip: (id: string) => void;
  updateInTrip: (destination: Destination) => void;
  totalNights: number;
  totalBudget: number;
};

export const TripContext = createContext<TripContextType | undefined>(undefined);

type TripProviderProps = {
  children: ReactNode;
};

function normalizeCity(city: string): string {
  return city.trim().toLowerCase();
}

function deduplicateTrip(items: Destination[]): Destination[] {
  const seenIds = new Set<string>();
  const seenCities = new Set<string>();
  const unique: Destination[] = [];

  for (const item of items) {
    const idKey = String(item.id);
    const cityKey = normalizeCity(item.city);
    if (!seenIds.has(idKey) && (!cityKey || !seenCities.has(cityKey))) {
      seenIds.add(idKey);
      if (cityKey) seenCities.add(cityKey);
      unique.push(item);
    }
  }

  return unique;
}

function readInitialTrip(): Destination[] {
  try {
    const raw = localStorage.getItem("trip");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? deduplicateTrip(parsed) : [];
  } catch {
    return [];
  }
}

const TripProvider = ({ children }: TripProviderProps) => {
  const [trip, setTrip] = useState<Destination[]>(readInitialTrip);

  useEffect(() => {
    try {
      localStorage.setItem("trip", JSON.stringify(trip));
    } catch {
      // Ignora eventuali errori di quota o storage non disponibile
    }
  }, [trip]);

  function addToTrip(destination: Destination) {
    const targetId = String(destination.id);
    const targetCity = normalizeCity(destination.city);

    setTrip((prev) => {
      const alreadyExists = prev.some(
        (item) =>
          String(item.id) === targetId ||
          (targetCity !== "" && normalizeCity(item.city) === targetCity)
      );
      if (alreadyExists) return prev;
      return [...prev, destination];
    });
  }

  function removeFromTrip(id: string) {
    const targetId = String(id);
    setTrip((prev) => prev.filter((item) => String(item.id) !== targetId));
  }

  function updateInTrip(destination: Destination) {
    const targetId = String(destination.id);
    setTrip((prev) =>
      prev.map((item) => (String(item.id) === targetId ? destination : item))
    );
  }

  let totalNights = 0;
  let totalBudget = 0;
  for (const item of trip) {
    if (item.visited) continue;
    totalNights += item.nights;
    totalBudget += item.budget;
  }

  return (
    <TripContext
      value={{
        trip,
        addToTrip,
        removeFromTrip,
        updateInTrip,
        totalNights,
        totalBudget,
      }}
    >
      {children}
    </TripContext>
  );
};

export default TripProvider;

export function useTrip() {
  const context = use(TripContext);
  if (!context) {
    throw new Error("useTrip deve essere usato all'interno di <TripProvider />");
  }
  return context;
}