"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { logoutUser } from "@/services/auth";
import { useTheme } from "@/components/ThemeProvider/ThemeProvider";
import { getProfile } from "@/services/user";
import { ROUTES } from "@/utils/routes";
import { isAuthenticated } from "@/utils/storage";
import styles from "./styles.module.css";

const PUBLIC_LINKS = [
  { href: ROUTES.login, label: "Login" },
  { href: ROUTES.register, label: "Registro" },
];

const PRIVATE_LINKS = [
  { href: ROUTES.chats, label: "Chats" },
  { href: ROUTES.profile, label: "Perfil" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { toggleTheme } = useTheme();
  const [loggedIn, setLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const syncHeaderState = useEffectEvent(async () => {
    const authenticated = isAuthenticated();
    setLoggedIn(authenticated);

    if (!authenticated) {
      setIsAdmin(false);
      return;
    }

    try {
      const profile = await getProfile();
      setIsAdmin(Boolean(profile?.is_staff));
    } catch {
      setIsAdmin(false);
    }
  });

  useEffect(() => {
    queueMicrotask(() => {
      syncHeaderState();
    });
  }, [pathname]);

  async function handleLogout() {
    await logoutUser();
    setLoggedIn(false);
    setIsAdmin(false);
    router.push(ROUTES.login);
  }

  const links = loggedIn
    ? [
        ...PRIVATE_LINKS,
        ...(isAdmin ? [{ href: ROUTES.admin, label: "Admin" }] : []),
      ]
    : PUBLIC_LINKS;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href={ROUTES.home} className={styles.brand}>
          ChatBot DAS
        </Link>

        <nav className={styles.nav}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
          >
            Tema
          </button>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? styles.active : ""}
            >
              {link.label}
            </Link>
          ))}
          {loggedIn ? (
            <button type="button" className={styles.logout} onClick={handleLogout}>
              Salir
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
