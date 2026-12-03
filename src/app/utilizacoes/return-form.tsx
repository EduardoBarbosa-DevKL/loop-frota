"use client";
import { useActionState } from "react";
import { returnVehicle, type FormState } from "./actions";
const input = "rounded border border-gray-300 px-3 py-2 text-sm";
export default function ReturnForm({
  usageId,
  today,
  departureKm,
}: {
  usageId: string;
  today: string;
  departureKm: number;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    returnVehicle.bind(null, usageId),
    {}
  );
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input name="return_date" type="date" defaultValue={today} required className={input} />
      <input
        name="return_km"
        type="number"
        min={departureKm}
        placeholder="Km final"
        required
        className={`${input} w-32`}
      />
      <button
        disabled={pending}
        className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "Registrando..." : "Registrar devolução"}
      </button>
      {state.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
    </form>
  );
}