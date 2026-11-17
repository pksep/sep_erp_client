import { onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import PATH_TO_SERVER from '@/utils/path';

/** Checks idle ERP windows as well as active requests after remote revocation. */
export function useCentralSessionHeartbeat(): void {
  const authStore = useAuthStore();
  let inFlight = false;

  /** The server checks cookies and refreshes expired access tokens normally. */
  const check = async (): Promise<void> => {
    if (!authStore.getAuth || inFlight) return;
    const revision = authStore._sessionRevision;
    const token = authStore.getAuth.token;
    inFlight = true;

    try {
      const response = await fetch(`${PATH_TO_SERVER}api/auth/session`, {
        credentials: 'include',
        signal: AbortSignal.timeout(5000)
      });
      // A delayed 401 from another account must not log out the new session.
      if (
        response.status === 401 &&
        revision === authStore._sessionRevision &&
        token === authStore.getAuth?.token
      ) {
        authStore.handleUnauthorized();
      }

      if (response.ok) {
        const result: unknown = await response.json();
        // Keep bearer consumers, including notification sockets, on rotated cookies.
        if (
          revision === authStore._sessionRevision &&
          authStore.getAuth &&
          token === authStore.getAuth.token &&
          typeof result === 'object' &&
          result !== null &&
          'token' in result &&
          typeof result.token === 'string' &&
          result.token !== authStore.getAuth.token
        ) {
          authStore.updateAuth({
            auth: { ...authStore.getAuth, token: result.token }
          });
        }
      }
    } catch {
      // Network/service errors allow retry without clearing the account.
    } finally {
      inFlight = false;
    }
  };

  const timer = window.setInterval(check, 10000);
  window.addEventListener('focus', check);
  watch(() => authStore._sessionRevision, check);
  onUnmounted(() => {
    window.clearInterval(timer);
    window.removeEventListener('focus', check);
  });
}
