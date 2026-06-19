// Constants for the main process only
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

export default {
  OBS_WEBSOCKET_ADDRESS: process.env.OBS_WEBSOCKET_ADDRESS || "",
  OBS_WEBSOCKET_PORT: process.env.OBS_WEBSOCKET_PORT || "",
  OBS_WEBSOCKET_PASSWORD: process.env.OBS_WEBSOCKET_PASSWORD || "",
};
