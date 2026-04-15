import app from "./app.js";
import logger from "./utils/logger.js";
import { createServer } from "http";
const PORT = process.env.PORT || 3000;

const server = createServer(app);

server.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});
