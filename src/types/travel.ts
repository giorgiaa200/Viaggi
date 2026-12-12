// src/types/travel.ts
export interface Country {
  id: string;
  name: string;
}

export interface Destination {
  id: string;
  city: string;
  nights: number;
  budget: number;
  visited: boolean;
  countryId: string;
}