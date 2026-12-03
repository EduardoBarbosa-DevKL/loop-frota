import Link from "next/link";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";
type UsageRow = {
  id: string;
  driver_name: string;
  departure_date: string;
  departure_km: number;
  return_km: number | null;
  distance_km: number | null;
  vehicles: { plate: string; brand: string; model: string };
};
const formatDate = (d: string) => d.split("-").reverse().join("/");
const formatKm = (n: number) => `${n.toLocaleString("pt-BR")} km`;
async function countVehicles(status?: string) {
  let query = supabase
    .from("vehicles")
    .select("*", { count: "exact", head: true });
  if (status) query = query.eq("status", status);
  const { count } = await query;
  return count ?? 0;
}
function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent: string;
}) {
  return (
    <div
      className={`rounded-lg border border-l-4 border-gray-200 bg-white p-5 ${accent}`}
    >
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
    </div>
  );
}
export default async function DashboardPage() {
  const [total, available, inUse, doneRes, openRes, recentRes] =
    await Promise.all([
      countVehicles(),
      countVehicles("available"),
      countVehicles("in_use"),
      supabase.from("usages").select("distance_km").not("return_km", "is", null),
      supabase
        .from("usages")
        .select(
          "id, driver_name, departure_date, departure_km, return_km, distance_km, vehicles(plate, brand, model)"
        )
        .is("return_km", null)
        .order("departure_date"),
      supabase
        .from("usages")
        .select(
          "id, driver_name, departure_date, departure_km, return_km, distance_km, vehicles(plate, brand, model)"
        )
        .order("created_at", { ascending: false })
        .limit(5),
    ]);
  const done = doneRes.data ?? [];
  const totalKm = done.reduce((sum, u) => sum + (u.distance_km ?? 0), 0);
  const open = (openRes.data ?? []) as unknown as UsageRow[];
  const recent = (recentRes.data ?? []) as unknown as UsageRow[];
  const occupancy = total > 0 ? Math.round((inUse / total) * 100) : 0;
  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <div>
        <h1 className="text-2xl font-bold">Visão geral da frota</h1>
        <p className="text-sm text-gray-500">
          Situação atual dos veículos e das utilizações registradas.
        </p>
      </div>
      <section className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Total de veículos"
          value={String(total)}
          hint="veículos cadastrados na frota"
          accent="border-l-blue-600"
        />
        <StatCard
          label="Veículos disponíveis"
          value={String(available)}
          hint="prontos para retirada"
          accent="border-l-green-600"
        />
        <StatCard
          label="Veículos em utilização"
          value={String(inUse)}
          hint="fora da empresa neste momento"
          accent="border-l-amber-500"
        />
        <StatCard
          label="Quilometragem total percorrida"
          value={formatKm(totalKm)}
          hint={`soma de ${done.length} ${
            done.length === 1 ? "utilização concluída" : "utilizações concluídas"
          }`}
          accent="border-l-gray-800"
        />
      </section>
      <section className="space-y-2 rounded-lg border border-gray-200 bg-white p-5">
        <div className="flex items-baseline justify-between text-sm">
          <p className="font-medium text-gray-600">Ocupação da frota</p>
          <p className="font-semibold">
            {occupancy}% ({inUse} de {total})
          </p>
        </div>
        <div className="h-2 overflow-hidden rounded bg-gray-200">
          <div
            className="h-full bg-amber-500"
            style={{ width: `${occupancy}%` }}
          />
        </div>
      </section>
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Em utilização agora</h2>
          <Link href="/utilizacoes" className="text-sm text-blue-600">
            Registrar devolução →
          </Link>
        </div>
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3">Veículo</th>
                <th className="p-3">Colaborador</th>
                <th className="p-3">Saída</th>
              </tr>
            </thead>
            <tbody>
              {open.map((u) => (
                <tr key={u.id} className="border-t border-gray-100">
                  <td className="p-3">
                    <span className="font-mono">{u.vehicles.plate}</span>
                    <span className="text-gray-500">
                      {" "}
                      · {u.vehicles.brand} {u.vehicles.model}
                    </span>
                  </td>
                  <td className="p-3">{u.driver_name}</td>
                  <td className="p-3">
                    {formatDate(u.departure_date)}
                    <span className="text-gray-500">
                      {" "}
                      · {formatKm(u.departure_km)}
                    </span>
                  </td>
                </tr>
              ))}
              {open.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-6 text-center text-gray-500">
                    Nenhum veículo em utilização no momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Últimas utilizações</h2>
          <Link href="/historico" className="text-sm text-blue-600">
            Ver histórico completo →
          </Link>
        </div>
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3">Veículo</th>
                <th className="p-3">Colaborador</th>
                <th className="p-3">Percorrido</th>
                <th className="p-3">Situação</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((u) => (
                <tr key={u.id} className="border-t border-gray-100">
                  <td className="p-3 font-mono">{u.vehicles.plate}</td>
                  <td className="p-3">{u.driver_name}</td>
                  <td className="p-3">
                    {u.distance_km !== null ? formatKm(u.distance_km) : "-"}
                  </td>
                  <td className="p-3">
                    {u.return_km === null ? (
                      <span className="rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                        Em andamento
                      </span>
                    ) : (
                      <span className="rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                        Concluída
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-500">
                    Nenhuma utilização registrada ainda.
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