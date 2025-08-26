export const calculateRefillQuantity = (refillValue: number, unitPrice: number): number => {
    if (unitPrice <= 0) {
        throw new Error("Unit price must be greater than zero.");
    }
    return parseFloat((refillValue / unitPrice).toFixed(2));
};

export const calculateUpcomingKilometers = (previousKilometers: number, fuelConsumption: number, refillQuantity: number): number => {
    return parseFloat((previousKilometers + (refillQuantity * 100) / fuelConsumption).toFixed(2));
};