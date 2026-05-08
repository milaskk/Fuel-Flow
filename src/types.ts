export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  puissance: string; // Power (HP/kW)
  color: string;
}

export interface RefuelEntry {
  id: string;
  vehicleId: string;
  date: string;
  amount: number; // Liters
  pricePerUnit: number; // Price per Liter
  odometer: number; // Current mileage
  totalCost: number;
}

export interface ConsumptionStats {
  avgL100: number;
  totalSpent: number;
  totalLiters: number;
  totalDistance: number;
}
