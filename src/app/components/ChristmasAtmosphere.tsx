"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { isChristmasSeason } from "@/lib/seasonal";

export default function ChristmasAtmosphere() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [snow, setSnow] = useState(false);
  const [motion, setMotion] = useState(true);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setActive(isChristmasSeason());
      let saved: string | null = null;
      try { saved = localStorage.getItem("ramon-christmas-snow"); } catch { /* Storage is optional. */ }
      setSnow(!preference.matches && saved !== "off");
      let paused = false;
      try { paused = localStorage.getItem("ramon-christmas-motion") === "off"; } catch { /* Optional. */ }
      setMotion(!preference.matches && !paused);
    };
    update();
    const timer = setInterval(update, 60_000);
    preference.addEventListener("change", update);
    return () => { clearInterval(timer); preference.removeEventListener("change", update); };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("christmas-season", active);
    document.body.classList.toggle("christmas-still", !motion);
    return () => { document.body.classList.remove("christmas-season", "christmas-still"); };
  }, [active, motion]);
  if (!active) return null;
  // Keep moving decoration away from the camera and editing workspaces.
  const inStudio = pathname.startsWith("/photobooth") || pathname.startsWith("/together");
  return <>
    <aside className="christmas-ribbon" aria-label="Christmas season">
      <div className="christmas-lights" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} style={{ "--bulb": ["#eabf68", "#c09be6", "#92c9ad", "#e9a4b8"][i % 4], "--twinkle-delay": `${i % 5 * -0.7}s` } as CSSProperties} />)}</div>
      <Image src="/stickers/christmas/tree.svg" alt="" width={28} height={28} unoptimized aria-hidden="true" />
      <span>A little Christmas magic<span className="christmas-ribbon-detail">, a lot of lovely memories.</span></span>
      <button type="button" aria-pressed={snow} onClick={() => {
        const next = !snow;
        setSnow(next);
        try { localStorage.setItem("ramon-christmas-snow", next ? "on" : "off"); } catch { /* Storage is optional. */ }
      }}>Snow {snow ? "on" : "off"}<span className="sr-only"> — toggle snowfall</span></button>
      <button type="button" aria-pressed={motion} onClick={() => {
        setMotion(!motion);
        try { localStorage.setItem("ramon-christmas-motion", motion ? "off" : "on"); } catch { /* Optional. */ }
      }}>Animation {motion ? "on" : "off"}</button>
    </aside>
    {!inStudio && <div className="christmas-scene" aria-hidden="true">
      <div className="christmas-hanging"><Image src="/stickers/christmas/bauble.svg" width={38} height={65} alt="" unoptimized /><Image src="/stickers/christmas/snowflake.svg" width={30} height={80} alt="" unoptimized /></div>
      <div className="christmas-scene-copy"><span>THE MERRIEST LITTLE SEASON</span><p>Meet me under the twinkly lights.</p></div>
      <Image className="christmas-scene-tree" src="/stickers/christmas/classic-tree.svg" width={90} height={100} alt="" unoptimized />
      <Image className="christmas-scene-gift" src="/stickers/christmas/red-gift.svg" width={52} height={52} alt="" unoptimized />
    </div>}
    {!inStudio && <div className="christmas-flight" aria-hidden="true"><Image src="/stickers/christmas/santa-sleigh.svg" width={220} height={100} alt="" unoptimized /></div>}
    {snow && !inStudio && <div className="christmas-snow" aria-hidden="true">
      {Array.from({ length: 60 }, (_, index) => <span key={index} style={{
        "--left": `${(index * 37 + 7) % 100}%`, "--delay": `${-index * 1.7}s`,
        "--duration": `${9 + index % 12}s`, "--size": `${3 + index % 6}px`,
      } as CSSProperties} />)}
    </div>}
  </>;
}
