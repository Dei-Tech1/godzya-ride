import { useState } from "react";
import { useMapEvents, CircleMarker } from "react-leaflet";
import { MapPin, Check, X } from "lucide-react";
import type { Coordinates } from "../services/location";

type Props = {
  onConfirm?: (location: Coordinates) => void;
  disabled?: boolean;
};

export default function PickupPin({
  onConfirm,
  disabled = false
}: Props) {
  const [active, setActive] = useState(false);
  const [point, setPoint] =
    useState<Coordinates | null>(null);

  useMapEvents({
    click(event) {
      if (!active || disabled) return;

      setPoint({
        lat: event.latlng.lat,
        lng: event.latlng.lng
      });
    }
  });

  function cancel() {
    setActive(false);
    setPoint(null);
  }

  function confirm() {
    if (!point || disabled) return;

    onConfirm?.(point);
    cancel();
  }

  return (
    <>
      {active && point && (
        <CircleMarker
          center={[point.lat, point.lng]}
          radius={11}
          pathOptions={{
            color: "#ffffff",
            weight: 3,
            fillColor: "#0891b2",
            fillOpacity: 1
          }}
        />
      )}

      <div className="pickup-pin-control">
        {!active ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setActive(true)}
          >
            <MapPin size={18} />
            Set pickup point
          </button>
        ) : (
          <div className="pickup-pin-panel">
            <strong>
              Tap your exact pickup location
            </strong>

            <small>
              Select the entrance or security gate.
            </small>

            <div className="pickup-pin-actions">
              <button
                type="button"
                onClick={cancel}
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="button"
                disabled={!point || disabled}
                onClick={confirm}
              >
                <Check size={16} />
                Confirm
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
