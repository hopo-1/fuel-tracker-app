export const validateRefillForm = (formData) => {
    const { refillDate, licensePlate, refillValue, unitPrice, fuelConsumption, previousKilometers } = formData;

    if (!refillDate || !licensePlate || !refillValue || !unitPrice || !fuelConsumption || !previousKilometers) {
        return { valid: false, message: "All fields must be filled." };
    }

    if (isNaN(refillValue) || isNaN(unitPrice) || isNaN(fuelConsumption) || isNaN(previousKilometers)) {
        return { valid: false, message: "Refill value, unit price, fuel consumption, and previous kilometers must be numbers." };
    }

    return { valid: true };
};

export const isDuplicateLicensePlate = (licensePlate, existingEntries) => {
    return existingEntries.some(entry => entry.licensePlate === licensePlate);
};