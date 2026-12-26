import { useState } from "react";
import { Search, MapPin, Building2 } from "lucide-react";
import { searchDestination } from "../services/location";
import type { Place } from "../services/location";

export type PickupNotes = {
  complex: string;
  block: string;
  unit: string;
  instructions: string;
};

type Props = {
  onSelect: (place: Place) => void;
  onDetailsChange: (details: PickupNotes) => void;
  disabled?: boolean;
};

export default function PickupDetails({
  onSelect,
  onDetailsChange,
  disabled = false
}: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [expanded, setExpanded] = useState(false);

  const [details, setDetails] = useState<PickupNotes>({
    complex: "",
    block: "",
    unit: "",
    instructions: ""
  });

  function update(
    field: keyof PickupNotes,
    value: string
  ) {
    const next = { ...details, [field]: value };
    setDetails(next);
    onDetailsChange(next);
  }

  async function search() {
    if (disabled || loading) return;

    if (query.trim().length < 3) {
      setMessage("Enter at least three characters.");
      return;
    }

    setLoading(true);
    setMessage("");
    setResults([]);

    try {
      const places = await searchDestination(query);
      setResults(places);

      if (!places.length) {
        setMessage(
          "Location not found. Use GPS or try a nearby street."
        );
      }
    } catch {
      setMessage("Search unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="pickup-details">
      <form
        className="destination-search"
        onSubmit={e => {
          e.preventDefault();
          void search();
        }}
      >
        <MapPin size={22} />

        <input
          aria-label="Search pickup address"
          placeholder="Street, complex or building"
          value={query}
          disabled={disabled || loading}
          onChange={e => {
            setQuery(e.target.value);
            setResults([]);
            setMessage("");
          }}
        />

        <button
          type="submit"
          aria-label="Search pickup"
          disabled={disabled || loading}
        >
          <Search size={20} />
        </button>
      </form>

      {loading && <p>Searching locations...</p>}

      {message && <p role="status">{message}</p>}

      {results.map(place => (
        <button
          type="button"
          className="vehicle-card"
          key={`${place.lat}-${place.lng}`}
          disabled={disabled || loading}
          onClick={() => {
            setQuery(place.address);
            setResults([]);
            onSelect(place);
          }}
        >
          <MapPin size={20} />
          <span>{place.address}</span>
        </button>
      ))}

      <button
        type="button"
        className="pickup-toggle"
        disabled={disabled}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <Building2 size={20} />
        {expanded
          ? "Hide additional details"
          : "Add complex or flat details"}
      </button>

      {expanded && (
        <div className="pickup-fields">
          <label>
            Complex or building name
            <input
              placeholder="Complex name"
              value={details.complex}
              disabled={disabled}
              maxLength={100}
              onChange={e =>
                update("complex", e.target.value)
              }
            />
          </label>

          <div className="pickup-field-row">
            <label>
              Block
              <input
                placeholder="Block B"
                value={details.block}
                disabled={disabled}
                maxLength={30}
                onChange={e =>
                  update("block", e.target.value)
                }
              />
            </label>

            <label>
              Flat / Unit (optional)
              <input
                placeholder="Unit 204"
                value={details.unit}
                disabled={disabled}
                maxLength={30}
                onChange={e =>
                  update("unit", e.target.value)
                }
              />
            </label>
          </div>

          <label>
            Pickup instructions
            <textarea
              placeholder="Meet me at the main security gate"
              value={details.instructions}
              disabled={disabled}
              maxLength={250}
              onChange={e =>
                update("instructions", e.target.value)
              }
            />
          </label>

          <small>
            Additional details are optional.
            Do not include access codes or passwords.
          </small>
        </div>
      )}
    </section>
  );
}
