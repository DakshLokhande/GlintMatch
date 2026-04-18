"use client";

import { Button } from "@/components/ui/button";

export default function LogoutButton() {
  const handleLogout = async () => {
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok && response.status !== 302) {
        console.error("Logout failed", response.status, await response.text());
      }
    } catch (error) {
      console.error("Logout API error", error);
    }

    localStorage.clear();
    sessionStorage.clear();

    window.location.href = "/welcome";
  };

  return (
    <Button variant="destructive" size="sm" onClick={handleLogout}>
      Logout
    </Button>
  );
}