/** Возвращает защищённый адрес чтения, сохраняя бакет и точный ключ MinIO. */
export const getFileReadBaseUrl = (
  storageBaseUrl: string,
  serverBaseUrl: string
): string => {
  const storageUrl = new URL(storageBaseUrl);
  const storagePath = storageUrl.pathname.replace(/^\/(?:api\/)?s3\//, '/');

  // Повторные слеши после бакета могут быть частью сохранённого ключа.
  return `${serverBaseUrl.replace(/\/+$/, '')}/api/s3${storagePath}`;
};

/** Переводит ссылки текущего хранилища на чтение через сессию ERP. */
export const resolveFileReadUrl = (
  filePath: string,
  storageBaseUrl: string,
  readBaseUrl: string
): string => {
  // Превью выбранных пользователем файлов остаются в браузере.
  if (/^(?:blob:|data:)/i.test(filePath)) return filePath;

  // Локальный прокси ERP может добавлять префикс перед /api/s3/.
  const readRoot = `${readBaseUrl.split('/api/s3/')[0]}/api/s3/`;

  if (/^\/(?:api\/)?s3\//.test(filePath)) {
    return readRoot + filePath.replace(/^\/(?:api\/)?s3\//, '');
  }

  if (!/^(?:https?:)?\/\//i.test(filePath)) return readBaseUrl + filePath;

  const fileUrl = new URL(filePath, storageBaseUrl);
  const storageUrl = new URL(storageBaseUrl);

  // Уже защищённые ссылки не дополняем адресом CDN повторно.
  if (fileUrl.href.startsWith(readRoot)) return fileUrl.href;

  const storageRoot = /^\/(?:api\/)?s3\//.test(storageUrl.pathname)
    ? storageUrl.pathname.match(/^\/(?:api\/)?s3\//)![0]
    : `${storageUrl.pathname.replace(/\/+$/, '')}/`;

  if (
    fileUrl.origin === storageUrl.origin &&
    fileUrl.pathname.startsWith(storageRoot)
  ) {
    // Сохраняем query, экранирование и слеши; чужие CDN не переписываем.
    const suffix = fileUrl.href.slice(
      fileUrl.origin.length + storageRoot.length
    );
    const bucket = /^\/(?:api\/)?s3\//.test(storageRoot)
      ? ''
      : storageRoot.slice(1);

    return readRoot + bucket + suffix;
  }

  // Включая protocol-relative ссылки: Request требует полный HTTP(S)-адрес.
  return fileUrl.href;
};
