"use client";

import { Badge, Button } from "@vlives/ui";
import { useCallback, useEffect, useState } from "react";

interface ApiHealthBadgeProps {
  apiUrl: string;
}

type ConnectionState = "checking" | "online" | "offline";

async function fetchHealthStatus(apiUrl: string): Promise<ConnectionState> {
  try {
    const response = await fetch(`${apiUrl}/health`, { cache: "no-store" });
    return response.ok ? "online" : "offline";
  } catch {
    return "offline";
  }
}

export function ApiHealthBadge({ apiUrl }: ApiHealthBadgeProps) {
  const [state, setState] = useState<ConnectionState>("checking");

  const handleRefresh = useCallback(async () => {
    setState("checking");
    const nextState = await fetchHealthStatus(apiUrl);
    setState(nextState);
  }, [apiUrl]);

  useEffect(() => {
    let active = true;

    void fetchHealthStatus(apiUrl).then((nextState) => {
      if (active) {
        setState(nextState);
      }
    });

    return () => {
      active = false;
    };
  }, [apiUrl]);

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
