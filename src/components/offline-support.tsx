"use client";
import { useEffect } from "react";
export function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/storefront-sw.js").catch(() => {
        /* Browsing still works if offline storage is disabled. */
      });
    }
  }, []);
  return null;
}
