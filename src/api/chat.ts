import type { IChatMeetingLink } from '@/api/interface/chat.interface';
import { trackedServiceFetch } from '@/utils/api/http-request-telemetry';

const CHAT_MEETING_LINKS_URL =
  'https://chat-server-prod.pksep.ru/api/calls/meeting-links';

/** Создаёт одноразовую ссылку комнаты звонка через chat API. */
export async function createChatMeetingLink(
  erpToken: string
): Promise<IChatMeetingLink> {
  let response: Response;

  try {
    // Chat API авторизует запрос напрямую текущим ERP-токеном.
    response = await trackedServiceFetch('/chat-api', CHAT_MEETING_LINKS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${erpToken}`,
        Accept: 'application/json'
      }
    });
  } catch {
    // Сетевая ошибка отличается от корректного HTTP-ответа с ошибочным статусом.
    throw new Error('Не удалось подключиться к серверу звонков');
  }

  // Текст сохраняет HTTP-код из предоставленного контракта для диагностики.
  if (!response.ok) {
    throw new Error(`Не удалось создать ссылку: HTTP ${response.status}`);
  }

  // Успешный ответ должен содержать готовую ссылку для поля формы.
  const meeting = (await response
    .json()
    .catch(() => null)) as IChatMeetingLink | null;
  if (!meeting || typeof meeting.url !== 'string' || !meeting.url.trim()) {
    throw new Error('Сервер звонков вернул некорректный ответ');
  }

  return meeting;
}
