import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign,
  Truck,
  Clock,
  RotateCcw,
  ShieldCheck,
  Percent,
  ArrowRight,
  ArrowDown,
  TrendingUp,
} from "lucide-react";
import styles from "./RoiCalculator.module.scss";

type TierSelection = "shop" | "fleet";

interface VehiclePreset {
  label: string;
  count: number;
}

interface SpendPreset {
  label: string;
  amount: number;
}

const VEHICLE_PRESETS: VehiclePreset[] = [
  { label: "Small Bay (8)", count: 8 },
  { label: "Mid-Size Shop (20)", count: 20 },
  { label: "Commercial Fleet (50)", count: 50 },
  { label: "Municipal Depot (100)", count: 100 },
];

const SPEND_PRESETS: SpendPreset[] = [
  { label: "$3.5k/mo", amount: 3500 },
  { label: "$8k/mo", amount: 8000 },
  { label: "$18k/mo", amount: 18000 },
  { label: "$35k/mo", amount: 35000 },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const RoiCalculator: React.FC = () => {
  // 1. Controlled State for Interactive Sliders & Account Tier
  const [vehicles, setVehicles] = useState<number>(20);
  const [monthlySpend, setMonthlySpend] = useState<number>(8000);
  const [tier, setTier] = useState<TierSelection>("shop");

  // 2. Real-Time Financial Model (useMemo)
  const stats = useMemo(() => {
    const annualSpend = monthlySpend * 12;

    // Rates:
    // Tier 1 Shop: 12% contract tier + 5% volume bracket rebate = 17%
    // Tier 2 Fleet: 20% contract tier + 8% volume bracket rebate = 28%
    const rate = tier === "fleet" ? 0.28 : 0.17;
    const annualSavings = Math.round(annualSpend * rate);
    const contractTotal = annualSpend - annualSavings;

    // Operational metrics:
    // Faster local dispatch saves ~2.5 bay wait hours per vehicle per month
    const bayHoursRecovered = Math.round(vehicles * 2.5 * 12);

    // Core deposit fast-credit recovery (~$120 / vehicle / year)
    const coreRefundsAnnual = Math.round(vehicles * 125);

    return {
      annualSpend,
      annualSavings,
      contractTotal,
      savingsRatePercent: Math.round(rate * 100),
      bayHoursRecovered,
      coreRefundsAnnual,
    };
  }, [vehicles, monthlySpend, tier]);

  return (
    <section
      className={styles.roiSection}
      id="roi-calculator"
      aria-label="Commercial Fleet Annual ROI & Cost-Savings Calculator"
    >
      <div className={styles.sectionContainer}>
        {/* -------------------------------------------------------------
            1. Section Header
        ------------------------------------------------------------- */}
        <div className={styles.headerContent}>
          <p className={styles.eyebrow}>Commercial pricing calculator</p>

          <h2 className={styles.heading}>
            See what your parts spend could return
          </h2>

          <p className={styles.description}>
            Estimate the annual savings available through Bayline contract pricing and
            same-day Dallas Hub fulfillment.
          </p>
        </div>

        {/* -------------------------------------------------------------
            2. Two-Column Interactive Calculator Grid
        ------------------------------------------------------------- */}
        <div className={styles.calculatorGrid}>
          {/* Left Column: Interactive Inputs */}
          <div className={styles.controlsCard}>
            {/* Input 1: Vehicles Count */}
            <div className={styles.controlGroup}>
              <div className={styles.controlHeader}>
                <label htmlFor="vehicles-slider" className={styles.controlLabel}>
                  <Truck size={16} />
                  <span>Vehicles or serviced bays</span>
                </label>
                <div className={styles.controlValueBadge}>
                  {vehicles}
                  <span>Vehicles</span>
                </div>
              </div>

              <input
                id="vehicles-slider"
                type="range"
                min={4}
                max={120}
                step={2}
                value={vehicles}
                onChange={(e) => setVehicles(Number(e.target.value))}
                className={styles.rangeSlider}
                aria-label="Number of vehicles or monthly serviced bays"
              />

              <div className={styles.presetsRow}>
                {VEHICLE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className={`${styles.presetChip} ${
                      vehicles === p.count ? styles.activePreset : ""
                    }`}
                    onClick={() => setVehicles(p.count)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input 2: Monthly Parts Spend */}
            <div className={styles.controlGroup}>
              <div className={styles.controlHeader}>
                <label htmlFor="spend-slider" className={styles.controlLabel}>
                  <DollarSign size={16} />
                  <span>Monthly parts spend</span>
                </label>
                <div className={styles.controlValueBadge}>
                  {currencyFormatter.format(monthlySpend)}
                  <span>/mo</span>
                </div>
              </div>

              <input
                id="spend-slider"
                type="range"
                min={1500}
                max={50000}
                step={500}
                value={monthlySpend}
                onChange={(e) => setMonthlySpend(Number(e.target.value))}
                className={styles.rangeSlider}
                aria-label="Estimated monthly parts spend"
              />

              <div className={styles.presetsRow}>
                {SPEND_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className={`${styles.presetChip} ${
                      monthlySpend === p.amount ? styles.activePreset : ""
                    }`}
                    onClick={() => setMonthlySpend(p.amount)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input 3: Commercial Account Contract Tier */}
            <div className={styles.controlGroup}>
              <span className={styles.controlLabel}>
                <ShieldCheck size={16} strokeWidth={1.75} />
                <span>Account type</span>
              </span>

              <div className={styles.tierSelectorGroup} role="radiogroup">
                <button
                  type="button"
                  role="radio"
                  aria-checked={tier === "shop"}
                  className={`${styles.tierSelectBtn} ${
                    tier === "shop" ? styles.activeTier : ""
                  }`}
                  onClick={() => setTier("shop")}
                >
                  <div className={styles.tierBtnHeader}>
                    <span className={styles.tierBtnName}>Tier 1 Shop</span>
                    <span className={styles.tierBtnRate}>17% Total Off</span>
                  </div>
                  <span className={styles.tierBtnDesc}>
                    12% base contract + 5% volume rebate
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={tier === "fleet"}
                  className={`${styles.tierSelectBtn} ${
                    tier === "fleet" ? styles.activeTier : ""
                  }`}
                  onClick={() => setTier("fleet")}
                >
                  <div className={styles.tierBtnHeader}>
                    <span className={styles.tierBtnName}>Tier 2 Fleet</span>
                    <span className={styles.tierBtnRate}>28% Total Off</span>
                  </div>
                  <span className={styles.tierBtnDesc}>
                    20% base contract + 8% volume rebate
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Calculated Results Card */}
          <div className={styles.resultsCard}>
            <div>
              <div className={styles.resultsHeader}>
                <span className={styles.resultsEyebrow}>
                  <TrendingUp size={14} />
                  <span>Estimated annual savings</span>
                </span>
                <span className={styles.resultsContext}>
                  Based on {vehicles} vehicles · {tier === "fleet" ? "Fleet Contract" : "Shop Contract"}
                </span>
              </div>

              {/* Big Headline Number: Annual Cash Kept */}
              <div className={styles.heroSavingsBlock}>
                <div className={styles.savingsLabel}>Estimated savings each year</div>
                <div className={styles.savingsBigNumber}>
                  {currencyFormatter.format(stats.annualSavings)}
                  <span className={styles.perYear}>/ year saved</span>
                </div>
                <div className={styles.savingsSubtext}>
                  <Percent size={14} strokeWidth={1.75} />
                  <span>
                    {stats.savingsRatePercent}% lower than comparable retail pricing.
                  </span>
                </div>
              </div>

              {/* 2 Key Operational Metrics */}
              <div className={styles.metricsGrid}>
                <div className={styles.metricItem}>
                  <div className={styles.metricIconRow}>
                    <Clock size={15} />
                    <span>Bay time recovered</span>
                  </div>
                  <div className={styles.metricValue}>
                    +{stats.bayHoursRecovered} hrs
                  </div>
                  <div className={styles.metricNote}>
                    Estimated annual time not spent waiting for parts
                  </div>
                </div>

                <div className={styles.metricItem}>
                  <div className={styles.metricIconRow}>
                    <RotateCcw size={15} />
                    <span>Core credits returned</span>
                  </div>
                  <div className={styles.metricValue}>
                    {currencyFormatter.format(stats.coreRefundsAnnual)}
                  </div>
                  <div className={styles.metricNote}>
                    Estimated annual electronic core-credit value
                  </div>
                </div>
              </div>

              {/* Annual spend comparison */}
              <div className={styles.comparisonBarSection}>
                <div className={styles.comparisonRow}>
                  <span>Comparable retail spend</span>
                  <strong>{currencyFormatter.format(stats.annualSpend)}</strong>
                </div>
                <div className={styles.comparisonRow}>
                  <span className={styles.contractLabel}>Bayline contract spend</span>
                  <strong className={styles.contractLabel}>{currencyFormatter.format(stats.contractTotal)}</strong>
                </div>
              </div>
            </div>

            {/* Call To Action Buttons */}
            <div className={styles.ctaRow}>
              <Link to="/account" className={styles.primaryApplyBtn}>
                <span>Open a commercial account</span>
                <ArrowRight size={16} />
              </Link>
              <a href="#portal-demo" className={styles.secondaryPortalLink}>
                <span>Or test live multi-SKU line totals on the Portal Simulator</span>
                <ArrowDown size={14} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RoiCalculator;
