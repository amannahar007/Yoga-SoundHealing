"use client";

import { useAuth } from "@/components/AuthProvider";

export function AdminSignOutButton() {
  const { signOut } = useAuth();

  return (
    <button type="button" onClick={() => void signOut()} className="btn-secondary">
      Log out
    </button>
  );
}
