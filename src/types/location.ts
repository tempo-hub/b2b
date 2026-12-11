export interface CityRecord {
  id: string;
  name: string;
  state: string;
  lat: number | null;
  lng: number | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    routesFrom: number;
    routesTo: number;
  };
}

export interface RouteRecord {
  id: string;
  fromCityId: string;
  toCityId: string;
  distanceKm: number;
  durationMin: number;
  createdAt?: string;
  updatedAt?: string;
  fromCity: {
    id: string;
    name: string;
    state: string;
  };
  toCity: {
    id: string;
    name: string;
    state: string;
  };
}