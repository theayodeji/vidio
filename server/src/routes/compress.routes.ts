import { Router } from "express";
import fs from "fs";
import path from "path";
import ffmpeg from "@ts-ffmpeg/fluent-ffmpeg";
import upload from "../lib/multer.js";

const router = Router();

// GPU Detection function
const detectGPU = async (): Promise<{
  nvidia: boolean;
  intel: boolean;
  amd: boolean;
}> => {
  return new Promise((resolve) => {
    ffmpeg.getAvailableEncoders((err, encoders) => {
      if (err) return resolve({ nvidia: false, intel: false, amd: false });
      resolve({
        nvidia: "h264_nvenc" in encoders,
        intel: "h264_qsv" in encoders,
        amd: "h264_amf" in encoders,
      });
    });
  });
};

router.get("/capabilities", async (req, res) => {
  const gpu = await detectGPU();
  res.json({ gpu });
});

router.post("/", upload.single("video"), async (req, res): Promise<any> => {
  if (!req.file) {
    return res.status(400).json({ message: "No video provided" });
  }

  const settings = req.body.settings ? JSON.parse(req.body.settings) : {};
  const {
    useGPU = false,
    quality = "balanced",
    speed = "fast",
    audioMode = "compress",
  } = settings;

  const inputPath = req.file.path;
  const originalExt = path.extname(req.file.originalname) || ".mp4";
  const outputPath = `${inputPath}_compressed${originalExt}`;

  // Capabilities check for safety
  const gpuCaps = await detectGPU();
  const gpuType = gpuCaps.nvidia
    ? "nvidia"
    : gpuCaps.intel
      ? "intel"
      : gpuCaps.amd
        ? "amd"
        : null;

  const cpuCodecMap: Record<string, { codec: string; crf: number }> = {
    high: { codec: "libx264", crf: 18 },
    balanced: { codec: "libx264", crf: 24 },
    small: { codec: "libx265", crf: 28 },
  };

  const gpuCodecMap: Record<string, string> = {
    nvidia: "h264_nvenc",
    intel: "h264_qsv",
    amd: "h264_amf",
  };

  const defaultCodec = { codec: "libx264", crf: 24 };
  const settingsObj = cpuCodecMap[quality] || defaultCodec;
  const { codec, crf } = settingsObj;
  const finalCodec = useGPU && gpuType ? gpuCodecMap[gpuType] : codec;

  let command = ffmpeg(inputPath)
    .videoCodec(finalCodec || "libx264")
    .outputOptions([`-preset ${speed}`]);

  if (!useGPU || !gpuType) {
    command = command.outputOptions([`-crf ${crf}`]);
  } else if (gpuType === "nvidia") {
    // NVENC uses -cq for constant quality
    const cqMap: Record<string, number> = { high: 19, balanced: 25, small: 31 };
    command = command.outputOptions([`-cq ${cqMap[quality] || 25}`]);
  }

  // Audio handling
  if (audioMode === "compress") {
    command = command.audioCodec("aac").audioBitrate("128k");
  } else if (audioMode === "copy") {
    command = command.audioCodec("copy");
  } else if (audioMode === "strip") {
    command = command.noAudio();
  }

  command = command.outputOptions(["-movflags +faststart"]);

  command
    .on("error", (err) => {
      console.error("[compress.routes] Compression error:", err);
      fs.unlink(inputPath, () => {});
      if (!res.headersSent) {
        res
          .status(500)
          .json({ message: "Compression failed", error: err.message });
      }
    })
    .on("end", () => {
      res.download(outputPath, req.file!.originalname, (err) => {
        if (err) {
          console.error("[compress.routes] Download error:", err);
        }
        fs.unlink(inputPath, () => {});
        fs.unlink(outputPath, () => {});
      });
    })
    .save(outputPath);
});

export default router;
