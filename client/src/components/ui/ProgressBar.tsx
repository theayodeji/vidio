import styles from "./ProgressBar.module.css";

interface ProgressBarProps {
  value: number; // 0–100
  label?: string;
}

export const ProgressBar = ({ value, label }: ProgressBarProps) => (
  <div className={styles.wrapper}>
    {label && (
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <span className={styles.pct}>{value}%</span>
      </div>
    )}
    <div className={styles.track}>
      <div className={styles.fill} style={{ width: `${value}%` }} />
    </div>
  </div>
);
