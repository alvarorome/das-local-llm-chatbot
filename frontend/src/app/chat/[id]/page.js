"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import ChatInput from "@/components/ChatInput/ChatInput";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import Loader from "@/components/Loader/Loader";
import MessageBubble from "@/components/MessageBubble/MessageBubble";
import PageTemplate from "@/components/PageTemplate/PageTemplate";
import {
  deleteChat,
  getChatMessages,
  getUsage,
  sendMessage,
} from "@/services/chats";
import { ROUTES } from "@/utils/routes";
import { isAuthenticated } from "@/utils/storage";
import styles from "./page.module.css";

export default function ChatDetailPage() {
  const params = useParams();
  const router = useRouter();
  const chatId = params.id;

  const [messages, setMessages] = useState([]);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(ROUTES.login);
      return;
    }

    if (chatId) {
      const timeoutId = setTimeout(async () => {
        try {
          setLoading(true);
          setError("");

          const [messageData, usageData] = await Promise.all([
            getChatMessages(chatId),
            getUsage(),
          ]);

          setMessages(messageData || []);
          setUsage(usageData);
        } catch (loadError) {
          setError(loadError.message || "No se pudo cargar el chat");
        } finally {
          setLoading(false);
        }
      }, 0);

      return () => clearTimeout(timeoutId);
    }
  }, [chatId, reloadToken, router]);

  async function handleSend(content) {
    try {
      setSending(true);
      setError("");

      const data = await sendMessage(chatId, content);

      setMessages((prev) => [...prev, data.user_message, data.system_message]);

      const usageData = await getUsage();
      setUsage(usageData);
    } catch (sendError) {
      setError(sendError.message || "No se pudo enviar el mensaje");
    } finally {
      setSending(false);
    }
  }

  async function handleDeleteChat() {
    try {
      await deleteChat(chatId);
      router.push(ROUTES.chats);
    } catch (deleteError) {
      setError(deleteError.message || "No se pudo borrar el chat");
    }
  }

  function renderMessages() {
    if (loading) {
      return (
        <div className={styles.statusScreen}>
          <Loader text="Cargando mensajes del chat..." />
        </div>
      );
    }

    if (error && messages.length === 0) {
      return (
        <div className={styles.statusScreen}>
          <ErrorMessage message={error} />
          <Button
            variant="secondary"
            onClick={() => setReloadToken((current) => current + 1)}
          >
            Reintentar carga
          </Button>
        </div>
      );
    }

    return (
      <>
        {error ? <ErrorMessage message={error} /> : null}

        <div className={styles.messages}>
          {messages.length ? (
            messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))
          ) : (
            <p className={styles.empty}>Todavia no hay mensajes en este chat.</p>
          )}

          {sending ? (
            <div className={styles.pendingState}>
              <Loader text="Esperando la respuesta del modelo..." />
            </div>
          ) : null}
        </div>

        <ChatInput onSend={handleSend} disabled={sending} />
      </>
    );
  }

  return (
    <PageTemplate>
      <div className={styles.layout}>
        <Card className={styles.info}>
          <h1>Conversacion</h1>
          <p className={styles.subtitle}>Chat #{chatId}</p>
          {usage ? (
            <div className={styles.usage}>
              <p>Mensajes usados: {usage.messages_used}</p>
              <p>Mensajes restantes: {usage.messages_limit - usage.messages_used}</p>
            </div>
          ) : null}
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => router.push(ROUTES.chats)}>
              Volver
            </Button>
            <Button variant="danger" onClick={handleDeleteChat}>
              Borrar chat
            </Button>
          </div>
        </Card>

        <Card className={styles.chat}>{renderMessages()}</Card>
      </div>
    </PageTemplate>
  );
}
