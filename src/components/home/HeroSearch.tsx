import { useState, useMemo, useRef } from "react";
import type { FormEvent, ChangeEvent, KeyboardEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Search, Truck, ArrowRight, ChevronDown } from "lucide-react";
import { useVehicle } from "@/context/VehicleContext";
import { SAMPLE_VEHICLES, validateVin, decodeSampleVin } from "@/data/vehicles";
import slideWarehouse from "@/assets/hero/slide_parts_warehouse.jpg";
import styles from "./HeroSearch.module.scss";

// ─── types ───────────────────────────────────────────────────────────────────
type SearchMode = "part" | "vehicle";

const PART_CATEGORIES = [
  { value: "", label: "All Categories" },
  { value: "brakes", label: "Brakes & Friction" },
  { value: "filters", label: "Filtration" },
  { value: "fluids-chemicals", label: "Fluids & Lubricants" },
  { value: "batteries-electrical", label: "Batteries & Electrical" },
  { value: "belts-hoses-cooling", label: "Belts & Cooling" },
];

// ─── component ───────────────────────────────────────────────────────────────
export default function HeroSearch() {
  const navigate = useNavigate();
  const { setVehicle } = useVehicle();

  const [mode, setMode] = useState<SearchMode>("part");

  // Part search state
  const [partQuery, setPartQuery] = useState("");
  const [partCategory, setPartCategory] = useState("");

  // Vehicle search state
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [vinInput, setVinInput] = useState("");
  const [vinMode, setVinMode] = useState(false);
  const [vinError, setVinError] = useState<string | null>(null);

  const partInputRef = useRef<HTMLInputElement>(null);

  // Derived vehicle options
  const years = useMemo(
    () =>
      Array.from(new Set(SAMPLE_VEHICLES.map((v) => v.year)))
        .sort((a, b) => b - a),
    []
  );
  const makes = useMemo(
    () =>
      year
        ? Array.from(
            new Set(
              SAMPLE_VEHICLES.filter((v) => v.year === +year).map((v) => v.make)
            )
          ).sort()
        : [],
    [year]
  );
  const models = useMemo(
    () =>
      year && make
        ? Array.from(
            new Set(
              SAMPLE_VEHICLES.filter(
                (v) => v.year === +year && v.make === make
              ).map((v) => v.model)
            )
          ).sort()
        : [],
    [year, make]
  );

  const handleYearChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setYear(e.target.value);
    setMake("");
    setModel("");
  };
  const handleMakeChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setMake(e.target.value);
    setModel("");
  };

  // ── submit handlers ──────────────────────────────────────────────────────
  const handlePartSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = partQuery.trim();
    if (!q && !partCategory) return;
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (partCategory) params.set("category", partCategory);
    navigate(`/shop?${params.toString()}`);
  };

  const handleVehicleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (vinMode) {
      setVinError(null);
      const result = validateVin(vinInput);
      if (!result.isValid) {
        setVinError(result.error ?? "Invalid VIN.");
        return;
      }
      const decoded = decodeSampleVin(vinInput);
      if (!decoded) {
        setVinError("VIN not in demo set. Try the YMM selector.");
        return;
      }
      setVehicle(decoded);
      navigate("/shop");
      return;
    }
    if (!year || !make || !model) return;
    const matched = SAMPLE_VEHICLES.find(
      (v) => v.year === +year && v.make === make && v.model === model
    );
    if (matched) {
      setVehicle(matched);
      navigate("/shop");
    }
  };

  const handleTabKey = (e: KeyboardEvent<HTMLButtonElement>, next: SearchMode) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setMode(next);
    }
  };

  const vehicleFormValid = vinMode
    ? vinInput.length === 17
    : !!(year && make && model);

  return (
    <section className={styles.hero} aria-label="Bayline Supply Parts Search">
      {/* Background image — single static frame, no carousel */}
      <div className={styles.bgLayer} aria-hidden="true">
        <img
          src={slideWarehouse}
          alt=""
          className={styles.bgImage}
          loading="eager"
          fetchPriority="high"
        />
        <div className={styles.bgOverlay} />
      </div>

      {/* Content */}
      <div className={styles.inner}>

        {/* Left — headline copy */}
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Commercial Automotive Parts</p>
          <h1 className={styles.headline}>
            <span>The right part.</span>
            <span>To your bay,</span>
            <span className={styles.accentLine}>on time.</span>
          </h1>
          <p className={styles.sub}>
            OEM-verified fitment for repair shops and commercial fleets.
            Contract pricing. Same-day Dallas dispatch.
          </p>
          <div className={styles.pills}>
            <span className={styles.pill}>
              <span className={styles.pillDot} />
              Same-Day Dispatch
            </span>
            <span className={styles.pill}>
              <span className={styles.pillDot} />
              B2B Contract Tiers
            </span>
            <span className={styles.pill}>
              <span className={styles.pillDot} />
              24h Core Credit
            </span>
          </div>
        </div>

        {/* Right — search panel */}
        <div className={styles.searchPanel} role="search">

          {/* Mode tabs */}
          <div className={styles.tabs} role="tablist" aria-label="Search method">
            <button
              role="tab"
              aria-selected={mode === "part"}
              aria-controls="panel-part"
              id="tab-part"
              tabIndex={mode === "part" ? 0 : -1}
              type="button"
              className={`${styles.tab} ${mode === "part" ? styles.tabActive : ""}`}
              onClick={() => setMode("part")}
              onKeyDown={(e) => handleTabKey(e, "vehicle")}
            >
              <Search size={14} strokeWidth={2} aria-hidden="true" />
              Part / SKU Search
            </button>
            <button
              role="tab"
              aria-selected={mode === "vehicle"}
              aria-controls="panel-vehicle"
              id="tab-vehicle"
              tabIndex={mode === "vehicle" ? 0 : -1}
              type="button"
              className={`${styles.tab} ${mode === "vehicle" ? styles.tabActive : ""}`}
              onClick={() => setMode("vehicle")}
              onKeyDown={(e) => handleTabKey(e, "part")}
            >
              <Truck size={14} strokeWidth={2} aria-hidden="true" />
              Shop by Vehicle
            </button>
          </div>

          {/* ── Part search panel ───────────────────────────────────────── */}
          {mode === "part" && (
            <form
              id="panel-part"
              role="tabpanel"
              aria-labelledby="tab-part"
              className={styles.panelBody}
              onSubmit={handlePartSearch}
            >
              <label className={styles.fieldLabel} htmlFor="part-category">
                Category
              </label>
              <div className={styles.selectWrapper}>
                <select
                  id="part-category"
                  className={styles.selectField}
                  value={partCategory}
                  onChange={(e) => setPartCategory(e.target.value)}
                >
                  {PART_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className={styles.selectChevron} aria-hidden="true" />
              </div>

              <label className={styles.fieldLabel} htmlFor="part-query">
                Part number, SKU or keyword
              </label>
              <div className={styles.inputRow}>
                <div className={styles.inputWrapper}>
                  <Search size={15} className={styles.inputIcon} aria-hidden="true" />
                  <input
                    ref={partInputRef}
                    id="part-query"
                    type="text"
                    className={styles.textInput}
                    placeholder="e.g. BRK-1042, ceramic brake pads, oil filter..."
                    value={partQuery}
                    onChange={(e) => setPartQuery(e.target.value)}
                    aria-label="Search by part number, SKU, or keyword"
                  />
                </div>
                <button
                  type="submit"
                  className={styles.submitBtn}
                  aria-label="Search parts catalog"
                >
                  <Search size={16} strokeWidth={2.5} />
                  <span>Search</span>
                </button>
              </div>

              <div className={styles.quickLinks}>
                <span className={styles.quickLinksLabel}>Popular:</span>
                {["Brakes", "Oil Filters", "Alternators", "Coolant"].map((term) => (
                  <button
                    key={term}
                    type="button"
                    className={styles.quickChip}
                    onClick={() => navigate(`/shop?search=${encodeURIComponent(term)}`)}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </form>
          )}

          {/* ── Vehicle search panel ────────────────────────────────────── */}
          {mode === "vehicle" && (
            <form
              id="panel-vehicle"
              role="tabpanel"
              aria-labelledby="tab-vehicle"
              className={styles.panelBody}
              onSubmit={handleVehicleSearch}
            >
              {/* Sub-toggle: YMM vs VIN */}
              <div className={styles.subToggle}>
                <button
                  type="button"
                  className={`${styles.subToggleBtn} ${!vinMode ? styles.subToggleActive : ""}`}
                  onClick={() => { setVinMode(false); setVinError(null); }}
                >
                  Year / Make / Model
                </button>
                <button
                  type="button"
                  className={`${styles.subToggleBtn} ${vinMode ? styles.subToggleActive : ""}`}
                  onClick={() => { setVinMode(true); setVinError(null); }}
                >
                  Enter VIN
                </button>
              </div>

              {!vinMode ? (
                <div className={styles.ymmGrid}>
                  <div className={styles.ymmField}>
                    <label className={styles.fieldLabel} htmlFor="ymm-year">Year</label>
                    <div className={styles.selectWrapper}>
                      <select
                        id="ymm-year"
                        className={styles.selectField}
                        value={year}
                        onChange={handleYearChange}
                      >
                        <option value="">Select Year</option>
                        {years.map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                      <ChevronDown size={15} className={styles.selectChevron} aria-hidden="true" />
                    </div>
                  </div>

                  <div className={styles.ymmField}>
                    <label className={styles.fieldLabel} htmlFor="ymm-make">Make</label>
                    <div className={styles.selectWrapper}>
                      <select
                        id="ymm-make"
                        className={styles.selectField}
                        value={make}
                        onChange={handleMakeChange}
                        disabled={!year}
                      >
                        <option value="">Select Make</option>
                        {makes.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <ChevronDown size={15} className={styles.selectChevron} aria-hidden="true" />
                    </div>
                  </div>

                  <div className={styles.ymmField}>
                    <label className={styles.fieldLabel} htmlFor="ymm-model">Model</label>
                    <div className={styles.selectWrapper}>
                      <select
                        id="ymm-model"
                        className={styles.selectField}
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        disabled={!make}
                      >
                        <option value="">Select Model</option>
                        {models.map((md) => (
                          <option key={md} value={md}>{md}</option>
                        ))}
                      </select>
                      <ChevronDown size={15} className={styles.selectChevron} aria-hidden="true" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className={styles.vinBlock}>
                  <label className={styles.fieldLabel} htmlFor="vin-input">
                    17-Character VIN
                  </label>
                  <div className={styles.inputWrapper}>
                    <Truck size={15} className={styles.inputIcon} aria-hidden="true" />
                    <input
                      id="vin-input"
                      type="text"
                      className={`${styles.textInput} ${styles.vinInput} ${vinError ? styles.inputError : ""}`}
                      placeholder="e.g. 1FTNE3Y87MKB12345"
                      value={vinInput}
                      maxLength={17}
                      onChange={(e) => {
                        setVinInput(e.target.value.toUpperCase());
                        if (vinError) setVinError(null);
                      }}
                      aria-label="Enter 17-character Vehicle Identification Number"
                      aria-invalid={!!vinError}
                    />
                  </div>
                  {vinError && (
                    <p className={styles.vinError} role="alert">{vinError}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className={`${styles.submitBtn} ${styles.submitBtnFull}`}
                disabled={!vehicleFormValid}
              >
                <Search size={16} strokeWidth={2.5} />
                <span>Find Fitting Parts</span>
              </button>
            </form>
          )}

          {/* Panel footer */}
          <div className={styles.panelFooter}>
            <Link to="/shop" className={styles.browseAll}>
              Browse full catalog
              <ArrowRight size={13} />
            </Link>
            <Link to="/quick-order" className={styles.browseAll}>
              Quick Order pad
              <ArrowRight size={13} />
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
