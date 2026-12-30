import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Menu, Search, MapPin, Home, Clock,
  Wallet, User, Car, ChevronRight,
  X, ShieldCheck, Navigation, LocateFixed
} from "lucide-react";
import Welcome from "./components/Welcome";
import RideMap from "./components/RideMap";
import AuthScreen from "./components/AuthScreen";
import ResetPassword from "./components/ResetPassword";
import { useAuth } from "./services/useAuth";
import FareOptions from "./components/FareOptions";
import type { FareMode } from "./components/FareOptions";
import PickupDetails from "./components/PickupDetails";
import type { PickupNotes } from "./components/PickupDetails";
import {
  getPickupAddress,
  searchDestination,
  calculateRoute,
  calculateFare
} from "./services/location";

import type {
  Coordinates,
  Place,
  RouteResult
} from "./services/location";

import "./style.css";

const vehicles = [
  {
    name: "GODZYA Go",
    description: "Affordable everyday rides",
    seats: 4,
    rate: 9
  },
  {
    name: "GODZYA Comfort",
    description: "More space and comfort",
    seats: 4,
    rate: 12
  },
  {
    name: "GODZYA Premium",
    description: "Executive travel",
    seats: 4,
    rate: 17
  },
  {
    name: "GODZYA XL",
    description: "Extra space for groups",
    seats: 6,
    rate: 19
  }
];


function App({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState("");
  const [pickup, setPickup] =
    useState<Place | null>(null);
  const [destination, setDestination] =
    useState<Place | null>(null);
  const [results, setResults] =
    useState<Place[]>([]);
  const [route, setRoute] =
    useState<RouteResult | null>(null);

  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState("Home");
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [requested, setRequested] = useState(false);
  const [message, setMessage] = useState("");
  const [pickupNotes, setPickupNotes] =
  useState<PickupNotes>({
    complex: "",
    block: "",
    unit: "",
    instructions: ""
  });
  const fare = route
    ? calculateFare(
        route.distanceKm,
        vehicles[selected].rate
      )
    : 0;
  const [fareMode, setFareMode] =
    useState<FareMode>("instant");

  const [offer, setOffer] = useState("");

  const offerAmount = Number(offer);

  const validOffer =
    Number.isFinite(offerAmount) &&
    offerAmount >= 20;

  const validFare =
    fareMode === "instant" || validOffer;

  const finalFare =
    fareMode === "instant"
      ? fare
      : validOffer
        ? Math.round(offerAmount * 100) / 100
        : 0;
    async function handleLocation(
    location: Coordinates
  ) {
    if (busy || requested) return;

    setBusy(true);
    setMessage("");
    setRoute(null);

    const selectedPlace = location as Place;

    setPickup({
      ...location,
      address: selectedPlace.address ||
        "Selected pickup location"
    });

    try {
      const place = selectedPlace.address
        ? selectedPlace
        : await getPickupAddress(
            location.lat,
            location.lng
          );

      setPickup(place);

      if (destination) {
        const journey = await calculateRoute(
          place,
          destination
        );

        setRoute(journey);
      }
    } catch {
      setMessage(
        "Address or route unavailable. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function findDestination() {
    if (busy || requested) return;

    if (query.trim().length < 3) {
      setMessage(
        "Enter at least three characters."
      );
      return;
    }

    setBusy(true);
    setMessage("");
    setResults([]);
    setDestination(null);
    setRoute(null);

    try {
      const places = await searchDestination(query);
      setResults(places);

      if (!places.length) {
        setMessage(
          "No destination found. Try another address."
        );
      }
    } catch {
      setMessage(
        "Search unavailable. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function selectDestination(place: Place) {
    if (busy || requested) return;

    setDestination(place);
    setQuery(place.address);
    setResults([]);
    setRoute(null);
    setMessage("");

    if (!pickup) {
      setMessage(
        "Tap the GPS button to set your pickup."
      );
      return;
    }

    setBusy(true);

    try {
      const journey = await calculateRoute(
        pickup,
        place
      );

      setRoute(journey);
    } catch {
      setMessage(
        "Unable to calculate a driving route."
      );
    } finally {
      setBusy(false);
    }
  }

    function resetRide() {
      setPickupNotes({
  complex: "",
  block: "",
  unit: "",
  instructions: ""
});
    setRequested(false);
    setFareMode("instant");
    setOffer("");
    setDestination(null);
    setRoute(null);
    setQuery("");
    setResults([]);
    setMessage("");
    }

  return (
    <main className="ride-app">
      <header className="topbar">
        <button
          className="icon-button"
          aria-label="Open menu"
          onClick={() => setMenu(true)}
        >
          <Menu size={25} />
        </button>

        <div className="brand">
  <img
    src="/godzya-ride.png"
    alt="GODZYA RIDE"
    className="brand-logo"
  />
</div>

        <button
          className="icon-button"
          aria-label="Account"
          onClick={() => setTab("Account")}
        >
          <User size={23} />
        </button>
      </header>

      {tab === "Home" && (
        <>
          <RideMap
            pickup={pickup}
            destination={destination}
            route={route?.geometry}
            onLocationFound={busy || requested ? undefined : handleLocation}
disabled={busy || requested}
          />

          <section className="booking-sheet">
            <div className="sheet-handle" />

            <div className="section-heading">
              <h1>Where to?</h1>
              <span className="city">Cape Town</span>
            </div>

            {!requested && (
              <>
                <div className="pickup-info">
                  <LocateFixed size={22} />
                  <div>
                    <strong>Pickup location</strong>
                    <p>
                      {pickup?.address ||
                        "Tap the GPS button on the map"}
                    </p>
                  </div>
                </div>
<PickupDetails
  onSelect={place => void handleLocation(place)}
  onDetailsChange={setPickupNotes}
  disabled={busy || requested}
/>
                <form
                  className="destination-search"
                  onSubmit={e => {
                    e.preventDefault();
                    void findDestination();
                  }}
                >
                  <Search size={23} />

                  <input
                    aria-label="Destination"
                    placeholder="Enter your destination"
                    value={query}
                    disabled={busy}
                    onChange={e => {
                      setQuery(e.target.value);
                      setDestination(null);
                      setRoute(null);
                      setResults([]);
                      setMessage("");
                    }}
                  />

                  <button
                    type="submit"
                    disabled={busy}
                    aria-label="Search destination"
                  >
                    <ChevronRight />
                  </button>
                </form>

                {busy && (
                  <p role="status">
                    Processing your location...
                  </p>
                )}

                {message && (
                  <p role="status">{message}</p>
                )}

                {results.map(place => (
                  <button
                    key={`${place.lat}-${place.lng}`}
                    className="vehicle-card"
                    disabled={busy}
                    onClick={() =>
                      void selectDestination(place)
                    }
                  >
                    <MapPin size={23} />
                    <div className="vehicle-info">
                      <strong>{place.address}</strong>
                    </div>
                    <ChevronRight size={18} />
                  </button>
                ))}

                {route && (
                  <div className="fare-summary">
                    <div>
                      <small>Estimated journey</small>
                      <p>
                        {route.distanceKm.toFixed(1)} km
                      </p>
                    </div>
                    <strong>
                      {route.durationMinutes} min
                    </strong>
                  </div>
                )}

                <h2 className="section-title">
                  Choose your ride
                </h2>

                {vehicles.map((vehicle, index) => (
                  <button
                    key={vehicle.name}
                    className={
                      selected === index
                        ? "vehicle-card selected"
                        : "vehicle-card"
                    }
                    onClick={() => setSelected(index)}
                  >
                    <div className="vehicle-icon">
                      <img
  src={`/vehicles/${["go", "comfort", "premium", "xl"][index]}.png`}
  alt={vehicle.name}
  className="vehicle-image"
/>
                    </div>

                    <div className="vehicle-info">
                      <strong>{vehicle.name}</strong>
                      <small>{vehicle.description}</small>
                      <small>{vehicle.seats} seats</small>
                    </div>

                    {route ? (
                      <strong>
                        R{calculateFare(
                          route.distanceKm,
                          vehicle.rate
                        ).toFixed(2)}
                      </strong>
                    ) : (
                      <ChevronRight size={18} />
                    )}
                  </button>
                ))}

                                {route && (
                  <>
                    <FareOptions
                      recommendedFare={fare}
                      mode={fareMode}
                      offer={offer}
                      onModeChange={setFareMode}
                      onOfferChange={setOffer}
                    />

                    <div className="fare-summary">
                      <div>
                        <small>
                          {vehicles[selected].name}
                        </small>
                        <p>
                          {fareMode === "offer"
                            ? "Your proposed fare"
                            : "Recommended fare"}
                        </p>
                      </div>

                      <strong>
                        R{finalFare.toFixed(2)}
                      </strong>
                    </div>

                    <button
                      className="primary"
                      disabled={
                        busy ||
                        !pickup ||
                        !destination ||
                        !validFare
                      }
                      onClick={() => setRequested(true)}
                    >
                      {fareMode === "offer"
                        ? "Submit demo offer"
                        : "Confirm demo ride"}
                    </button>
                  </>
                )}

                <p style={{
                  fontSize: "11px",
                  color: "#64748b",
                  lineHeight: 1.5
                }}>
                  Development demo. Location searches
                  and GPS coordinates are sent to
                  OpenStreetMap Nominatim and OSRM
                  to calculate your journey.
                  No real ride or payment is processed.
                </p>
              </>
            )}

            {requested && (
              <div className="confirmation">
                <ShieldCheck size={42} />
                                <h2>
                  {fareMode === "offer"
                    ? "Demo offer submitted"
                    : "Demo ride confirmed"}
                </h2>
                <p>{pickup?.address}</p>
                {Object.values(pickupNotes).filter(Boolean).map(
  (detail, index) => (
    <p key={index}>{detail}</p>
  )
)}
                <p>{destination?.address}</p>
                <p>{vehicles[selected].name}</p>
                <p>
                  {fareMode === "offer"
                    ? "GODZYA Offer"
                    : "GODZYA Instant"}
                </p>
                <h2>R{finalFare.toFixed(2)}</h2>
                <small>
                  {fareMode === "offer"
                    ? "Simulation only. No real driver received your offer."
                    : "Simulation only. No driver dispatched."}
                </small>

                <button
                  className="primary"
                  onClick={resetRide}
                >
                  Start another ride
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {tab !== "Home" && (
        <section className="account-panel">
          <h1>{tab}</h1>

          {tab === "Activity" && (
            <p>
              {requested
                ? `Demo ride to ${destination?.address}`
                : "No demo rides yet."}
            </p>
          )}

          {tab === "Wallet" && (
            <>
              <h2>R0.00</h2>
              <p>Payment integration coming later.</p>
            </>
          )}
       
          {tab === "Account" && (
            <>
              <h2>My GODZYA account</h2>
              <p>
                Your passenger profile is coming soon.
              </p>

              <button
                className="primary"
                onClick={onBack}
              >
                Manage session / Switch mode
              </button>
            </>
          )}


          <button
            className="primary"
            onClick={() => setTab("Home")}
          >
            Return home
          </button>
        </section>
      )}

      <nav className="bottom-nav">
        {[
          { name: "Home", Icon: Home },
          { name: "Activity", Icon: Clock },
          { name: "Wallet", Icon: Wallet },
          { name: "Account", Icon: User }
        ].map(({ name, Icon }) => (
          <button
            key={name}
            className={tab === name ? "active" : ""}
            onClick={() => setTab(name)}
          >
            <Icon size={23} />
            <span>{name}</span>
          </button>
        ))}
      </nav>

      {menu && (
        <div
          className="menu-overlay"
          onClick={() => setMenu(false)}
        >
          <aside
            className="side-menu"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="icon-button"
              aria-label="Close menu"
              onClick={() => setMenu(false)}
            >
              <X />
            </button>

            <h2>GODZYA RIDE</h2>
            <p>Your Journey. Your Choice.</p>

            {["Home", "Activity", "Wallet", "Account"]
              .map(item => (
                <button
                  key={item}
                  onClick={() => {
                    setTab(item);
                    setMenu(false);
                  }}
                >
                  <Navigation size={18} />
                  {item}
                </button>
              ))}

            <small>GODZYA GROUP • Demo V2.0</small>
          </aside>
        </div>
      )}
    </main>
  );
}

function RideApplication() {
  
  const {
    user,
    loading,
    error,
    signOut,
    recoveryUserId
  } = useAuth();

  const recoveryRequested =
    new URLSearchParams(
      window.location.search
    ).get("recovery") === "1";

  const [screen, setScreen] = useState<
    "welcome" | "passenger" | "driver" | "signin"
  >("welcome");

  const [nextMode, setNextMode] = useState<
    "welcome" | "passenger" | "driver"
  >("welcome");

  const [signingOut, setSigningOut] = useState(false);

  function continueAs(mode: "passenger" | "driver") {
    if (user) {
      setScreen(mode);
    } else {
      setNextMode(mode);
      setScreen("signin");
    }
  }

  async function handleSignOut() {
    if (signingOut) return;

    setSigningOut(true);

    try {
      if (await signOut()) {
        setNextMode("welcome");
        setScreen("welcome");
      }
    } finally {
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <main className="welcome-screen">
        <div className="welcome-brand">
          <img
            src="/godzya-ride.png"
            alt="GODZYA RIDE"
          />
        </div>
        <p role="status">Loading your account...</p>
      </main>
    );
  }

  if (recoveryUserId && user?.id === recoveryUserId) {
    return (
      <ResetPassword
        recoveryUserId={recoveryUserId}
        onCompleted={() => {
          window.history.replaceState(
            null,
            "",
            window.location.pathname
          );

          setNextMode("welcome");
          setScreen("signin");
        }}
      />
    );
  }

  if (recoveryRequested || recoveryUserId) {
    return (
      <main className="welcome-screen">
        <div className="welcome-brand">
          <img
            src="/godzya-ride.png"
            alt="GODZYA RIDE"
          />
        </div>

        <div className="welcome-heading">
          <h1>Password recovery</h1>

          <p>
            Waiting for a valid recovery session.
            If this screen remains visible,
            your link may be invalid or expired.
          </p>

          <p>
            Please request a new recovery link.
          </p>
        </div>

        {error && (
          <p role="alert">{error}</p>
        )}

        <button
          className="welcome-option passenger-option"
          disabled={signingOut}
          onClick={async () => {
            setSigningOut(true);

            try {
              if (!user || await signOut()) {
                window.history.replaceState(
                  null,
                  "",
                  window.location.pathname
                );

                window.location.reload();
              }
            } finally {
              setSigningOut(false);
            }
          }}
        >
          {signingOut
            ? "Please wait..."
            : "Return to welcome"}
        </button>
      </main>
    );
  }

  if (
    !user &&
    (screen === "signin" ||
     screen === "passenger" ||
     screen === "driver")
  ) {
    return (
      <AuthScreen
        onBack={() => {
          setNextMode("welcome");
          setScreen("welcome");
        }}
        onAuthenticated={() => setScreen(nextMode)}
      />
    );
  }

  if (user && screen === "passenger") {
    return (
      <App
        key={user.id}
        onBack={() => setScreen("welcome")}
      />
    );
  }

  if (user && screen === "driver") {
    return (
      <main className="welcome-screen">
        <div className="welcome-brand">
          <img
            src="/godzya-ride.png"
            alt="GODZYA RIDE"
          />
        </div>

        <div className="welcome-heading">
          <h1>Become a driver</h1>
          <p>Signed in as {user.email}</p>
          <p>
            Driver registration and verification
            will be available soon.
          </p>
          <p>
            Driver approval is required before
            accepting any rides.
          </p>
        </div>

        <button
          className="auth-link"
          onClick={() => setScreen("welcome")}
        >
          Back to welcome
        </button>
      </main>
    );
  }

  return (
    <Welcome
      onContinue={continueAs}
      onSignIn={() => {
        setNextMode("welcome");
        setScreen("signin");
      }}
      userEmail={user ? user.email || "GODZYA member" : undefined}
      onSignOut={
        signingOut ? undefined : () => void handleSignOut()
      }
      error={error}
    />
  );
}

createRoot(
  document.getElementById("root")!
).render(<RideApplication />);
