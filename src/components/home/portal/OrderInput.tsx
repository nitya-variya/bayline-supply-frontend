import React from "react";
import { RefreshCw, Play, Table2, CheckCircle2, Layers, HelpCircle } from "lucide-react";
import styles from "./TryPortalSection.module.scss";

interface OrderInputProps {
  orderText: string;
  onChangeText: (text: string) => void;
  onParse: () => void;
  onResetSample: () => void;
  parsedCount: number;
}

const PRESETS = [
  {
    name: "Brake Service",
    text: "BL-BRK-1042, 4\nBL-ROT-1090, 2",
    description: "4x Brake Pad Sets + 2x Vented Rotors",
  },
  {
    name: "Fleet Lube & Filter",
    text: "BL-FLT-2007, 3\nBL-OIL-3011, 2",
    description: "3x Filter Cases + 2x Synthetic Oil Drums",
  },
  {
    name: "Full Fleet Restock",
    text: "BL-BRK-1042, 8\nBL-FLT-2007, 6\nBL-BAT-4050, 2\nBL-OIL-3011, 2",
    description: "Multi-category high-volume restock",
  },
];

export const OrderInput: React.FC<OrderInputProps> = ({
  orderText,
  onChangeText,
  onParse,
  onResetSample,
  parsedCount,
}) => {
  const lineCount = Math.max(orderText.split("\n").length, 3);
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  return (
    <div className={styles.orderInputContainer}>
      <div className={styles.inputHeader}>
        <div className={styles.inputTitleGroup}>
          <Table2 size={16} strokeWidth={1.75} className={styles.inputHeaderIcon} />
          <span className={styles.inputTitle}>MULTI-SKU QUICK ORDER PAD</span>
        </div>
        <button
          type="button"
          onClick={onResetSample}
          className={styles.resetBtn}
          title="Reset to default sample list"
        >
          <RefreshCw size={13} />
          <span>Reset Sample</span>
        </button>
      </div>

      {/* Quick Presets Bar */}
      <div className={styles.presetsRow}>
        <div className={styles.presetsLabel}>
          <Layers size={14} strokeWidth={1.75} className={styles.presetSparkleIcon} />
          <span>Quick Presets:</span>
        </div>
        <div className={styles.presetButtons}>
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className={styles.presetPill}
              onClick={() => onChangeText(preset.text)}
              title={preset.description}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Code / Textarea Editor */}
      <div className={styles.editorFrame}>
        <div className={styles.lineNumbers} aria-hidden="true">
          {lineNumbers.map((num) => (
            <span key={num} className={styles.lineNum}>
              {num}
            </span>
          ))}
        </div>

        <textarea
          className={styles.codeTextarea}
          value={orderText}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="BL-BRK-1042, 4&#10;BL-FLT-2007, 2&#10;BL-OIL-3011, 1"
          rows={6}
          spellCheck={false}
          aria-label="Order SKU and quantity input list"
        />
      </div>

      <div className={styles.inputFooter}>
        <div className={styles.helperGroup}>
          <HelpCircle size={13} className={styles.helperIcon} />
          <span className={styles.helperText}>
            Type or paste <code>SKU, Quantity</code> (one per line)
          </span>
        </div>

        <div className={styles.actionGroup}>
          {parsedCount > 0 && (
            <span className={styles.parsedStatus}>
              <CheckCircle2 size={13} className={styles.statusSuccessIcon} />
              {parsedCount} {parsedCount === 1 ? "line" : "lines"} verified
            </span>
          )}
          <button
            type="button"
            onClick={onParse}
            className={styles.parseBtn}
            aria-label="Parse and recalculate order"
          >
            <Play size={12} fill="currentColor" />
            <span>Recalculate</span>
          </button>
        </div>
      </div>
    </div>
  );
};
