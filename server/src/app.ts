import express from "express";
import cors from "cors";
import helmet from "helmet";
import { configDotenv } from "dotenv";
import morganMiddleware from "./middleware/httplogger.js";
import compressRoutes from "./routes/compress.routes.js";

configDotenv();

const app = express();

app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || "http://localhost:5173",
      "http://localhost",
    ],
    credentials: true,
  }),
);
app.use(helmet());
app.use(morganMiddleware);
app.use(express.urlencoded({ extended: true }));
app.use("/api/compress", compressRoutes);
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ message: "OK" });
});

export default app;
