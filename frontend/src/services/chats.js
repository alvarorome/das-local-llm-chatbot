import { authorizedRequest } from "@/services/auth";

export function getChats() {
  return authorizedRequest("/api/chats/", {}, "No se pudieron cargar los chats");
}

export function createChat(title) {
  return authorizedRequest(
    "/api/chats/",
    {
      method: "POST",
      body: JSON.stringify({ title }),
    },
    "No se pudo crear el chat"
  );
}

export function getChatMessages(chatId) {
  return authorizedRequest(
    `/api/chats/${chatId}/`,
    {},
    "No se pudieron cargar los mensajes"
  );
}

export function sendMessage(chatId, content) {
  return authorizedRequest(
    `/api/chats/${chatId}/message/`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    },
    "No se pudo enviar el mensaje"
  );
}

export function deleteChat(chatId) {
  return authorizedRequest(
    `/api/chats/${chatId}/`,
    {
      method: "DELETE",
    },
    "No se pudo borrar el chat"
  );
}

export function getUsage() {
  return authorizedRequest("/api/usage/", {}, "No se pudo cargar el uso de mensajes");
}
