"use client";

import Script from "next/script";
import { useAgeGateStatus } from "./AgeGate";

const PROJECT_ID = "zb281ln524";

export default function Clarity() {
  const status = useAgeGateStatus();

  if (status !== "verified") {
    return null;
  }

  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${PROJECT_ID}");`}
    </Script>
  );
}
