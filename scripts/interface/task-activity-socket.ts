export interface IActivityTestSocket {
  active: boolean;
  connected: boolean;
  closed: boolean;
  handlers: Map<string, (...args: string[]) => void>;
  on: (name: string, handler: (...args: string[]) => void) => void;
  removeAllListeners: () => void;
  disconnect: () => void;
  connect: () => void;
}
