import { useEffect, useRef, useState } from "react";
import type { Lab } from "@/lib/experience";

interface Props {
  lab: Lab;
  activeId: string | null;
  visited: string[];
  onHotspot: (id: string) => void;
}

const R = 5;
function place(yaw: number, pitch: number) {
  const t = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return `${(R * Math.cos(p) * Math.sin(t)).toFixed(3)} ${(R * Math.sin(p)).toFixed(3)} ${(-R * Math.cos(p) * Math.cos(t)).toFixed(3)}`;
}

/** A-Frame 360°-viewer. A-Frame wordt pas in de browser geladen (niet tijdens SSR). */
export function Viewer360({ lab, activeId, visited, onHotspot }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const cb = useRef(onHotspot);
  cb.current = onHotspot;

  useEffect(() => {
    let cancelled = false;
    import("aframe").then(() => {
      if (cancelled || !host.current) return;
      host.current.innerHTML = `
        <a-scene embedded vr-mode-ui="enabled: true" loading-screen="enabled: false" renderer="colorManagement: true" device-orientation-permission-ui="enabled: false">
          <a-sky id="ix-sky" rotation="0 -90 0"></a-sky>
          <a-entity id="ix-hotspots"></a-entity>
          <a-entity camera look-controls="reverseMouseDrag: true; touchEnabled: true" position="0 0 0"></a-entity>
          <a-entity cursor="rayOrigin: mouse; fuse: false" raycaster="objects: .ix-hot"></a-entity>
        </a-scene>`;
      const scene = host.current.querySelector("a-scene")!;
      scene.addEventListener("click", (e) => {
        const el = (e.target as HTMLElement).closest?.("[data-hid]");
        if (el) cb.current(el.getAttribute("data-hid")!);
      });
      setReady(true);
    });
    return () => {
      cancelled = true;
      if (host.current) host.current.innerHTML = "";
    };
  }, []);

  useEffect(() => {
    if (!ready || !host.current) return;
    host.current.querySelector("#ix-sky")?.setAttribute("src", lab.pano);
    const group = host.current.querySelector("#ix-hotspots")!;
    group.innerHTML = lab.hotspots
      .map((h, i) => {
        const on = h.id === activeId;
        const seen = visited.includes(`${lab.id}:${h.id}`);
        const fill = on ? "#F4E82B" : seen ? "#40B9E8" : lab.hex === "#F4E82B" ? "#60318F" : lab.hex;
        const txt = on || fill === "#40B9E8" ? "#2b1340" : "#FFFFFF";
        return `<a-entity data-hid="${h.id}" position="${place(h.yaw, h.pitch)}" rotation="${-h.pitch} ${-h.yaw} 0">
          <a-ring class="ix-hot" data-hid="${h.id}" radius-inner="0.34" radius-outer="0.42" color="#FFFFFF" material="shader: flat; opacity: 0.9"
            animation="property: scale; from: 1 1 1; to: 1.25 1.25 1.25; dir: alternate; loop: true; dur: 900; easing: easeInOutSine"></a-ring>
          <a-circle class="ix-hot" data-hid="${h.id}" radius="0.3" color="${fill}" material="shader: flat"
            animation__hover="property: scale; to: 1.15 1.15 1.15; startEvents: mouseenter; dur: 150"
            animation__leave="property: scale; to: 1 1 1; startEvents: mouseleave; dur: 150"></a-circle>
          <a-text value="${i + 1}" align="center" color="${txt}" width="5" position="0 0 0.01"></a-text>
          <a-text value="${h.title}" align="center" color="#FFFFFF" width="3.2" position="0 -0.62 0"
            geometry="primitive: plane; width: 2.3; height: 0.32" material="color: #2b1340; opacity: 0.75; shader: flat"></a-text>
        </a-entity>`;
      })
      .join("");
  }, [ready, lab, activeId, visited]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-ix-purple-deep" data-scene-ready={ready ? "" : undefined}>
      <div ref={host} className="absolute inset-0 [&_a-scene]:h-full [&_a-scene]:w-full" />
      {!ready && (
        <div className="absolute inset-0 grid place-items-center font-display text-2xl text-primary-foreground">
          360° omgeving laden…
        </div>
      )}
    </div>
  );
}
