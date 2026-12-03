"use client";
import { useActionState, useEffect, useRef } from "react";
import { checkoutVehicle, type FormState } from "./actions";
type Vehicle = {
  id: string;
  plate: string;
  brand: string;
  model: string;
  current_km: number;
};
const input = "w-full rounded border border-gray-300 px-3 py-2 text-sm";
export default function CheckoutForm({
  vehicles,
  today,
}: {
  vehicles: Vehicle[];
  today: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    checkoutVehicle,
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
      <select name="vehicle_id" required defaultValue="" className={`${input} sm:col-span-2`}>
        <option value="" disabled>
          Selecione o veículo disponível
        </option>
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {v.plate} - {v.brand} {v.model} ({v.current_km.toLocaleString("pt-BR")} km)
          </option>
        ))}
      </select>
      <input name="driver_name" placeholder="Nome do colaborador" required className={input} />
      <input name="departure_date" type="date" defaultValue={today} required className={input} />
      <input name="departure_km" type="number" min={0} placeholder="Km de saída" required className={input} />
      <div className="sm:col-span-2 flex items-center gap-3">
        <button
          disabled={pending || vehicles.length === 0}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "Registrando..." : "Registrar saída"}
        </button>
        {vehicles.length === 0 && (
          <p className="text-sm text-gray-500">Nenhum veículo disponível.</p>
        )}
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.ok && <p className="text-sm text-green-600">Saída registrada!</p>}
      </div>
    </form>
  );
}