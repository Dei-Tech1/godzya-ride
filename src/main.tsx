import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Car, MapPin, Navigation, ShieldCheck,
  LayoutDashboard, User, Wallet
} from "lucide-react";
import "./style.css";

type Role = "Passenger" | "Driver" | "Admin";
type Status = "Idle" | "Requested" | "Accepted" | "Completed";

function App() {
  const [role, setRole] = useState<Role>("Passenger");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [distance, setDistance] = useState(5);
  const [status, setStatus] = useState<Status>("Idle");
  const [online, setOnline] = useState(false);

  const fare = Math.round(20 + distance * 9);
  const active = status === "Requested" || status === "Accepted";

  return (
    <main className="app">
      <header className="header">
        <div className="brand">
          <Car size={32} />
          <span>GODZYA <strong>RIDE</strong></span>
        </div>
        <span className="demo">DEMO V1.0</span>
      </header>

      <section className="hero">
        <span className="eyebrow">CAPE TOWN • SOUTH AFRICA</span>
        <h1>Your Journey.<br /><strong>Your Choice.</strong></h1>
        <p>Discover a smarter way to move.</p>
      </section>

      <nav className="navigation">
        {(["Passenger", "Driver", "Admin"] as Role[]).map(item => (
          <button
            key={item}
            className={role === item ? "active" : ""}
            onClick={() => setRole(item)}
          >
            {item === "Passenger" ? <User /> :
             item === "Driver" ? <Car /> :
             <LayoutDashboard />}
            {item}
          </button>
        ))}
      </nav>

      {role === "Passenger" && (
        <section className="panel">
          <h2>Book your ride</h2>
          <form onSubmit={e => {
            e.preventDefault();
            if (!active) setStatus("Requested");
          }}>
            <label><MapPin size={18} /> Pickup location</label>
            <input
              required
              disabled={active}
              placeholder="Enter pickup location"
              value={pickup}
              onChange={e => setPickup(e.target.value)}
            />

            <label><Navigation size={18} /> Destination</label>
            <input
              required
              disabled={active}
              placeholder="Where are you going?"
              value={destination}
              onChange={e => setDestination(e.target.value)}
            />

            <label>Simulated distance (km)</label>
            <input
              required
              disabled={active}
              type="number"
              min="1"
              max="200"
              value={distance}
              onChange={e => setDistance(Number(e.target.value))}
            />

            <div className="fare">
              <Wallet />
              <div>
                <small>Estimated demo fare</small>
                <h2>R{fare}</h2>
              </div>
            </div>

            <button className="primary" disabled={active}>
              Request ride
            </button>
          </form>
          <p>Ride status: {status}</p>
        </section>
      )}

      {role === "Driver" && (
        <section className="panel">
          <h2>Driver dashboard</h2>
          <p>Status: {online ? "Online" : "Offline"}</p>
          <button
            className="primary"
            disabled={status === "Accepted"}
            onClick={() => setOnline(!online)}
          >
            {online ? "Go offline" : "Go online"}
          </button>

          {online && status === "Requested" && (
            <div className="trip">
              <h3>New ride request</h3>
              <p>Pickup: {pickup}</p>
              <p>Destination: {destination}</p>
              <h2>R{fare}</h2>
              <button className="primary"
                onClick={() => setStatus("Accepted")}>
                Accept ride
              </button>
            </div>
          )}

          {status === "Accepted" && (
            <div className="trip">
              <h3>Trip in progress</h3>
              <p>{pickup} → {destination}</p>
              <button className="primary"
                onClick={() => setStatus("Completed")}>
                Complete trip
              </button>
            </div>
          )}

          {status === "Completed" && (
            <p>Trip successfully completed.</p>
          )}
        </section>
      )}

      {role === "Admin" && (
        <section className="panel">
          <h2>Operations dashboard</h2>
          <div className="stats">
            <div>
              <small>Active rides</small>
              <h2>{active ? 1 : 0}</h2>
            </div>
            <div>
              <small>Online drivers</small>
              <h2>{online ? 1 : 0}</h2>
            </div>
            <div>
              <small>Completed rides</small>
              <h2>{status === "Completed" ? 1 : 0}</h2>
            </div>
            <div>
              <small>Latest completed fare</small>
              <h2>R{status === "Completed" ? fare : 0}</h2>
            </div>
          </div>
        </section>
      )}

      <div className="safety">
        <ShieldCheck size={22} />
        <p>Prototype only. No real bookings or payments.</p>
      </div>

      <footer>
        GODZYA GROUP — We Build. You Grow.
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
