import Link from "next/link";
import { MEDICAL_MENU_HREF, REC_MENU_HREF, storeMenuHref, type Location } from "@/lib/locations";

interface Props {
  store?: Location;
  onClick?: () => void;
}

export default function NavShopLinks({ store, onClick }: Props) {
  return (["med", "rec"] as const).map((type) => {
    const label = type === "med" ? "Shop Med" : "Shop Rec";
    const href = type === "med" ? MEDICAL_MENU_HREF : REC_MENU_HREF;
    const slug = store?.dutchieStores[type];
    const style = "flex-1 text-center bg-light-gold text-dark-green font-poppins-semibold uppercase text-base py-3.5 rounded-full [@media(min-width:1240px)]:px-5 whitespace-nowrap";
    if (store && (store.status !== "open" || !slug)) {
      return <button key={type} disabled className={`${style} opacity-50`}>{label}</button>;
    }
    return (
      <Link key={type} href={storeMenuHref(href, slug ?? null)} onClick={onClick} className={`${style} hover:opacity-90 transition-opacity`}>
        {label}
      </Link>
    );
  });
}
