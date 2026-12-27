import {
  MapPin,
  Car,
  ChevronRight,
  ShieldCheck
} from "lucide-react";

export type RideMode = "passenger" | "driver";

type Props = {
  onContinue: (mode: RideMode) => void;
  onSignIn: () => void;
};

export default function Welcome({
  onContinue,
  onSignIn
}: Props) {
  return (
    <main className="welcome-screen">

      <div className="welcome-brand">
        <img
          src="/godzya-ride.png"
          alt="GODZYA RIDE"
        />
      </div>

      <div className="welcome-heading">
        <h1>Your journey.<br />Your choice.</h1>
        <p>One platform. More possibilities.</p>
      </div>

      <div className="welcome-actions">

        <button
          className="welcome-option passenger-option"
          onClick={() => onContinue("passenger")}
        >
          <MapPin size={30} />
          <span>
            <strong>Continue as passenger</strong>
            <small>Request a ride</small>
          </span>
          <ChevronRight size={22} />
        </button>

        <button
          className="welcome-option driver-option"
          onClick={() => onContinue("driver")}
        >
          <Car size={30} />
          <span>
            <strong>Continue as driver</strong>
            <small>Drive and earn</small>
          </span>
          <ChevronRight size={22} />
        </button>

        <button
          className="welcome-signin"
          onClick={onSignIn}
        >
          Already have an account? Sign in
        </button>

      </div>

      <div className="welcome-footer">
        <ShieldCheck size={22} />
        <p>Your safety matters.</p>
        <small>Powered by GODZYA GROUP</small>
      </div>

    </main>
  );
}
