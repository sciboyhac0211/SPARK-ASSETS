import { useEffect, useState } from "react";

export type DeviceKind = "phone" | "tablet" | "laptop";

export interface DeviceLayout {
  device: DeviceKind;
  orientation: "portrait" | "landscape";
  width: number;
  height: number;
  aspectRatio: number; // width / height of the visible screen area
  wide: boolean;  // enough sideways room to put the video next to the text
  short: boolean; // very little height (e.g. a phone held sideways)
}

// Device check: works out what kind of screen the app is on from its size,
// aspect ratio and whether it is a touch screen, and re-checks whenever the
// window is resized or the device is rotated.
function readLayout(): DeviceLayout {
  if (typeof window === "undefined") {
    return { device: "laptop", orientation: "landscape", width: 1280, height: 800, aspectRatio: 1.6, wide: true, short: false };
  }
  const width = window.innerWidth;
  const height = Math.max(1, window.innerHeight);
  const shortSide = Math.min(width, height);
  const touch = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  const aspectRatio = width / height;

  const device: DeviceKind = shortSide < 600 ? "phone" : touch || width < 1024 ? "tablet" : "laptop";

  return {
    device,
    orientation: aspectRatio >= 1 ? "landscape" : "portrait",
    width,
    height,
    aspectRatio,
    wide: aspectRatio >= 1.2 && width >= 700,
    short: height < 500,
  };
}

export function useDeviceLayout(): DeviceLayout {
  const [layout, setLayout] = useState<DeviceLayout>(readLayout);

  useEffect(() => {
    const update = () => {
      const next = readLayout();
      setLayout((prev) =>
        prev.device === next.device &&
        prev.orientation === next.orientation &&
        prev.wide === next.wide &&
        prev.short === next.short &&
        prev.width === next.width &&
        prev.height === next.height
          ? prev
          : next
      );
    };
    // Some phones report the new size a moment after rotating, so re-check shortly after too.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const updateSoon = () => {
      update();
      clearTimeout(timer);
      timer = setTimeout(update, 250);
    };
    const orientationQuery = typeof window.matchMedia === "function" ? window.matchMedia("(orientation: portrait)") : null;

    window.addEventListener("resize", updateSoon);
    window.addEventListener("orientationchange", updateSoon);
    orientationQuery?.addEventListener?.("change", updateSoon);
    // Backup watcher: fires whenever the page's size really changes, even if
    // a browser skips the resize event (split-screen, foldables, in-app browsers).
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(document.documentElement);
    document.addEventListener("visibilitychange", update); // re-check when the app comes back on screen
    update();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", update);
      clearTimeout(timer);
      window.removeEventListener("resize", updateSoon);
      window.removeEventListener("orientationchange", updateSoon);
      orientationQuery?.removeEventListener?.("change", updateSoon);
    };
  }, []);

  // Expose it to CSS too: <html data-device="phone" data-orientation="portrait">
  useEffect(() => {
    document.documentElement.dataset.device = layout.device;
    document.documentElement.dataset.orientation = layout.orientation;
  }, [layout.device, layout.orientation]);

  return layout;
}
