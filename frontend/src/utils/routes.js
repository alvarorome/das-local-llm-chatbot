export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  chats: "/chats",
  profile: "/profile",
  admin: "/admin",
};

export function getChatRoute(chatId) {
  return `/chat/${chatId}`;
}

export const PRIVATE_ROUTES = [ROUTES.chats, ROUTES.profile, ROUTES.admin];
