import type { FC } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { useVehicle } from "@/context/VehicleContext";
import type { Vehicle } from "@/data/vehicles";
import styles from "./ShopByVehicle.module.scss";

interface FleetCard {
  id: string;
  dutyType: string;
  image: string;
  vehicle: Vehicle;
  subTitle: string;
}

const FLEET_CARDS: FleetCard[] = [
  {
    id: "ford-transit-2021",
    dutyType: "Delivery Van",
    image: "/images/vehicles/transit.jpg",
    subTitle: "3.5L EcoBoost · 9,500 GVWR",
    vehicle: {
      id: "ford-transit-2021",
      year: 2021,
      make: "Ford",
      model: "Transit",
      engine: "3.5L EcoBoost V6",
      name: "2021 Ford Transit",
      vin: "1FTNE3Y87MKB12345",
    },
  },
  {
    id: "ford-f150-2019",
    dutyType: "Work Truck",
    image: "/images/vehicles/f150.jpg",
    subTitle: "5.0L V8 · Contractor Fleet",
    vehicle: {
      id: "ford-f150-2019",
      year: 2019,
      make: "Ford",
      model: "F-150",
      engine: "5.0L V8",
      name: "2019 Ford F-150",
      vin: "1FTFW1E84KFA67890",
    },
  },
  {
    id: "chevy-silverado-2020",
    dutyType: "Service Pickup",
    image: "/images/vehicles/silverado.jpg",
    subTitle: "5.3L EcoTec3 · Utility Fleet",
    vehicle: {
      id: "chevy-silverado-2020",
      year: 2020,
      make: "Chevrolet",
      model: "Silverado 1500",
      engine: "5.3L EcoTec3 V8",
      name: "2020 Chevrolet Silverado 1500",
    },
  },
  {
    id: "ram-2500-2022",
    dutyType: "Severe Duty",
    image: "/images/vehicles/ram2500.jpg",
    subTitle: "6.7L Cummins Diesel · 4x4",
    vehicle: {
      id: "ram-2500-2022",
      year: 2022,
      make: "Ram",
      model: "2500",
      engine: "6.7L Cummins Turbo Diesel",
      name: "2022 Ram 2500",
    },
  },
  {
    id: "freightliner-cascadia-2023",
    dutyType: "Heavy Rig",
    image: "/images/vehicles/cascadia.jpg",
    subTitle: "Detroit DD15 14.8L · Class 8",
    vehicle: {
      id: "freightliner-cascadia-2023",
      year: 2023,
      make: "Freightliner",
      model: "Cascadia",
      engine: "Detroit DD15 14.8L",
      name: "2023 Freightliner Cascadia",
    },
  },
];

export const ShopByVehicle: FC = () => {
  const { vehicle, setVehicle } = useVehicle();
  const navigate = useNavigate();

  const handleSelect = (card: FleetCard) => {
    setVehicle(card.vehicle);
    navigate("/shop");
  };

  return (
    <section
      className={styles.section}
      aria-label="Shop parts by commercial fleet vehicle"
    >
      <div className={styles.container}>

        {/* Section header */}
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Quick-Select Fleet Platforms</p>
            <h2 className={styles.heading}>Select Your Commercial Vehicle</h2>
          </div>
          <p className={styles.description}>
            One click sets your fitment filter — only compatible OEM parts show in the catalog.
          </p>
        </div>

        {/* Cards grid */}
        <div className={styles.grid} role="list">
          {FLEET_CARDS.map((card) => {
            const isActive = vehicle?.id === card.id;
            return (
              <button
                key={card.id}
                type="button"
                role="listitem"
                className={`${styles.card} ${isActive ? styles.cardActive : ""}`}
                onClick={() => handleSelect(card)}
                aria-label={`Filter parts for ${card.vehicle.name}`}
                aria-pressed={isActive}
              >
                {/* Vehicle photo */}
                <div className={styles.imageWrap}>
                  <img
                    src={card.image}
                    alt={card.vehicle.name}
                    loading="lazy"
                    className={styles.image}
                  />
                  {/* Duty-type badge */}
                  <span className={styles.dutyBadge}>{card.dutyType}</span>
                  {/* Active indicator */}
                  {isActive && (
                    <span className={styles.activePill} aria-hidden="true">
                      <CheckCircle2 size={11} strokeWidth={2.5} />
                      Active
                    </span>
                  )}
                </div>

                {/* Vehicle info */}
                <div className={styles.info}>
                  <p className={styles.yearMake}>
                    {card.vehicle.year} · {card.vehicle.make}
                  </p>
                  <h3 className={styles.model}>{card.vehicle.model}</h3>
                  <p className={styles.specs}>{card.subTitle}</p>
                </div>

                {/* CTA row */}
                <div className={styles.cta} aria-hidden="true">
                  {isActive ? (
                    <>Fitment active<CheckCircle2 size={12} strokeWidth={2.5} /></>
                  ) : (
                    <>Filter Parts<ArrowRight size={12} strokeWidth={2.25} /></>
                  )}
                </div>
              </button>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default ShopByVehicle;
