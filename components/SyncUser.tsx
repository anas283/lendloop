"use client";

import { api } from "@/convex/_generated/api";
import { Authenticated, useMutation } from "convex/react";
import { useEffect } from "react";

export function SyncUser() {
  return (
    <Authenticated>
      <SyncUserOnAuthenticated />
    </Authenticated>
  );
}

function SyncUserOnAuthenticated() {
  const storeUser = useMutation(api.users.store);

  useEffect(() => {
    storeUser({}).catch((error) => {
      console.error("Failed to sync user", error);
    });
  }, [storeUser]);

  return null;
}
