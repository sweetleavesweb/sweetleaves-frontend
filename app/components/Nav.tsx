"use client";

import { useEffect, useState } from "react";
import { locations, type Location } from "@/lib/locations";
import DesktopNav from "./nav/DesktopNav";
import MobileNav from "./nav/MobileNav";

export interface NavProps {
  store?: Location;
  onSelect: (store: Location) => void;
}

export default function Nav() {
  const [store, setStore] = useState<Location>();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const slug = localStorage.getItem("sweetleaves-store");
        const saved = locations.find((location) => location.slug === slug);
        if (saved && (saved.status === "open" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview")) {
          setStore(saved);
        }
      } catch {
        // Storage is optional in private browsing.
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function selectStore(location: Location) {
    setStore(location);
    try {
      localStorage.setItem("sweetleaves-store", location.slug);
    } catch {
      // Keep the selection for this visit.
    }
    if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview") {
      window.dispatchEvent(new CustomEvent("store-selected", { detail: location }));
    }
  }

  return (
    <>
      <DesktopNav store={store} onSelect={selectStore} />
      <MobileNav store={store} onSelect={selectStore} />
    </>
  );
}
