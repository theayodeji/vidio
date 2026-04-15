import styles from "./Badge.module.css";
import type { VideoStatus } from "../../types/video";

interface BadgeProps {
  status: VideoStatus;
}

const LABELS: Record<VideoStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  ready: "Ready",
  error: "Error",
};

export const Badge = ({ status }: BadgeProps) => (
  <span className={`${styles.badge} ${styles[status]}`}>{LABELS[status]}</span>
);
