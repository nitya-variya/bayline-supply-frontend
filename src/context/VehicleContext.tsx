import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { Vehicle } from "@/data/vehicles";

interface VehicleContextType {
  vehicle: Vehicle | null;
  setVehicle: (vehicle: Vehicle | null) => void;
  clearVehicle: () => void;
}

const STORAGE_KEY = "bayline_active_vehicle";

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

function getInitialVehicle(): Vehicle | null {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const stored = window.sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as Vehicle;
      }
    }
  } catch {
    // safe fallback
  }
  return null;
}

export function VehicleProvider({ children }: { children: ReactNode }) {
  const [vehicle, setVehicleState] = useState<Vehicle | null>(getInitialVehicle);

  const setVehicle = (newVehicle: Vehicle | null) => {
    setVehicleState(newVehicle);
    try {
      if (typeof window !== "undefined" && window.sessionStorage) {
        if (newVehicle) {
          window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(newVehicle));
        } else {
          window.sessionStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // safe fallback
    }
  };

  const clearVehicle = () => {
    setVehicle(null);
  };

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.sessionStorage) {
        if (vehicle) {
          window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(vehicle));
        } else {
          window.sessionStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // safe fallback
    }
  }, [vehicle]);

  return (
    <VehicleContext.Provider value={{ vehicle, setVehicle, clearVehicle }}>
      {children}
    </VehicleContext.Provider>
  );
}

export function useVehicle(): VehicleContextType {
  const context = useContext(VehicleContext);
  if (!context) {
    throw new Error("useVehicle must be used within a VehicleProvider");
  }
  return context;
}
