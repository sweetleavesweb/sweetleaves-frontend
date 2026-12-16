import { locationHref, type Location } from "@/lib/locations";

interface Props {
  location: Location;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sweetleaves.co";

// "905 N Washington Ave, Minneapolis, MN 55401"
function postalAddress(address: string) {
  const [streetAddress, addressLocality, regionAndZip] = address.split(", ");
  const [addressRegion, postalCode] = regionAndZip.split(" ");
  return {
    "@type": "PostalAddress",
    streetAddress,
    addressLocality,
    addressRegion,
    postalCode,
    addressCountry: "US",
  };
}

// "10am" → "10:00", "9:30pm" → "21:30"
function to24Hour(time: string) {
  const [, hour, minutes = "00", period] = time.match(/(\d{1,2})(?::(\d{2}))?(am|pm)/)!;
  const hour24 = (Number(hour) % 12) + (period === "pm" ? 12 : 0);
  return `${String(hour24).padStart(2, "0")}:${minutes}`;
}

// "Monday: 10am–9pm"
function openingHours(line: string) {
  const [dayOfWeek, range] = line.split(": ");
  const [opens, closes] = range.split("–").map(to24Hour);
  return { "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes };
}

// Tells search engines the store's name, address, phone and hours (schema.org Store).
export default function LocationStructuredData({ location }: Props) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: `Sweetleaves ${location.name}`,
    url: `${SITE_URL}${locationHref(location.slug)}`,
    telephone: location.phone,
    address: postalAddress(location.address),
    hasMap: location.googleMapsUrl,
    openingHoursSpecification: location.hours.map(openingHours),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
