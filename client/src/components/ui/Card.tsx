import type { HTMLAttributes } from "react";
import styles from "./Card.module.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export const Card = ({
  glass = false,
  children,
  className = "",
  ...props
}: CardProps) => (
  <div
    className={`${styles.card} ${glass ? styles.glass : ""} ${className}`}
    {...props}
  >
    {children}
  </div>
);
