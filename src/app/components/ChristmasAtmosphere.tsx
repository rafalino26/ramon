"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { isChristmasSeason } from "@/lib/seasonal";

export default function ChristmasAtmosphere() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [snow, setSnow] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setActive(isChristmasSeason());
      let saved: string | null = null;
      try { saved = localStorage.getItem("ramon-christmas-snow"); } catch { /* Storage is optional. */ }
      setSnow(!preference.matches && saved !== "off");
    };
    update();
    const timer = setInterval(update, 60_000);
    preference.addEventListener("change", update);
    return () => { clearInterval(timer); preference.removeEventListener("change", update); };
  }, []);
  if (!active) return null;
  // Keep moving decoration away from the camera and editing workspaces.
  const inStudio = pathname.startsWith("/photobooth") || pathname.startsWith("/together");
  return <>
    <aside className="christmas-ribbon" aria-label="Christmas season">
      <Image src="/stickers/christmas/tree.svg" alt="" width={28} height={28} unoptimized aria-hidden="true" />
      <span>A little Christmas magic<span className="christmas-ribbon-detail">, a lot of lovely memories.</span></span>
      <button type="button" aria-pressed={snow} onClick={() => {
        const next = !snow;
        setSnow(next);
        try { localStorage.setItem("ramon-christmas-snow", next ? "on" : "off"); } catch { /* Storage is optional. */ }
      }}>Snow {snow ? "on" : "off"}<span className="sr-only"> — toggle snowfall</span></button>
    </aside>
    {snow && !inStudio && <div className="christmas-snow" aria-hidden="true">
      {Array.from({ length: 18 }, (_, index) => <span key={index} style={{
        "--left": `${(index * 37 + 7) % 100}%`, "--delay": `${-index * 1.7}s`,
        "--duration": `${12 + index % 7}s`, "--size": `${3 + index % 4}px`,
      } as CSSProperties} />)}
    </div>}
  </>;
}
