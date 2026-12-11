import type { ChangeEvent } from "react";
import { Minus, Plus } from "lucide-react";
import styles from "./QtyStepper.module.scss";

export interface QtyStepperProps {
  value: number;
  onChange: (qty: number) => void;
  min?: number;
  max?: number;
  ariaLabel?: string;
  className?: string;
}

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  ariaLabel = "Item quantity",
  className = "",
}: QtyStepperProps) {
  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    if (rawVal === "") {
      onChange(min);
      return;
    }
    const parsed = parseInt(rawVal, 10);
    if (!isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(clamped);
    }
  };

  return (
    <div className={`${styles.stepperWrapper} ${className}`.trim()}>
      <button
        type="button"
        className={styles.stepBtn}
        onClick={handleDecrement}
        disabled={value <= min}
        aria-label={`Decrease ${ariaLabel}`}
      >
        <Minus size={15} strokeWidth={1.75} aria-hidden="true" />
      </button>

      <input
        type="number"
        className={styles.qtyInput}
        value={value}
        onChange={handleInputChange}
        min={min}
        max={max}
        aria-label={ariaLabel}
      />

      <button
        type="button"
        className={styles.stepBtn}
        onClick={handleIncrement}
        disabled={value >= max}
        aria-label={`Increase ${ariaLabel}`}
      >
        <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
