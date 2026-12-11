/**
 * Bayline Supply Vehicles Dataset (Synthetic)
 * Labeled as sample data for concept demonstration.
 */

export interface Vehicle {
  id: string;
  year: number;
  make: string;
  model: string;
  engine?: string;
  name: string;
  vin?: string;
}

export const SAMPLE_VEHICLES: Vehicle[] = [
  {
    id: "ford-transit-2021",
    year: 2021,
    make: "Ford",
    model: "Transit",
    engine: "3.5L EcoBoost V6",
    name: "2021 Ford Transit",
    vin: "1FTNE3Y87MKB12345",
  },
  {
    id: "ford-f150-2019",
    year: 2019,
    make: "Ford",
    model: "F-150",
    engine: "5.0L V8",
    name: "2019 Ford F-150",
    vin: "1FTFW1E84KFA67890",
  },
  {
    id: "chevy-silverado-2020",
    year: 2020,
    make: "Chevrolet",
    model: "Silverado 1500",
    engine: "5.3L EcoTec3 V8",
    name: "2020 Chevrolet Silverado 1500",
  },
  {
    id: "ram-2500-2022",
    year: 2022,
    make: "Ram",
    model: "2500",
    engine: "6.7L Cummins Turbo Diesel",
    name: "2022 Ram 2500",
  },
  {
    id: "toyota-camry-2018",
    year: 2018,
    make: "Toyota",
    model: "Camry",
    engine: "2.5L 4-Cylinder",
    name: "2018 Toyota Camry",
  },
  {
    id: "freightliner-cascadia-2023",
    year: 2023,
    make: "Freightliner",
    model: "Cascadia",
    engine: "Detroit DD15 14.8L",
    name: "2023 Freightliner Cascadia",
  },
];

export interface SampleVin {
  vin: string;
  vehicleId: string;
  label: string;
}

export const SAMPLE_VINS: SampleVin[] = [
  {
    vin: "1FTNE3Y87MKB12345",
    vehicleId: "ford-transit-2021",
    label: "2021 Ford Transit (Sample VIN)",
  },
  {
    vin: "1FTFW1E84KFA67890",
    vehicleId: "ford-f150-2019",
    label: "2019 Ford F-150 (Sample VIN)",
  },
];

/**
 * Validates VIN: 17 alphanumeric characters, excluding I, O, Q.
 */
export function validateVin(vin: string): { isValid: boolean; error?: string } {
  const clean = vin.trim().toUpperCase();
  if (!clean) {
    return { isValid: false, error: "Please enter a 17-character VIN." };
  }
  if (clean.length !== 17) {
    return {
      isValid: false,
      error: `VIN must be exactly 17 characters (currently ${clean.length}).`,
    };
  }
  if (/[IOQ]/i.test(clean)) {
    return {
      isValid: false,
      error: "VIN cannot contain the letters I, O, or Q.",
    };
  }
  if (!/^[A-HJ-NPR-Z0-9]{17}$/i.test(clean)) {
    return {
      isValid: false,
      error: "VIN must contain only letters and numbers (no special characters).",
    };
  }
  return { isValid: true };
}

/**
 * Decodes sample VINs. Returns matching Vehicle if found, null otherwise.
 */
export function decodeSampleVin(vin: string): Vehicle | null {
  const clean = vin.trim().toUpperCase();
  const sample = SAMPLE_VINS.find((s) => s.vin.toUpperCase() === clean);
  if (!sample) return null;
  return SAMPLE_VEHICLES.find((v) => v.id === sample.vehicleId) ?? null;
}
