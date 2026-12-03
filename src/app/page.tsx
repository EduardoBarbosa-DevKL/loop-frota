import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";
async function countVehicles(status?: string) {
  let query = supabase
    .from("vehicles")
    .select("*", { count: "exact", head: true });
  if (status) query = query.eq("status", status);
  const { count } = await query;
  return count ?? 0;
}
function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}
export default async function DashboardPage() {
  const [total, available, inUse, { data: done }] = await Promise.all([
    countVehicles(),
    countVehicles("available"),
    countVehicles("in_use"),
    supabase.from("usages").select("distance_km").not("return_km", "is", null),
  ]);
  const totalKm = (done ?? []).reduce((sum, u) => sum + (u.distance_km ?? 0), 0);
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card label="Total de veículos" value={String(total)} />
        <Card label="Veículos disponíveis" value={String(available)} />
        <Card label="Veículos em utilização" value={String(inUse)} />
        <Card
          label="Quilometragem total percorrida"
          value={`${totalKm.toLocaleString("pt-BR")} km`}
        />
      </div>
    </main>
  );
}