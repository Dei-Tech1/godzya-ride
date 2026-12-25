export type FareMode = "instant" | "offer";

type FareOptionsProps = {
  recommendedFare: number;
  mode: FareMode;
  offer: string;
  onModeChange: (mode: FareMode) => void;
  onOfferChange: (offer: string) => void;
};

export default function FareOptions({
  recommendedFare,
  mode,
  offer,
  onModeChange,
  onOfferChange
}: FareOptionsProps) {

  const amount = Number(offer);

  const validOffer =
    Number.isFinite(amount) && amount >= 20;

  function adjustOffer(change: number) {
    const current = Number(offer) || recommendedFare;

    onOfferChange(
      Math.max(20, current + change).toFixed(2)
    );
  }

  return (
    <section className="fare-options">

      <h2>Choose how you ride</h2>

      <button
        type="button"
        className={
          mode === "instant"
            ? "fare-option active"
            : "fare-option"
        }
        onClick={() => onModeChange("instant")}
      >
        <div>
          <strong>GODZYA Instant</strong>
          <small>
            Recommended fare
          </small>
        </div>

        <strong>
          R{recommendedFare.toFixed(2)}
        </strong>
      </button>

      <button
        type="button"
        className={
          mode === "offer"
            ? "fare-option active"
            : "fare-option"
        }
        onClick={() => {
          onModeChange("offer");

          if (!offer) {
            onOfferChange(
              recommendedFare.toFixed(2)
            );
          }
        }}
      >
        <div>
          <strong>GODZYA Offer</strong>
          <small>
            Propose your own price
          </small>
        </div>

        <span>Negotiate</span>
      </button>

      {mode === "offer" && (
        <div className="offer-panel">

          <label htmlFor="passenger-offer">
            Your proposed fare
          </label>

          <div className="offer-controls">

            <button
              type="button"
              aria-label="Decrease offer"
              onClick={() => adjustOffer(-5)}
            >
              −
            </button>

            <div className="offer-amount">
              <span>R</span>

              <input
                id="passenger-offer"
                type="number"
                inputMode="decimal"
                min="20"
                step="0.01"
                value={offer}
                onChange={e =>
                  onOfferChange(e.target.value)
                }
              />
            </div>

            <button
              type="button"
              aria-label="Increase offer"
              onClick={() => adjustOffer(5)}
            >
              +
            </button>

          </div>

          <small>
            Recommended fare:
            R{recommendedFare.toFixed(2)}
          </small>

          {!validOffer && (
            <p role="alert">
              Enter an offer of at least R20.
            </p>
          )}

          <p>
            Drivers will be able to accept,
            decline or propose a different fare.
          </p>

          <small>
            Development demo — no offer is sent
            to a real driver yet.
          </small>

        </div>
      )}

    </section>
  );
}
