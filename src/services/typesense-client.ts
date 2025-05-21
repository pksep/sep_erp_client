// typesense-client.ts
import Typesense from 'typesense';
import {
  TYPESENSE_API_KEY,
  TYPESENSE_HOST,
  TYPESENSE_PORT,
  TYPESENSE_PROTOCOL,
  TYPESENSE_TIMEOUT_SECONDS
} from '@/utils/path';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export interface IGlobalSearchSchema {
  id: string;
  type: ActionEntityTypes;
  name: string;
  ban: boolean;
  designation?: string;
  articl?: string;
  child_id?: string;
}

export const client = new Typesense.Client({
  nodes: [
    {
      host: TYPESENSE_HOST,
      port: TYPESENSE_PORT,
      protocol: TYPESENSE_PROTOCOL
    }
  ],
  apiKey: TYPESENSE_API_KEY, // Search-only API key
  connectionTimeoutSeconds: TYPESENSE_TIMEOUT_SECONDS
});
