"use client";

import { Badge, Button } from "@vlives/ui";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { apiHealthResponseSchema } from "@/lib/api/schemas";

type ConnectionState = "checking" | "online" | "offline";

async function fetchHealthStatus(): Promise<ConnectionState> {
  try {
    await apiRequest("/health", {
      cache: "no-store",
      schema: apiHealthResponseSchema,
    });

    return "online";
  } catch {
    return "offline";
  }
}

export function ApiHealthBadge() {
  const [state, setState] = useState<ConnectionState>("checking");

  const handleRefresh = useCallback(async () => {
    setState("checking");
    const nextState = await fetchHealthStatus();
    setState(nextState);
  }, []);

  useEffect(() => {
    let active = true;

    void fetchHealthStatus().then((nextState) => {
      if (active) {
        setState(nextState);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex items-center gap-3">
      <Badge variant={state === "online" ? "accent" : "outline"}>
        API:{" "}
        {state === "online" ? "Conectada" : state === "checking" ? "Verificando..." : "Offline"}
      </Badge>
      <Button variant="outline" size="sm" onClick={() => void handleRefresh()}>
        Verificar API
      </Button>
    </div>
  );
}
