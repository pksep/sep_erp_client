import { getSDK, CbEvents } from '@openim/wasm-client-sdk';

const OpenIM = getSDK();

function setupOpenIM() {
  OpenIM.on(CbEvents.OnConnecting, () => {
    console.debug('[OpenIM] Connecting...');
  });

  OpenIM.on(CbEvents.OnConnectSuccess, () => {
    console.debug('[OpenIM] Connected successfully!');
  });

  OpenIM.on(CbEvents.OnConnectFailed, err => {
    console.error('[OpenIM] Connection failed:', err);
  });
}

export { OpenIM, setupOpenIM };
