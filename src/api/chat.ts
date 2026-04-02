interface IChatAndroidVersionResponse {
  version?: string | null;
}

const CHAT_SERVER_URL = import.meta.env.VITE_CHAT_SERVER_URL;

const useChat = () => {
  const fetchGetAndroidVersion = async (): Promise<string> => {
    if (!CHAT_SERVER_URL) {
      return '';
    }

    const response = await fetch(`${CHAT_SERVER_URL}/api/chat/android/version`);

    if (!response.ok) {
      return '';
    }

    const contentType = response.headers.get('Content-Type') ?? '';

    if (!contentType.includes('application/json')) {
      return (await response.text()).trim();
    }

    const result = (await response.json()) as IChatAndroidVersionResponse;

    if (result && typeof result === 'object' && 'version' in result) {
      return String(result.version ?? '').trim();
    }

    return '';
  };

  return {
    fetchGetAndroidVersion
  };
};

export default useChat;
