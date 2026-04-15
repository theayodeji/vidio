import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  UploadCloud,
  CheckCircle,
  Zap,
  Settings2,
  Music,
  FastForward,
} from "lucide-react";
import {
  useCompressVideo,
  type CompressSettings,
} from "@/hooks/useCompressVideo";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import styles from "./Compress.module.css";
import { useState, useEffect } from "react";

const schema = z.object({
  file: z.custom<FileList>(
    (v) => v instanceof FileList && v.length > 0,
    "Please select a video",
  ),
});

type FormData = z.infer<typeof schema>;

const Compress = () => {
  const { mutateAsync, isPending, progress, timeLeft, capabilities } =
    useCompressVideo();
  const [isSuccess, setIsSuccess] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  const [settings, setSettings] = useState<CompressSettings>({
    useGPU: false,
    quality: "balanced",
    speed: "fast",
    audioMode: "compress",
  });

  const hasGpu = !!(
    capabilities?.gpu?.nvidia ||
    capabilities?.gpu?.intel ||
    capabilities?.gpu?.amd
  );

  useEffect(() => {
    const t = setTimeout(() => setShowIntro(false), 2000);
    return () => clearTimeout(t);
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const fileList = watch("file");
  const fileName = fileList?.[0]?.name;

  const onSubmit = async (data: FormData) => {
    try {
      setIsSuccess(false);
      await mutateAsync({ file: data.file[0], settings });
      setIsSuccess(true);
      reset();
      // Hide success message after 3 seconds
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to compress video", err);
    }
  };

  if (showIntro) {
    return (
      <div className={`${styles.page} ${styles.introWrap}`}>
        <div className={styles.introLogo}>
          <span className={styles.introMark}>V</span>
          <span className={styles.introName}>Vidio</span>
        </div>
        <p className={styles.introSub}>By McGeorge Development Team</p>
      </div>
    );
  }

  return (
    <div className={`${styles.page} ${styles.fadeEnter}`}>
      <header className={styles.header}>
        <h1 className={styles.heading}>Compress Video</h1>
        <p className={styles.sub}>
          Stateless offline compression - file is immediately discarded from
          server.
        </p>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className={styles.form}
        noValidate
      >
        {/* Drop zone */}
        <div className={styles.dropZone}>
          <input
            id="file"
            type="file"
            accept="video/*"
            className={styles.fileInput}
            {...register("file")}
          />
          <label htmlFor="file" className={styles.dropLabel}>
            <UploadCloud size={40} className={styles.dropIcon} />
            {fileName ? (
              <>
                <span className={styles.fileName}>{fileName}</span>
              </>
            ) : (
              <>
                <span className={styles.dropText}>
                  Drag &amp; drop or click to select
                </span>
                <span className={styles.dropHint}>
                  MP4, MOV, MKV up to 10 GB
                </span>
              </>
            )}
          </label>
          {errors.file && (
            <p className={styles.fileError}>{String(errors.file.message)}</p>
          )}
        </div>

        {/* Settings Section */}
        <div className={styles.settingsGrid}>
          <div className={styles.settingCard}>
            <label className={styles.settingLabel}>
              <Settings2 size={16} /> Quality
            </label>
            <select
              className={styles.select}
              value={settings.quality}
              onChange={(e) =>
                setSettings((s) => ({ ...s, quality: e.target.value as any }))
              }
            >
              <option value="balanced">Balanced (Recommended)</option>
              <option value="high">High Quality (Larger file)</option>
              <option value="small">Super Small (x265 - Slower)</option>
            </select>
          </div>

          <div className={styles.settingCard}>
            <label className={styles.settingLabel}>
              <FastForward size={16} /> Speed
            </label>
            <select
              className={styles.select}
              value={settings.speed}
              onChange={(e) =>
                setSettings((s) => ({ ...s, speed: e.target.value as any }))
              }
            >
              <option value="fast">Fast</option>
              <option value="veryfast">Very Fast (Lower efficiency)</option>
              <option value="slow">Slow (Max efficiency)</option>
            </select>
          </div>

          <div className={styles.settingCard}>
            <label className={styles.settingLabel}>
              <Music size={16} /> Audio
            </label>
            <div className={styles.radioGroup}>
              <button
                type="button"
                className={`${styles.radioBtn} ${settings.audioMode === "compress" ? styles.active : ""}`}
                onClick={() =>
                  setSettings((s) => ({ ...s, audioMode: "compress" }))
                }
              >
                <Music size={14} /> Compress
              </button>
              <button
                type="button"
                className={`${styles.radioBtn} ${settings.audioMode === "copy" ? styles.active : ""}`}
                onClick={() =>
                  setSettings((s) => ({ ...s, audioMode: "copy" }))
                }
              >
                <Music size={14} /> Original
              </button>
            </div>
          </div>

          <div
            className={`${styles.settingCard} ${!hasGpu ? styles.disabled : ""}`}
          >
            <label className={styles.settingLabel}>
              <Zap size={16} /> Hardware Accel
            </label>
            <button
              type="button"
              disabled={!hasGpu}
              className={`${styles.toggle} ${settings.useGPU ? styles.active : ""}`}
              onClick={() => setSettings((s) => ({ ...s, useGPU: !s.useGPU }))}
            >
              <div className={styles.toggleThumb} />
              <span>
                {settings.useGPU
                  ? "Enabled"
                  : hasGpu
                    ? "Disabled"
                    : "Not Found"}
              </span>
            </button>
            {!hasGpu && (
              <p className={styles.hint}>
                No compatible GPU (NVIDIA/Intel/AMD) detected.
              </p>
            )}
          </div>
        </div>

        {isPending && (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <ProgressBar
              value={progress}
              label={progress < 100 ? "Uploading..." : "Compressing..."}
            />
            {timeLeft !== null && (
              <div
                style={{
                  fontSize: "14px",
                  color: "var(--text-secondary)",
                  textAlign: "center",
                }}
              >
                {/* Treating '20 minutes' as 20 seconds for standard UX 'just a little longer' context */}
                {timeLeft <= 20
                  ? "Just a little longer..."
                  : `Estimated time left: ${Math.floor(timeLeft / 60)}m ${timeLeft % 60}s`}
              </div>
            )}
          </div>
        )}

        {isSuccess && !isPending && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--accent)",
              fontSize: "14px",
              fontWeight: 500,
            }}
          >
            <CheckCircle size={20} /> Compression complete. The download should
            start automatically.
          </div>
        )}

        <div className={styles.actions}>
          <Button type="submit" loading={isPending} id="compress-submit">
            Compress Video
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Compress;
