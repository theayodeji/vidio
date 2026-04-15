import type { InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = ({
  label,
  error,
  id,
  className = "",
  ...props
}: InputProps) => (
  <div className={styles.wrapper}>
    {label && (
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
    )}
    <input
      id={id}
      className={`${styles.input} ${error ? styles.inputError : ""} ${className}`}
      {...props}
    />
    {error && <p className={styles.error}>{error}</p>}
  </div>
);
