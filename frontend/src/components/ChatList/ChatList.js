"use client";

import ChatCard from "@/components/ChatCard/ChatCard";
import styles from "./styles.module.css";

export default function ChatList({ chats, onOpen, onDelete }) {
  if (!chats.length) {
    return <p className={styles.empty}>Todavia no tienes chats creados.</p>;
  }

  return (
    <div className={styles.list}>
      {chats.map((chat) => (
        <ChatCard key={chat.id} chat={chat} onOpen={onOpen} onDelete={onDelete} />
      ))}
    </div>
  );
}
