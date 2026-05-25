import { Car, ParkingCircle } from "lucide-react";

export default function ParkingSlot({ id, number, occupied, updatedAt, onToggle }) {
  return (
    <article className={`slot-card ${occupied ? "is-occupied" : "is-free"}`}>
      <div className="slot-topline">
        <span className="slot-code">{id.toUpperCase()}</span>
        <span className="slot-state">{occupied ? "Ocupado" : "Libre"}</span>
      </div>

      <div className="slot-visual">
        {occupied ? <Car size={48} strokeWidth={1.8} /> : <ParkingCircle size={52} strokeWidth={1.7} />}
      </div>

      <h3>Cajón {number}</h3>
      <p>Actualizado: {updatedAt}</p>

      <button type="button" onClick={onToggle}>
        Cambiar estado demo
      </button>
    </article>
  );
}
