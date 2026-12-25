import { defineStore } from 'pinia';
import { createFileAvailability } from '@/extensions/file/file-availability';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import imageApi from '@/utils/api/image-api';
import { useAuthStore } from './auth';
import type { FileAvailabilityStore } from './interface/file-availability';

/** Общая очередь для файлов карточек и фотографий пользователей текущей сессии. */
export const useFileAvailabilityStore = defineStore(
  'file-availability',
  (): FileAvailabilityStore => {
    const auth = useAuthStore();

    /** Повторный вход того же сотрудника тоже меняет сессию. */
    const session = (): string | null =>
      auth.getAuth?.id ? auth.getAuth.id + ':' + auth._sessionRevision : null;

    return createFileAvailability(
      PATH_TO_FILE_CDN,
      session,
      imageApi.availability
    );
  }
);
