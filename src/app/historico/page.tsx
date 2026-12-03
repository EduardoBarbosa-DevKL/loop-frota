import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";
type Usage = {
  id: string;
  driver_name: string;
  departure_date: string;
  departure_km: number;
  return_date: string | null;
  return_km: number | null;
  distance_km: number | null;
  vehicles: { plate: string; brand: string; model: string };
};
const formatDate = (d: string) => d.split("-").reverse().join("/");
const formatKm = (n: number) => `${n.toLocaleString("pt-BR")} km`;
export default async function HistoricoPage() {
  const { data, error } = await supabase
    .from("usages")
    .select(
      "id, driver_name, departure_date, departure_km, return_date, return_km, distance_km, vehicles(plate, brand, model)"
    )
    .order("departure_date", { ascending: false })
    .order("created_at", { ascending: false });
  const usages = (data ?? []) as unknown as Usage[];
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Histórico de utilização</h1>
      {error && <p className="text-red-600">Erro ao carregar o histórico.</p>}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-3">Veículo</th>
              <th className="p-3">Colaborador</th>
              <th className="p-3">Saída</th>
              <th className="p-3">Devolução</th>
              <th className="p-3">Percorrido</th>
              <th className="p-3">Situação</th>
            </tr>
          </thead>
          <tbody>
            {usages.map((u) => (
              <tr key={u.id} className="border-t border-gray-100">
                <td className="p-3">
                  <span className="font-mono">{u.vehicles.plate}</span>
                  <br />
                  <span className="text-gray-500">
                    {u.vehicles.brand} {u.vehicles.model}
                  </span>
                </td>
                <td className="p-3">{u.driver_name}</td>
                <td className="p-3">
                  {formatDate(u.departure_date)}
                  <br />
                  <span className="text-gray-500">{formatKm(u.departure_km)}</span>
                </td>
                <td className="p-3">
                  {u.return_km !== null && u.return_date ? (
                    <>
                      {formatDate(u.return_date)}
                      <br />
                      <span className="text-gray-500">{formatKm(u.return_km)}</span>
                    </>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="p-3">
                  {u.distance_km !== null ? formatKm(u.distance_km) : "-"}
                </td>
                <td className="p-3">
                  {u.return_km === null ? "Em andamento" : "Concluída"}
                </td>
              </tr>
            ))}
            {usages.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">
                  Nenhuma utilização registrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}