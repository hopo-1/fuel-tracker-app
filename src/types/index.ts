export interface Refill {
    id: string;
    date: string;
    licensePlate: string;
    refillValue: number;
    unitPrice: number;
    quantity: number;
    fuelConsumptionPer100km: number;
    previousKilometers: number;
    upcomingKilometers: number;
    vehicleType: string;
}

export interface VehicleType {
    id: string;
    name: string;
}

export interface SearchState {
    searchTerm: string;
    lastSearchResult: Refill | null;
    searchError: string | null;
}