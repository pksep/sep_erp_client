/** Ограничение HTML описания из CreateTaskDto и UpdateTaskDto сервера доски. */
export const TASK_DESCRIPTION_MAX_LENGTH = 200000;

export const TASK_DESCRIPTION_LENGTH_MESSAGE =
  'Описание задачи слишком большое: допустимо не более 200 000 символов с форматированием. Сократите текст, а фотографии добавьте через «Прикрепить файл».';
