// Constants for the main process only
import dotenv from "dotenv";
dotenv.config();

export default {
  OBS_WEBSOCKET_ADDRESS: process.env.OBS_WEBSOCKET_ADDRESS || "localhost",
  OBS_WEBSOCKET_PORT: process.env.OBS_WEBSOCKET_PORT || "4444",
  OBS_WEBSOCKET_PASSWORD: process.env.OBS_WEBSOCKET_PASSWORD || "",
};
