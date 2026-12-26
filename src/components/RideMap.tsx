import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
  useMap
} from "react-leaflet";
import { LocateFixed } from "lucide-react";
import type { Coordinates } from "../services/location";
import "leaflet/dist/leaflet.css";
import PickupPin from "./PickupPin";
type Position = [number, number];

type RideMapProps = {
  pickup?: Coordinates | null;
  destination?: Coordinates | null;
  route?: Position[];
  onLocationFound?: (location: Coordinates) => void;disabled?: boolean;
};

const CAPE_TOWN: Position = [-33.9249, 18.4241];

function RouteView({ route }: { route: Position[] }) {
  const map = useMap();

  useEffect(() => {
    if (route.length > 1) {
      map.fitBounds(route, {
        padding: [40, 40],
        maxZoom: 16
      });
    }
  }, [map, route]);

  return null;
}

function LocationControl({
  onLocationFound
}: Pick<RideMapProps, "onLocationFound">) {
  const map = useMap();
  const [position, setPosition] =
    useState<Position | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function locateUser() {
    if (!navigator.geolocation) {
      setMessage("GPS is unavailable.");
      return;
    }

    setLoading(true);
    setMessage("");

    navigator.geolocation.getCurrentPosition(
      result => {
        const location = {
          lat: result.coords.latitude,
          lng: result.coords.longitude
        };

        const point: Position = [
          location.lat,
          location.lng
        ];

        setPosition(point);
        map.flyTo(point, 16);
        onLocationFound?.(location);
        setLoading(false);
      },
      () => {
        setMessage(
          "Please enable location permissions."
        );
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  }

  return (
    <>
      {position && (
        <CircleMarker
          center={position}
          radius={8}
          pathOptions={{
            color: "#ffffff",
            weight: 3,
            fillColor: "#0891b2",
            fillOpacity: 1
          }}
        >
          <Popup>Your current location</Popup>
        </CircleMarker>
      )}

      <div className="map-location-control">
        <button
          type="button"
          className="location-button"
          aria-label="Find my location"
          onClick={locateUser}
          disabled={loading}
        >
          <LocateFixed size={24} />
        </button>

        {loading && <small>Locating...</small>}
        {message && <small role="status">{message}</small>}
      </div>
    </>
  );
}

export default function RideMap({
  pickup,
  destination,
  route = [],
  onLocationFound,
disabled = false
}: RideMapProps) {
  return (
    <div className="ride-map">
      <MapContainer
        center={CAPE_TOWN}
        zoom={13}
        zoomControl={false}
        scrollWheelZoom={true}
        style={{
          width: "100%",
          height: "100%"
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {pickup && (
          <CircleMarker
            center={[pickup.lat, pickup.lng]}
            radius={7}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#0891b2",
              fillOpacity: 1
            }}
          >
            <Popup>Pickup location</Popup>
          </CircleMarker>
        )}

        {destination && (
          <CircleMarker
            center={[
              destination.lat,
              destination.lng
            ]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#102337",
              fillOpacity: 1
            }}
          >
            <Popup>Destination</Popup>
          </CircleMarker>
        )}

        {route.length > 1 && (
          <>
            <Polyline
              positions={route}
              pathOptions={{
                color: "#102337",
                weight: 8,
                opacity: 0.9
              }}
            />

            <Polyline
              positions={route}
              pathOptions={{
                color: "#0891b2",
                weight: 5,
                opacity: 1
              }}
            />

            <RouteView route={route} />
          </>
        )}

        <LocationControl
          onLocationFound={onLocationFound}
        />
        <PickupPin
  onConfirm={onLocationFound}
  disabled={disabled}
/>
      </MapContainer>
    </div>
  );
}
