import serverApi from '@/utils/api/server-api';
import type {
  IDeviceSession,
  IRevokeDeviceSessionsResult
} from './interface/device-sessions.interface';

/** Checks JSON before displaying security-sensitive session information. */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Accepts timestamps only when they can be displayed as valid dates. */
const isDate = (value: unknown): value is string =>
  typeof value === 'string' && Number.isFinite(Date.parse(value));

/** Keeps the client contract compatible with the shared server schema. */
const isDeviceSession = (value: unknown): value is IDeviceSession =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.user_agent === 'string' &&
  typeof value.ip_address === 'string' &&
  typeof value.current === 'boolean' &&
  isDate(value.created_at) &&
  isDate(value.last_seen_at) &&
  isDate(value.expires_at) &&
  Array.isArray(value.applications) &&
  value.applications.every(
    application =>
      isRecord(application) &&
      typeof application.id === 'string' &&
      isDate(application.first_seen_at) &&
      isDate(application.last_seen_at)
  );

/** Loads only the authenticated user's active devices. */
export async function getDeviceSessions(): Promise<IDeviceSession[]> {
  const result: unknown = await serverApi.get('/auth/sessions', {
    parsed: true
  });

  if (
    !isRecord(result) ||
    !Array.isArray(result.sessions) ||
    !result.sessions.every(isDeviceSession)
  ) {
    throw new Error('Сервер вернул некорректный список устройств');
  }

  return result.sessions;
}

/** Uses the canonical auth endpoint to revoke a device across products. */
export async function revokeDeviceSessions(
  sessionId?: string
): Promise<IRevokeDeviceSessionsResult> {
  const result: unknown = await serverApi.post(
    sessionId ? '/auth/sessions/revoke' : '/auth/sessions/revoke-others',
    sessionId ? { session_id: sessionId } : {},
    { parsed: true }
  );

  if (
    !isRecord(result) ||
    typeof result.current_revoked !== 'boolean' ||
    !Array.isArray(result.revoked_ids) ||
    !result.revoked_ids.every(id => typeof id === 'string')
  ) {
    throw new Error('Сервер вернул некорректный результат завершения сеанса');
  }

  return {
    current_revoked: result.current_revoked,
    revoked_ids: result.revoked_ids
  };
}
