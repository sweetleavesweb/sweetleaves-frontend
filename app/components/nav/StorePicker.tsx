import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { locations, locationHref } from "@/lib/locations";
import type { NavProps } from "../Nav";

interface Props extends NavProps {
  onOpen?: () => void;
}

export default function StorePicker({ store, onSelect, onOpen }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function hide() {
      setOpen(false);
    }
    const desktop = matchMedia("(min-width: 1240px)");
    desktop.addEventListener("change", hide);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      desktop.removeEventListener("change", hide);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="store-picker font-poppins text-parchment"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
    >
      <button
        ref={trigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className="w-full flex justify-center items-center gap-2 bg-dark-sage text-light-gold rounded-full px-4 h-11 font-semibold text-sm cursor-pointer"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        {store?.name ?? "Choose store"}
        {store?.status === "coming-soon" && <span className="text-xs">Coming soon</span>}
        <svg width="12" height="8" viewBox="0 0 12 8" className={open ? "rotate-180" : ""} aria-hidden="true">
          <path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <div
        id={panelId}
        inert={!open}
        className={`store-panel ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="store-options">
            <div className="flex items-center justify-between pl-2 font-bold">
              Choose your store
              <button onClick={close} aria-label="Close store picker" className="size-11 text-xl cursor-pointer">×</button>
            </div>
            {locations.map((location) => {
              const selected = store?.slug === location.slug;
              const comingSoon = location.status === "coming-soon";
              return (
                <div key={location.slug} className={`flex items-center px-2 rounded-xl ${selected ? "bg-dark-sage" : ""}`}>
                  <button
                    className="flex items-center gap-2 flex-1 text-left py-3 enabled:cursor-pointer enabled:hover:text-light-gold"
                    aria-pressed={selected}
                    disabled={comingSoon && process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview"}
                    onClick={() => {
                      onSelect(location);
                      close();
                    }}
                  >
                    <span aria-hidden="true" className={`size-5 rounded-full grid place-items-center text-sm ${selected ? "bg-light-gold text-dark-green" : "border border-ivory"}`}>
                      {selected && "✓"}
                    </span>
                    <span className="font-bold text-[15px]">
                      {location.name}
                      <span className="block font-normal text-xs text-ivory">{location.address.split(",")[0]}</span>
                      {comingSoon && <span className="block text-xs text-light-gold">Coming soon</span>}
                    </span>
                  </button>
                  <Link href={locationHref(location.slug)} aria-label={`More info about ${location.name}`} onClick={() => setOpen(false)} className="text-xs underline underline-offset-2 py-4">
                    More info
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
