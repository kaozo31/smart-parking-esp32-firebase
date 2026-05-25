import { useEffect, useMemo, useState } from "react";
import {
  Car,
  CircleParking,
  Clock3,
  Database,
  RefreshCw,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { listenParking, updateManualSlot } from "./services/firebase";
import ParkingSlot from "./components/ParkingSlot.jsx";
import MetricCard from "./components/MetricCard.jsx";

const DEFAULT_SLOTS = {
  c1: { occupied: false, updatedAt: null },
  c2: { occupied: false, updatedAt: null },
  c3: { occupied: false, updatedAt: null },
  c4: { occupied: false, updatedAt: null },
};

function normalizeSlots(firebaseSlots) {
  return Object.keys(DEFAULT_SLOTS).reduce((acc, key) => {
    acc[key] = {
      ...DEFAULT_SLOTS[key],
      ...(firebaseSlots?.[key] || {}),
    };
    return acc;
  }, {});
}

function formatDate(timestamp) {
  if (!timestamp) return "Sin lectura";

  const date = new Date(Number(timestamp));

  if (Number.isNaN(date.getTime())) return "Sin lectura";

  return date.toLocaleString("es-MX", {
    dateStyle: "short",
    timeStyle: "medium",
  });
}

export default function App() {
  const [parking, setParking] = useState({
    slots: DEFAULT_SLOTS,
    system: null,
  });

  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState(null);

  useEffect(() => {
    const unsubscribe = listenParking((data) => {
      setParking({
        slots: normalizeSlots(data?.slots),
        system: data?.system || null,
      });

      setLastSync(new Date());
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const slots = useMemo(() => normalizeSlots(parking.slots), [parking.slots]);
  const slotList = Object.entries(slots);

  const totalSlots = slotList.length;
  const occupiedCount = slotList.filter(([, slot]) => Boolean(slot.occupied)).length;
  const freeCount = totalSlots - occupiedCount;

  const occupancyPercentage =
    totalSlots > 0 ? Math.round((occupiedCount / totalSlots) * 100) : 0;

  const lastSlotUpdate = Math.max(
    ...slotList.map(([, slot]) => Number(slot.updatedAt || 0)),
    Number(parking.system?.updatedAt || 0)
  );

  const handleToggleSlot = async (slotId, currentValue) => {
    try {
      await updateManualSlot(slotId, !currentValue);
    } catch (error) {
      alert("No se pudo actualizar el cajón. Revisa la conexión con Firebase.");
      console.error(error);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow">
            <Wifi size={16} /> Sistema IoT en tiempo real
          </span>

          <h1>Smart Parking con ESP32 y sensores infrarrojos LM393</h1>

          <p>
            Monitorea cuatro cajones de estacionamiento en una maqueta física,
            registra el estado en Firebase y visualiza la disponibilidad desde
            cualquier red mediante este dashboard web.
          </p>

          <div className="status-row">
            <span className="status-pill online">
              <ShieldCheck size={16} /> Dashboard activo
            </span>

            <span className="status-pill">
              <RefreshCw size={16} />{" "}
              {loading ? "Conectando..." : "Datos sincronizados"}
            </span>
          </div>
        </div>

        <div className="hero-panel">
          <CircleParking size={54} />
          <strong>{freeCount}</strong>
          <span>cajones disponibles</span>
        </div>
      </section>

      <section className="metrics-grid">
        <MetricCard
          icon={<Car />}
          label="Ocupados"
          value={occupiedCount}
          helper="Vehículos detectados"
        />

        <MetricCard
          icon={<CircleParking />}
          label="Libres"
          value={freeCount}
          helper="Espacios disponibles"
        />

        <MetricCard
          icon={<Database />}
          label="Ocupación"
          value={`${occupancyPercentage}%`}
          helper={`Uso del estacionamiento de ${totalSlots} cajones`}
        />

        <MetricCard
          icon={<Clock3 />}
          label="Última lectura"
          value={formatDate(lastSlotUpdate)}
          helper={
            lastSync
              ? `Sync local: ${lastSync.toLocaleTimeString("es-MX")}`
              : "Esperando datos"
          }
          compact
        />
      </section>

      <section className="parking-layout-card">
        <div className="section-header">
          <div>
            <span className="eyebrow">Mapa de cajones</span>
            <h2>Estado actual del estacionamiento</h2>
          </div>

          <div className="legend">
            <span>
              <i className="dot free" /> Libre
            </span>
            <span>
              <i className="dot occupied" /> Ocupado
            </span>
          </div>
        </div>

        <div className="parking-grid">
          {slotList.map(([slotId, slot], index) => (
            <ParkingSlot
              key={slotId}
              id={slotId}
              number={index + 1}
              occupied={Boolean(slot.occupied)}
              updatedAt={formatDate(slot.updatedAt)}
              onToggle={() => handleToggleSlot(slotId, Boolean(slot.occupied))}
            />
          ))}
        </div>
      </section>

      <section className="info-card">
        <h2>Lectura esperada desde Firebase</h2>

        <pre>
          {JSON.stringify(
            {
              parking: {
                slots,
                system: parking.system || "sin datos",
              },
            },
            null,
            2
          )}
        </pre>
      </section>
    </main>
  );
}
