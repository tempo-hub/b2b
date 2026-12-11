export interface VehicleTypeRecord {
  id: string;
  name: string;
  modelsLabel: string;
  similarSuffix: string;
  subTitle: string;
  seats: number;
  luggage: number;
  isAc: boolean;
  image: string | null;
  rating: number;
  ratingsCount: number;
  recentBookingsText: string | null;
  pricePerKm: number;
  isActive: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface VehicleFormPayload {
  name: string;
  modelsLabel: string;
  similarSuffix: string;
  subTitle: string;
  seats: number;
  luggage: number;
  isAc: boolean;
  image: string;
  rating: number;
  ratingsCount: number;
  recentBookingsText: string;
  pricePerKm: number;
  isActive: boolean;
}