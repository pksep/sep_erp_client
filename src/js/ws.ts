export const wsPathsEmit = {
  // Отправляем чтобы получить всех подключенных пользователей
  connected_users: `connected_users`,
  // Отправляем новое сообщение
  new_message: `new_message`
};

// Слущатели используются только в компанентах
export const wsPathsOn = {
  // Уведомляет о подключенном пользователе к программе
  CONNECT_USER: () => `CONNECT_USER`,
  // Уведомляет о отключенном пользователе
  DISCONNECT_USER: () => `DISCONNECT_USER`,
  // Получает сообщение которое было отправлено пользователю
  ON_MESSAGE_: user_id => `ON_MESSAGE_${user_id}`,
  // Получае для конкретного пользователя
  // всех подключенных пользователей к прогремме
  CONNECTED_USERS_: user_id => `CONNECTED_USERS_${user_id}`
};
