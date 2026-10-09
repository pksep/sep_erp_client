export interface IActivityTestSocket {
  active: boolean;
  connected: boolean;
  closed: boolean;
  handlers: Map<string, (change?: ITaskActivityChange) => void>;
  on: (name: string, handler: (change?: ITaskActivityChange) => void) => void;
  removeAllListeners: () => void;
  disconnect: () => void;
  connect: () => void;
}
import type { ITaskActivityChange } from '../../src/views/TaskBoard/interface/task-activity';
