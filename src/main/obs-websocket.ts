import { OBSWebSocket } from "obs-websocket-js";
import constants from "./constants";

const obs = new OBSWebSocket();

// Infer return type of obs.connect so connection utils can provide accurate return types
type ConnectResult = Awaited<ReturnType<typeof obs.connect>>;

const { OBS_WEBSOCKET_ADDRESS, OBS_WEBSOCKET_PORT, OBS_WEBSOCKET_PASSWORD } =
  constants;

/**
 * May need to support `wss` and reverse proxy port forwarding in the future,
 * for now we can assume `ws` protocol and a required port
 */
const constructWebSocketURL = (address: string, port?: string) =>
  `ws://${address}:${port}`;

/**
 * Utility function to connect to an OBS WebSocket instance
 * use connectToLocal for local environments
 * @TODO add support for secure WebSocket connections and reverse proxy setups in the future
 */
const connect = async (
  address: string,
  port: string,
  password: string,
): Promise<ConnectResult> => {
  const url = constructWebSocketURL(address, port);

  try {
    const connection = await obs.connect(url, password);
    console.log(`Connected to OBS WebSocket at ${url}`);
    return connection;
  } catch (error) {
    console.error(`Failed to connect to OBS WebSocket at ${url}:`, error);
    throw error;
  }
};

/**
 * Utility function to connect to a local OBS WebSocket instance using environment variables
 * @INSECURE for local environment use only, Do not expose secrets to the renderer process!
 */
const connectToLocal = async (): Promise<ConnectResult> => {
  const url = constructWebSocketURL(OBS_WEBSOCKET_ADDRESS, OBS_WEBSOCKET_PORT);

  return await obs.connect(url, OBS_WEBSOCKET_PASSWORD);
};

export default {
  OBSWebSocket: obs,
  connect,
  connectToLocal,
};
