"use client";

import { useEffect } from "react";

/**
 * Netlify adds a "Powered by Netlify" badge (iframe#nl-badge-frame) at the bottom
 * right of the page. On phones it would cover the bottom menu and the PIN pad, so
 * while the badge is present we mark <html> and the CSS reserves space under them.
 * No badge (local testing, or if Netlify stops showing it) → nothing changes.
 */
export function NetlifyBadgeSpace() {
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => root.classList.toggle("has-nl-badge", !!document.getElementById("nl-badge-frame"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.body, { childList: true });
    return () => {
      obs.disconnect();
      root.classList.remove("has-nl-badge");
    };
  }, []);
  return null;
}
