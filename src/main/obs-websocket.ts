import { OBSWebSocket } from "obs-websocket-js";
import constants from "./constants";

const obs = new OBSWebSocket();

// Infer return type of obs.connect so connection utils can provide accurate return types
export type ConnectionResult = Awaited<ReturnType<typeof obs.connect>>;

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
export const connect = async (
  address: string,
  port: string,
  password: string,
): Promise<ConnectionResult> => {
  const url = constructWebSocketURL(address, port);

  try {
    console.log(`Attempting OBS WebSocket connection to ${url}`);
    const connection = await obs.connect(url, password);
    console.log(`Connected to OBS WebSocket at ${url}`);
    return connection;
  } catch (error) {
    console.error(
      `Failed to connect to OBS WebSocket at ${url}`,
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : error,
    );
    throw error;
  }
};

/**
 * Utility function to connect to a local OBS WebSocket instance using environment variables
 * @INSECURE for local environment use only, Do not expose secrets to the renderer process!
 */
export const connectToLocal = async (): Promise<ConnectionResult> => {
  console.log(
    `Connecting to OBS WebSocket using address=${OBS_WEBSOCKET_ADDRESS} port=${OBS_WEBSOCKET_PORT}`,
  );

  return await connect(
    OBS_WEBSOCKET_ADDRESS,
    OBS_WEBSOCKET_PORT,
    OBS_WEBSOCKET_PASSWORD,
  );
};

/**
 * Utility function to disconnect from OBS WebSocket instance
 */
export const disconnect = async (): Promise<void> => {
  try {
    await obs.disconnect();
    console.log(`Disconnected from OBS WebSocket`);
  } catch (error) {
    console.error(
      `Failed to disconnect from OBS WebSocket`,
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : error,
    );
  }
};
