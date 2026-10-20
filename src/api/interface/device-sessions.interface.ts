export interface IDeviceApplication {
  id: string;
  first_seen_at: string;
  last_seen_at: string;
}

export interface IDeviceSession {
  id: string;
  user_agent: string;
  ip_address: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  current: boolean;
  applications: IDeviceApplication[];
}

export interface IRevokeDeviceSessionsResult {
  revoked_ids: string[];
  current_revoked: boolean;
}
