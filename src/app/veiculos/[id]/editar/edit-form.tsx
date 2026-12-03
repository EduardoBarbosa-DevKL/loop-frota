"use client";
import { useActionState } from "react";
import { FUEL_TYPES } from "@/lib/fuel";
import { updateVehicle, type FormState } from "../../actions";
type Vehicle = {
  id: string;
  plate: string;
  brand: string;
  model: string;
  fuel_type: string;
  current_km: number;
  status: string;
};
const input = "w-full rounded border border-gray-300 px-3 py-2 text-sm";
export default function EditForm({ vehicle }: { vehicle: Vehicle }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    updateVehicle.bind(null, vehicle.id),
    {}
  );
  const inUse = vehicle.status === "in_use";
  return (
    <form
      action={action}
      className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2"
    >
      <input name="plate" defaultValue={vehicle.plate} required className={input} />
      <div>
        <input
          name="current_km"
          type="number"
          min={0}
          defaultValue={vehicle.current_km}
          readOnly={inUse}
          required
          className={`${input} ${inUse ? "bg-gray-100 text-gray-500" : ""}`}
        />
        {inUse && (
          <p className="mt-1 text-xs text-gray-500">
            Km só pode ser alterada com o veículo disponível.
          </p>
        )}
      </div>
      <input name="brand" defaultValue={vehicle.brand} required className={input} />
      <input name="model" defaultValue={vehicle.model} required className={input} />
      <select
        name="fuel_type"
        required
        defaultValue={vehicle.fuel_type}
        className={`${input} bg-white sm:col-span-2`}
      >
        {FUEL_TYPES.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>
      <div className="sm:col-span-2 flex items-center gap-3">
        <button
          disabled={pending}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "Salvando..." : "Salvar alterações"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      </div>
    </form>
  );
}