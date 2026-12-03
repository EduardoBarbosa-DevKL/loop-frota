import Link from "next/link";
import { supabase } from "@/lib/supabase";
import VehicleForm from "./vehicle-form";
export const dynamic = "force-dynamic";
export default async function VeiculosPage() {
  const { data: vehicles, error } = await supabase
    .from("vehicles")
    .select("*")
    .order("created_at", { ascending: false });
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Cadastro de veículos</h1>
      <VehicleForm />
      {error && <p className="text-red-600">Erro ao carregar veículos.</p>}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Placa</th>
              <th className="p-3">Veículo</th>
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
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  Nenhum veículo cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}