import { useEffect, useRef, useState } from "react";

/**
 * Real Party Planet storefront — Brandon, FL.
 * Coordinates pulled from Google Places (Place ID: ChIJMzmWV7vNwogRoC37byGXXLs).
 */
export const STORE_LOCATION = {
  name: "Party Planet",
  addressLine1: "939 Oakfield Dr",
  addressLine2: "Brandon, FL 33511",
  lat: 27.9469,
  lng: -82.3035,
  placeId: "ChIJMzmWV7vNwogRoC37byGXXLs",
};

export const STORE_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${STORE_LOCATION.addressLine1}, ${STORE_LOCATION.addressLine2}`
)}&destination_place_id=${STORE_LOCATION.placeId}`;

const MAPS_KEY = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY as string | undefined;
const MAPS_CHANNEL = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID as string | undefined;

let loaderPromise: Promise<typeof google> | null = null;

function loadGoogleMaps(): Promise<typeof google> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if ((window as any).google?.maps) return Promise.resolve((window as any).google);
  if (loaderPromise) return loaderPromise;
  if (!MAPS_KEY) return Promise.reject(new Error("Missing Maps key"));

  loaderPromise = new Promise((resolve, reject) => {
    const cbName = `__ppInitGoogleMaps_${Math.random().toString(36).slice(2)}`;
    (window as any)[cbName] = () => {
      resolve((window as any).google);
      delete (window as any)[cbName];
    };
    const s = document.createElement("script");
    const params = new URLSearchParams({
      key: MAPS_KEY,
      loading: "async",
      callback: cbName,
      v: "weekly",
    });
    if (MAPS_CHANNEL) params.set("channel", MAPS_CHANNEL);
    s.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    s.async = true;
    s.defer = true;
    s.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
  return loaderPromise;
}

type Props = {
  className?: string;
  zoom?: number;
};

export const StoreMap = ({ className, zoom = 15 }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps()
      .then((g) => {
        if (cancelled || !ref.current) return;
        const map = new g.maps.Map(ref.current, {
          center: { lat: STORE_LOCATION.lat, lng: STORE_LOCATION.lng },
          zoom,
          disableDefaultUI: false,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          zoomControl: true,
          clickableIcons: false,
        });
        const marker = new g.maps.Marker({
          position: { lat: STORE_LOCATION.lat, lng: STORE_LOCATION.lng },
          map,
          title: STORE_LOCATION.name,
        });
        const info = new g.maps.InfoWindow({
          content: `<div style="font-family:system-ui;padding:2px 4px;min-width:180px">
            <div style="font-weight:600;font-size:14px;margin-bottom:2px">${STORE_LOCATION.name}</div>
            <div style="font-size:12px;color:#555">${STORE_LOCATION.addressLine1}<br/>${STORE_LOCATION.addressLine2}</div>
            <a href="${STORE_DIRECTIONS_URL}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:600;color:#1698CC">Get directions →</a>
          </div>`,
        });
        marker.addListener("click", () => info.open({ map, anchor: marker }));
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [zoom]);

  if (error) {
    // Fallback to a static embed if the JS API fails to load.
    const q = encodeURIComponent(`${STORE_LOCATION.addressLine1}, ${STORE_LOCATION.addressLine2}`);
    return (
      <iframe
        title={`${STORE_LOCATION.name} location map`}
        src={`https://www.google.com/maps?q=${q}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={className}
        allowFullScreen
      />
    );
  }

  return <div ref={ref} className={className} aria-label={`Map showing ${STORE_LOCATION.name}`} />;
};

export default StoreMap;