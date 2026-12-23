"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import ChatList from "@/components/ChatList/ChatList";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import Input from "@/components/Input/Input";
import Loader from "@/components/Loader/Loader";
import PageTemplate from "@/components/PageTemplate/PageTemplate";
import { createChat, deleteChat, getChats, getUsage } from "@/services/chats";
import { getChatRoute, ROUTES } from "@/utils/routes";
import { isAuthenticated } from "@/utils/storage";
import styles from "./page.module.css";

export default function ChatsPage() {
  const router = useRouter();
  const [chats, setChats] = useState([]);
  const [usage, setUsage] = useState(null);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(ROUTES.login);
      return;
    }

    loadChats();
  }, [router]);

  async function loadChats() {
    try {
      setLoading(true);
      setError("");

      const [chatData, usageData] = await Promise.all([getChats(), getUsage()]);
      setChats(chatData || []);
      setUsage(usageData);
    } catch (loadError) {
      setError(loadError.message || "No se pudieron cargar tus chats");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateChat(event) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const newChat = await createChat(title.trim() || "Nuevo chat");
      router.push(getChatRoute(newChat.id));
    } catch (createError) {
      setError(createError.message || "No se pudo crear el chat");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteChat(chatId) {
    try {
      await deleteChat(chatId);
      setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    } catch (deleteError) {
      setError(deleteError.message || "No se pudo borrar el chat");
    }
  }

  const filteredChats = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return chats;
    }

    return chats.filter((chat) =>
      chat.title.toLowerCase().includes(normalizedSearch)
    );
  }, [chats, search]);

  return (
    <PageTemplate>
      <div className={styles.layout}>
        <Card className={styles.sidebar} title="Tus chats" subtitle="Gestiona tu historial">
          <form className={styles.form} onSubmit={handleCreateChat}>
            <Input
              id="title"
              name="title"
              label="Nuevo chat"
              placeholder="Titulo del chat"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? "Creando..." : "Crear chat"}
            </Button>
          </form>

          <Input
            id="search"
            name="search"
            label="Buscar"
            placeholder="Buscar por titulo"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {usage ? (
            <div className={styles.usage}>
              <p>Mensajes usados: {usage.messages_used}</p>
              <p>Limite total: {usage.messages_limit}</p>
            </div>
          ) : null}
        </Card>

        <Card
          className={styles.content}
          title="Listado de chats"
          subtitle="Recupera una conversacion anterior o crea una nueva"
        >
          {error ? <ErrorMessage message={error} /> : null}
          {loading ? (
            <Loader text="Cargando tus chats..." />
          ) : (
            <ChatList
              chats={filteredChats}
              onOpen={(chatId) => router.push(getChatRoute(chatId))}
              onDelete={handleDeleteChat}
            />
          )}
        </Card>
      </div>
    </PageTemplate>
  );
}
