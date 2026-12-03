"use client";
import { useActionState, useEffect, useRef } from "react";
import { FUEL_TYPES } from "@/lib/fuel";
import { createVehicle, type FormState } from "./actions";
const input = "w-full rounded border border-gray-300 px-3 py-2 text-sm";
export default function VehicleForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    createVehicle,
    {}
  );
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form
      ref={ref}
      action={action}
      className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2"
    >
      <input name="plate" placeholder="Placa (ABC1D23)" required className={input} />
      <input name="current_km" type="number" min={0} placeholder="Km atual" required className={input} />
      <input name="brand" placeholder="Marca" required className={input} />
      <input name="model" placeholder="Modelo" required className={input} />
      <select
        name="fuel_type"
        required
        defaultValue=""
        className={`${input} bg-white sm:col-span-2`}
      >
        <option value="" disabled>
          Tipo de combustível
        </option>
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
          {pending ? "Salvando..." : "Cadastrar veículo"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.ok && <p className="text-sm text-green-600">Veículo cadastrado!</p>}
      </div>
    </form>
  );
}