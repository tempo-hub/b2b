export interface SearchRouteContext {
  fromCity: string;
  toCity: string;
  tripType: "ONE_WAY" | "ROUND_TRIP" | "LOCAL" | "AIRPORT";
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  returnTime?: string;
  stops?: string[];
  distanceKm: number;
  durationMin: number;
  pricingAvailable: boolean;
}

export interface SearchCabOption {
  id: string;
  category: string; // e.g. "Hatchback", "Sedan", "SUV", "Tempo Traveller"
  modelsLabel: string; // e.g. "Wagonr, Swift"
  similarSuffix: string; // e.g. "or similar"
  subTitle: string; // e.g. "Compact Car"
  seats: number;
  luggage: number;
  isAc: boolean;
  image: string | null;
  rating: number;
  ratingsCount: number;
  pricePerKm: number;
  extraKmFare: number;
  fuelType: string;
  cancellationPolicy: string;
  discountPercent: number;
  originalFare: number;
  discountedFare: number;
  taxesAndCharges: number;
}

export interface SearchCityOption {
  id: string;
  name: string;
  state: string;
}