"use client";

import { useEffect, useRef, useState } from "react";
import { locations, type Location } from "@/lib/locations";
import { REC_SCRIPT_SRC } from "@/lib/dutchie";

interface Props {
  dutchieParams?: Record<string, string>;
  scriptSrc?: string;
  // Extra query params for the Dutchie script itself (not the page URL).
  scriptParams?: Record<string, string>;
}

// Dutchie sizes its iframe to its content, but its Dutchie Pay signup page never
// reports a height, so the iframe keeps the previous page's (often thousands of px).
// Pop-ups that center in the iframe (Plaid, code verification) then open far below
// the visible screen, and on mobile they trap swipes so they can't be scrolled to.
// On that page the menu is pinned to the screen at screen height instead, which is
// also the height Dutchie gives the page when it loads on its own. Checkout itself
// is left alone: it doesn't scroll inside a screen-height iframe.
const PAY_SIGNUP_PATH = /pay(\/|%2F)signup/i;
const PINNED_CLASSES = ["fixed", "inset-0", "z-50", "bg-white"];
const PINNED_IFRAME_HEIGHT = "100dvh";

// true/false for a Dutchie route change, null for any other message.
function isPaySignupRoute(data: unknown): boolean | null {
  if (typeof data !== "string") return null;
  try {
    const { event, payload } = JSON.parse(data);
    if (event !== "route:changed") return null;
    return PAY_SIGNUP_PATH.test(JSON.stringify(payload ?? ""));
  } catch {
    return null;
  }
}

export default function DutchieEmbed(props: Props) {
  const [previewStore, setPreviewStore] = useState<Location | null>();

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview") return;
    function update(event: Event) {
      setPreviewStore((event as CustomEvent<Location>).detail);
    }
    window.addEventListener("store-selected", update);
    const frame = requestAnimationFrame(() => {
      try {
        const slug = localStorage.getItem("sweetleaves-store");
        setPreviewStore(locations.find((location) => location.slug === slug) ?? null);
      } catch {
        setPreviewStore(null);
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("store-selected", update);
    };
  }, []);

  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview") {
    if (previewStore === undefined) return null;
    if (previewStore?.status === "coming-soon") {
      return (
        <p className="p-6 font-poppins-semibold text-dark-green">
          {previewStore.name} is coming soon. Choose an open store in the navigation to shop.
        </p>
      );
    }
  }

  return <DutchieMenu {...props} />;
}

function DutchieMenu({ dutchieParams, scriptSrc, scriptParams }: Props) {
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
      const paySignup = isPaySignupRoute(e.data);
      if (paySignup !== null) setPinned(paySignup);
    };

    const observer = new MutationObserver(holdIframeHeight);
    observer.observe(root, { subtree: true, attributes: true, attributeFilter: ["style"] });
    window.addEventListener("message", onMessage);
    setPinned(PAY_SIGNUP_PATH.test(window.location.search));

    return () => {
      observer.disconnect();
      window.removeEventListener("message", onMessage);
    };
  }, []);

  // Dutchie's script sets the iframe's allow="camera…" after its src, but browsers
  // fix an iframe's permissions when its page starts loading, so the camera stays
  // blocked and the ID photo "Use Camera" fails. Restarting the load as soon as the
  // iframe appears applies the permission; the first load is cancelled, not repeated.
  // The appended "&" (or "?") only makes the URL differ, which forces the restart.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new MutationObserver(() => {
      const frame = root.querySelector("iframe");
      if (!frame?.allow || frame.dataset.permissionsReloaded) return;
      frame.dataset.permissionsReloaded = "true";
      frame.src += frame.src.includes("?") ? "&" : "?";
    });
    observer.observe(root, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return <div ref={rootRef} />;
}
