import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  locationCopy,
  locationHref,
  locations,
  MEDICAL_MENU_HREF,
  REC_MENU_HREF,
  storeMenuHref,
} from "@/lib/locations";
import { getFaqsBySection, LOCATIONS_FAQ_SECTION } from "@/lib/faq";
import FaqSection from "@/app/components/FaqSection";
import GardenClubPromo from "@/app/components/GardenClubPromo";
import HowToShop from "@/app/components/HowToShop";
import ShopButtons from "@/app/components/ShopButtons";
import AboutLocation from "../components/AboutLocation";
import ComingSoonBanner from "../components/ComingSoonBanner";
import FindUs from "../components/FindUs";
import LocationStructuredData from "../components/LocationStructuredData";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return locations.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const location = locations.find((l) => l.slug === slug);
  if (!location) return {};
  return {
    title: { absolute: location.metaTitle },
    description: locationCopy(location).metaDescription,
    alternates: { canonical: locationHref(location.slug) },
  };
}

export default async function LocationPage({ params }: Props) {
  const { slug } = await params;
  const location = locations.find((l) => l.slug === slug);
  if (!location) notFound();

  const faqs = await getFaqsBySection(LOCATIONS_FAQ_SECTION);
  const copy = locationCopy(location);
  const isOpen = location.status === "open";
  const medicalHref = storeMenuHref(MEDICAL_MENU_HREF, location.dutchieStores.med);
  const recreationalHref = storeMenuHref(REC_MENU_HREF, location.dutchieStores.rec);

  return (
    <div className="relative min-h-screen">
      {isOpen && <LocationStructuredData location={location} />}
      <div className="relative z-10 max-w-[1365px] mx-auto px-4 md:px-6 py-5 md:py-8 flex flex-col gap-5 lg:gap-[30px]">
        <section className="flex flex-col gap-6 items-center justify-center px-10 py-8 md:py-10">
          <div className="flex flex-col gap-1 items-center">
            <h1 className="font-poppins-regular text-[23px] md:text-[25px] text-dark-green text-center leading-[0.9]">
              {location.eyebrow}
            </h1>
            <h2 className="font-poppins-bold text-[35px] md:text-[55px] text-dark-green text-center leading-tight">
              Sweetleaves {location.name}
            </h2>
          </div>
          {isOpen && (
            <ShopButtons medicalHref={medicalHref} recreationalHref={recreationalHref} />
          )}
        </section>
        {!isOpen && <ComingSoonBanner name={location.name} />}
        <FindUs location={location} />
        <AboutLocation about={copy.about} highlights={copy.highlights} />
        {isOpen && (
          <HowToShop medicalHref={medicalHref} recreationalHref={recreationalHref} />
        )}
        <GardenClubPromo description={location.gardenClubDescription} />
        {faqs.length > 0 && <FaqSection faqs={faqs} />}
      </div>
    </div>
  );
}
