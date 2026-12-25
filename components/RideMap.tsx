import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from "react-leaflet";
import { LocateFixed } from "lucide-react";
import "leaflet/dist/leaflet.css";

type Position = [number, number];

const CAPE_TOWN: Position = [-33.9249, 18.4241];

function LocationControl() {
  const map = useMap();
  const [position, setPosition] =
    useState<Position | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function locateUser() {
    if (!navigator.geolocation) {
      setMessage("GPS is unavailable on this device.");
      return;
    }

    setLoading(true);
    setMessage("");

    navigator.geolocation.getCurrentPosition(
      result => {
        const location: Position = [
          result.coords.latitude,
          result.coords.longitude
        ];

        setPosition(location);
        map.flyTo(location, 16);
        setLoading(false);
      },
      () => {
        setMessage(
          "Unable to locate you. Check location permissions."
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
          radius={9}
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
          onClick={locateUser}
          disabled={loading}
          aria-label="Find my current location"
          className="location-button"
        >
          <LocateFixed size={24} />
        </button>

        {loading && <small>Locating...</small>}
        {message && <small role="status">{message}</small>}
      </div>
    </>
  );
}

export default function RideMap() {
  return (
    <div className="ride-map">
      <MapContainer
        center={CAPE_TOWN}
        zoom={13}
        zoomControl={true}
        scrollWheelZoom={true}
        style={{
          width: "100%",
          height: "100%",
          minHeight: "380px"
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <LocationControl />
      </MapContainer>
    </div>
  );
}
