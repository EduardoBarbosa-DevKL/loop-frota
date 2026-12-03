import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { FUEL_TYPES, fuelLabel, isFuelType } from "@/lib/fuel";
import VehicleForm from "./vehicle-form";
export const dynamic = "force-dynamic";
export default async function VeiculosPage({
  searchParams,
}: {
  searchParams: Promise<{ combustivel?: string }>;
}) {
  const { combustivel } = await searchParams;
  const selected = combustivel && isFuelType(combustivel) ? combustivel : "";
  let query = supabase
    .from("vehicles")
    .select("*")
    .order("created_at", { ascending: false });
  if (selected) query = query.eq("fuel_type", selected);
  const { data: vehicles, error } = await query;
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Cadastro de veículos</h1>
      <VehicleForm />
      <section className="space-y-3">
        <form method="get" className="flex flex-wrap items-center gap-3">
          <label htmlFor="combustivel" className="text-sm font-medium text-gray-600">
            Filtrar por tipo de combustível
          </label>
          <select
            id="combustivel"
            name="combustivel"
            defaultValue={selected}
            className="rounded border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Todos os combustíveis</option>
            {FUEL_TYPES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <button className="rounded bg-gray-800 px-4 py-2 text-sm font-medium text-white">
            Filtrar
          </button>
          {selected && (
            <Link href="/veiculos" className="text-sm text-blue-600">
              Limpar filtro
            </Link>
          )}
        </form>
        <p className="text-sm text-gray-500">
          {vehicles?.length ?? 0} veículo(s)
          {selected ? ` com combustível ${fuelLabel(selected)}` : ""}
        </p>
        {error && <p className="text-red-600">Erro ao carregar veículos.</p>}
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3">Placa</th>
                <th className="p-3">Veículo</th>
                <th className="p-3">Combustível</th>
                <th className="p-3">Km atual</th>
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {vehicles?.map((v) => (
                <tr key={v.id} className="border-t border-gray-100">
                  <td className="p-3 font-mono">{v.plate}</td>
                  <td className="p-3">{v.brand} {v.model}</td>
                  <td className="p-3">{fuelLabel(v.fuel_type)}</td>
                  <td className="p-3">{v.current_km.toLocaleString("pt-BR")} km</td>
                  <td className="p-3">
                    {v.status === "available" ? "Disponível" : "Em utilização"}
                  </td>
                  <td className="p-3 text-right">
                    <Link href={`/veiculos/${v.id}/editar`} className="text-blue-600">
                      Editar
                    </Link>
                  </td>
                </tr>
              ))}
              {vehicles?.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-500">
                    {selected
                      ? "Nenhum veículo com esse tipo de combustível."
                      : "Nenhum veículo cadastrado."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}