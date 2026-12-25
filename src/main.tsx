import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Menu, Search, MapPin, Home, Clock,
  Wallet, User, Car, ChevronRight, X,
  ShieldCheck, Navigation
} from "lucide-react";
import RideMap from "./components/RideMap";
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
    description: "Executive travel experience",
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

function App() {
  const [destination, setDestination] = useState("");
  const [pickup, setPickup] = useState("");
  const [selected, setSelected] = useState(0);
  const [menu, setMenu] = useState(false);
  const [tab, setTab] = useState("Home");
  const [booking, setBooking] = useState(false);
  const [requested, setRequested] = useState(false);
  const [distance, setDistance] = useState(5);

  const fare = 20 + distance * vehicles[selected].rate;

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
          GODZYA <strong>RIDE</strong>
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
          <RideMap />

          <section className="booking-sheet">
            <div className="sheet-handle" />

            <div className="section-heading">
              <h1>Where to?</h1>
              <span className="city">Cape Town</span>
            </div>

            {!booking && !requested && (
              <>
                <form
                  className="destination-search"
                  onSubmit={e => {
                    e.preventDefault();
                    setBooking(true);
                  }}
                >
                  <Search size={23} />
                  <input
                    required
                    aria-label="Destination"
                    placeholder="Enter your destination"
                    value={destination}
                    onChange={e =>
                      setDestination(e.target.value)
                    }
                  />
                  <button
                    type="submit"
                    aria-label="Continue booking"
                  >
                    <ChevronRight />
                  </button>
                </form>

                <div className="pickup-info">
                  <MapPin size={22} />
                  <div>
                    <strong>Pickup location</strong>
                    <p>Use the GPS button on the map</p>
                  </div>
                </div>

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
                      <Car size={36} />
                    </div>
                    <div className="vehicle-info">
                      <strong>{vehicle.name}</strong>
                      <small>{vehicle.description}</small>
                      <small>{vehicle.seats} seats</small>
                    </div>
                    <ChevronRight size={20} />
                  </button>
                ))}
              </>
            )}

            {booking && !requested && (
              <form
                className="booking-form"
                onSubmit={e => {
                  e.preventDefault();
                  setRequested(true);
                }}
              >
                <label>Pickup address</label>
                <input
                  required
                  value={pickup}
                  onChange={e => setPickup(e.target.value)}
                  placeholder="Confirm pickup address"
                />

                <label>Destination</label>
                <input
                  required
                  value={destination}
                  onChange={e =>
                    setDestination(e.target.value)
                  }
                />

                <label>Simulated distance (km)</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  required
                  value={distance}
                  onChange={e =>
                    setDistance(Number(e.target.value))
                  }
                />

                <div className="fare-summary">
                  <div>
                    <small>{vehicles[selected].name}</small>
                    <p>Estimated demo fare</p>
                  </div>
                  <strong>R{fare.toFixed(2)}</strong>
                </div>

                <button className="primary">
                  Confirm demo ride
                </button>

                <button
                  type="button"
                  className="secondary"
                  onClick={() => setBooking(false)}
                >
                  Back
                </button>
              </form>
            )}

            {requested && (
              <div className="confirmation">
                <ShieldCheck size={42} />
                <h2>Demo ride requested</h2>
                <p>{pickup} → {destination}</p>
                <p>{vehicles[selected].name}</p>
                <p>R{fare.toFixed(2)}</p>
                <small>
                  Simulation only. No driver has been dispatched.
                </small>
                <button
                  className="primary"
                  onClick={() => {
                    setRequested(false);
                    setBooking(false);
                    setDestination("");
                  }}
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
                ? `Demo ride: ${pickup} to ${destination}`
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
            <p>
              Secure account registration will be
              available after authentication is connected.
            </p>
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
        <div className="menu-overlay"
          onClick={() => setMenu(false)}>
          <aside className="side-menu"
            onClick={e => e.stopPropagation()}>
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

createRoot(
  document.getElementById("root")!
).render(<App />);
