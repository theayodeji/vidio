import morgan, { type StreamOptions } from "morgan";
import logger from "../utils/logger.js";

const stream: StreamOptions = {
  write: (message) => logger.http(message.trim()),
};
const morganMiddleware = morgan("combined", { stream });

export default morganMiddleware;
