"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut } from "@vlives/ui";
import { ApiHttpError } from "@/lib/api/errors";
import { getCurrentUser, logout } from "@/lib/api/auth";
import type { AuthUser } from "@/lib/api/schemas";

type SessionState =
  | { status: "loading" }
  | { status: "authenticated"; user: AuthUser }
  | { status: "unauthenticated" }
  | { status: "error"; message: string };

function getSessionErrorState(cause: unknown): SessionState {
  if (cause instanceof ApiHttpError && cause.status === 401) {
    return { status: "unauthenticated" };
  }

  return {
    status: "error",
    message: cause instanceof Error ? cause.message : "Não foi possível verificar sua sessão.",
  };
}

export function SessionControl() {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    getCurrentUser()
      .then((user) => {
        if (isActive) {
          setSession({ status: "authenticated", user });
        }
      })
      .catch((cause: unknown) => {
        if (isActive) {
          setSession(getSessionErrorState(cause));
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  async function handleRetry() {
    setSession({ status: "loading" });

    try {
      const user = await getCurrentUser();
      setSession({ status: "authenticated", user });
    } catch (cause) {
      setSession(getSessionErrorState(cause));
    }
  }

  async function handleLogout() {
    setLogoutError(null);
    setIsLoggingOut(true);

    try {
      await logout();
      setIsMenuOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (cause) {
      setLogoutError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível encerrar sua sessão. Tente novamente.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (session.status === "loading") {
    return (
      <div className="text-xs text-[#858585]" role="status" aria-live="polite">
        Verificando sessão...
      </div>
    );
  }

  if (session.status === "unauthenticated") {
    return (
      <Link
        href="/login"
        className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
      >
        Entrar
      </Link>
    );
  }

  if (session.status === "error") {
    return (
      <div className="flex items-center gap-3">
        <span
          className="hidden max-w-48 truncate text-xs text-red-300 sm:inline"
          role="status"
          title={session.message}
        >
          Falha ao verificar sessão
        </span>
        <button
          type="button"
          onClick={() => void handleRetry()}
          className="text-xs font-medium text-white transition-colors hover:text-[var(--primary)]"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  const displayName = session.user.name?.trim() || session.user.email;
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Abrir menu da conta"
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        onClick={() => setIsMenuOpen((open) => !open)}
        className="flex items-center gap-2 rounded-full outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
      >
        <span className="flex size-10 items-center justify-center rounded-full border border-[#573033] bg-[#301b1d] text-sm font-semibold text-white">
          {initial}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`text-[#858585] transition-transform ${isMenuOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isMenuOpen && (
        <div
          role="menu"
          aria-label="Menu da conta"
          className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-xl border border-[var(--border)] bg-[#151515] p-2 shadow-2xl"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#573033] bg-[#301b1d] text-sm font-semibold text-white">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{displayName}</p>
              <p className="mt-0.5 text-xs text-[#858585]">
                {session.user.role === "ADMIN" ? "Administrador" : "Usuário"}
              </p>
            </div>
          </div>

          <div className="truncate px-3 pb-3 text-xs text-[#858585]">{session.user.email}</div>

          <div className="border-t border-[var(--border)] pt-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#d0d0d0] transition-colors hover:bg-[#291516] hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={16} aria-hidden="true" />
              {isLoggingOut ? "Saindo..." : "Sair da conta"}
            </button>
          </div>

          {logoutError && (
            <p className="px-3 py-2 text-xs text-red-300" role="alert">
              {logoutError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
