export type Coordinates = {
  lat: number;
  lng: number;
};

export type Place = Coordinates & {
  address: string;
};

export type RouteResult = {
  distanceKm: number;
  durationMinutes: number;
  geometry: [number, number][];
};

const GEOCODER =
  "https://nominatim.openstreetmap.org";

const ROUTER =
  "https://router.project-osrm.org";

let lastRequest = 0;
let queue: Promise<void> = Promise.resolve();

const cache = new Map<string, unknown>();

function geocode<T>(url: string): Promise<T> {
  const task = queue.then(async () => {
    if (cache.has(url)) {
      return cache.get(url) as T;
    }

    const wait = Math.max(
      0, 1100 - (Date.now() - lastRequest)
    );

    await new Promise(resolve =>
      setTimeout(resolve, wait)
    );

    lastRequest = Date.now();

    const response = await fetch(url, {
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(
        "Location service unavailable."
      );
    }

    const data = await response.json();
    cache.set(url, data);

    return data as T;
  });

  queue = task.then(
    () => undefined,
    () => undefined
  );

  return task;
}

export async function getPickupAddress(
  lat: number,
  lng: number
): Promise<Place> {
  const params = new URLSearchParams({
    format: "jsonv2",
    lat: String(lat),
    lon: String(lng),
    zoom: "18",
    addressdetails: "1"
  });

  const data = await geocode<{
    display_name?: string;
  }>(
    `${GEOCODER}/reverse?${params}`
  );

  return {
    lat,
    lng,
    address:
      data.display_name ||
      "Current GPS location"
  };
}

export async function searchDestination(
  query: string
): Promise<Place[]> {
  if (query.trim().length < 3) {
    return [];
  }

  const params = new URLSearchParams({
    format: "jsonv2",
    q: query.trim(),
    countrycodes: "za",
    limit: "5",
    viewbox: "18.25,-33.65,19.00,-34.40",
    bounded: "1"
  });

  const results = await geocode<{
    lat: string;
    lon: string;
    display_name: string;
  }[]>(
    `${GEOCODER}/search?${params}`
  );

  return results.map(place => ({
    lat: Number(place.lat),
    lng: Number(place.lon),
    address: place.display_name
  }));
}

export async function calculateRoute(
  pickup: Coordinates,
  destination: Coordinates
): Promise<RouteResult> {
  const points =
    `${pickup.lng},${pickup.lat};` +
    `${destination.lng},${destination.lat}`;

  const response = await fetch(
    `${ROUTER}/route/v1/driving/${points}` +
    "?overview=full&geometries=geojson"
  );

  if (!response.ok) {
    throw new Error(
      "Unable to calculate your route."
    );
  }

  const data = await response.json();

  if (
    data.code !== "Ok" ||
    !data.routes?.length
  ) {
    throw new Error("No driving route found.");
  }

  const route = data.routes[0];

  return {
    distanceKm: route.distance / 1000,
    durationMinutes: Math.ceil(
      route.duration / 60
    ),
    geometry: route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) =>
        [lat, lng] as [number, number]
    )
  };
}

export function calculateFare(
  distanceKm: number,
  ratePerKm: number,
  baseFare = 20
): number {
  return Math.round(
    (baseFare + distanceKm * ratePerKm) * 100
  ) / 100;
}
