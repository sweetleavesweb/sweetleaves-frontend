"use client";

import { useEffect, useRef } from "react";
import { REC_SCRIPT_SRC } from "@/lib/dutchie";

interface Props {
  dutchieParams?: Record<string, string>;
  scriptSrc?: string;
  // Extra query params for the Dutchie script itself (not the page URL).
  scriptParams?: Record<string, string>;
}

// Dutchie sizes its iframe to the full height of its content, so pop-ups that
// center in the iframe (Dutchie Pay's Plaid and code verification) open far below
// the visible screen, and on mobile they trap swipes so they can't be scrolled to.
// During checkout the menu is pinned to the screen at screen height instead, like
// Dutchie's own full-screen checkout mode (not enabled for our store).
const CHECKOUT_PATH = /checkout|pay(\/|%2F)signup/i;
const PINNED_CLASSES = ["fixed", "inset-0", "z-50", "bg-white"];
const PINNED_IFRAME_HEIGHT = "100dvh";

// true/false for a Dutchie route change, null for any other message.
function isCheckoutRoute(data: unknown): boolean | null {
  if (typeof data !== "string") return null;
  try {
    const { event, payload } = JSON.parse(data);
    if (event !== "route:changed") return null;
    return CHECKOUT_PATH.test(JSON.stringify(payload ?? ""));
  } catch {
    return null;
  }
}

export default function DutchieEmbed({ dutchieParams, scriptSrc, scriptParams }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    const container = rootRef.current;

    // Dutchie's script reads dtche params from window.location.search at init time,
    // so they must be present before the script tag is appended.
    const url = new URL(window.location.href);
    for (const key of [...url.searchParams.keys()]) {
      if (key.startsWith("dtche")) url.searchParams.delete(key);
    }
    if (dutchieParams) {
      for (const [key, value] of Object.entries(dutchieParams)) {
        url.searchParams.set(key, value);
      }
    }
    window.history.replaceState(null, "", url.toString());

    // Remove any stale script so a fresh one loads with the updated params.
    document.getElementById("dutchie--embed__script")?.remove();

    const s = document.createElement("script");
    s.id = "dutchie--embed__script";
    const src = new URL(scriptSrc ?? REC_SCRIPT_SRC);
    for (const [key, value] of Object.entries(scriptParams ?? {})) {
      src.searchParams.set(key, value);
    }
    s.src = src.toString();
    s.async = true;
    s.defer = true;
    container.appendChild(s);

    return () => {
      s.remove();
      container.innerHTML = "";
      const cleanUrl = new URL(window.location.href);
      for (const key of [...cleanUrl.searchParams.keys()]) {
        if (key.startsWith("dtche")) cleanUrl.searchParams.delete(key);
      }
      window.history.replaceState(null, "", cleanUrl.toString());
    };
  }, [dutchieParams, scriptSrc, scriptParams]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let pinned = false;
    let dutchieHeight = "";
    const iframe = () => root.querySelector("iframe");

    // Dutchie rewrites the iframe's height on every content change, so re-pin it.
    const holdIframeHeight = () => {
      const frame = iframe();
      if (!pinned || !frame || frame.style.height === PINNED_IFRAME_HEIGHT) return;
      dutchieHeight = frame.style.height;
      frame.style.setProperty("height", PINNED_IFRAME_HEIGHT, "important");
    };

    const setPinned = (next: boolean) => {
      if (next === pinned) return;
      pinned = next;
      PINNED_CLASSES.forEach((c) => root.classList.toggle(c, next));
      if (next) holdIframeHeight();
      else if (dutchieHeight) iframe()?.style.setProperty("height", dutchieHeight, "important");
      // Dutchie re-sends the visible screen area to the iframe on resize.
      window.dispatchEvent(new Event("resize"));
    };

    const onMessage = (e: MessageEvent) => {
      if (e.source !== iframe()?.contentWindow) return;
      const checkout = isCheckoutRoute(e.data);
      if (checkout !== null) setPinned(checkout);
    };

    const observer = new MutationObserver(holdIframeHeight);
    observer.observe(root, { subtree: true, attributes: true, attributeFilter: ["style"] });
    window.addEventListener("message", onMessage);
    setPinned(CHECKOUT_PATH.test(window.location.search));

    return () => {
      observer.disconnect();
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return <div ref={rootRef} />;
}
