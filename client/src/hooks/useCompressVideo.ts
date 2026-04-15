import { useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import api from "@/lib/axios";

export interface CompressSettings {
  useGPU: boolean;
  quality: "high" | "balanced" | "small";
  speed: "slow" | "fast" | "veryfast";
  audioMode: "compress" | "copy";
}

export const useCompressVideo = () => {
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [capabilities, setCapabilities] = useState<{
    gpu: { nvidia: false; intel: false; amd: false };
  } | null>(null);

  useEffect(() => {
    api
      .get("/api/compress/capabilities")
      .then((res) => setCapabilities(res.data));
  }, []);

  const mutation = useMutation({
    mutationFn: async ({
      file,
      settings,
    }: {
      file: File;
      settings: CompressSettings;
    }) => {
      const formData = new FormData();
      formData.append("video", file);
      formData.append("settings", JSON.stringify(settings));

      // Estimate time: GPU is ~5x faster for encoding, x265 (small) is 3x slower
      let multiplier = settings.useGPU ? 0.4 : 2;
      if (settings.quality === "small") multiplier *= 3;
      if (settings.speed === "veryfast") multiplier *= 0.7;

      const est = Math.max(
        Math.round((file.size / (1024 * 1024)) * multiplier),
        15,
      );
      setTimeLeft(est);

      const { data } = await api.post("/api/compress", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        responseType: "blob",
        onUploadProgress: (e) => {
          if (e.total) {
            setProgress(Math.round((e.loaded / e.total) * 100));
          }
        },
      });

      return data as Blob;
    },
    onSuccess: (blob, { file }) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const originalName = file.name.split(".");
      const ext = originalName.pop();
      const newName = `${originalName.join(".")}_compressed.${ext}`;
      a.download = newName;
      document.body.appendChild(a);
      a.click();

      window.setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }, 100);

      setProgress(0);
      setTimeLeft(null);
    },
    onError: () => {
      setProgress(0);
      setTimeLeft(null);
    },
  });

  useEffect(() => {
    let interval: number;
    if (mutation.isPending && timeLeft !== null && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [mutation.isPending, timeLeft]);

  return { ...mutation, progress, timeLeft, capabilities };
};
