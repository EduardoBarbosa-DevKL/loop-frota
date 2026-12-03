import { supabase } from "@/lib/supabase";
import CheckoutForm from "./checkout-form";
import ReturnForm from "./return-form";
export const dynamic = "force-dynamic";
type OpenUsage = {
  id: string;
  driver_name: string;
  departure_date: string;
  departure_km: number;
  vehicles: { plate: string; brand: string; model: string };
};
const formatDate = (d: string) => d.split("-").reverse().join("/");
export default async function UtilizacoesPage() {
  const [{ data: vehicles, error }, { data: openData }] = await Promise.all([
    supabase
      .from("vehicles")
      .select("id, plate, brand, model, current_km")
      .eq("status", "available")
      .order("plate"),
    supabase
      .from("usages")
      .select("id, driver_name, departure_date, departure_km, vehicles(plate, brand, model)")
      .is("return_km", null)
      .order("departure_date"),
  ]);
  const open = (openData ?? []) as unknown as OpenUsage[];
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "America/Sao_Paulo",
  });
  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <h1 className="text-2xl font-bold">Controle de utilização</h1>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Registrar saída</h2>
        {error && <p className="text-red-600">Erro ao carregar veículos.</p>}
        <CheckoutForm vehicles={vehicles ?? []} today={today} />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Em utilização</h2>
        {open.length === 0 && (
          <p className="text-sm text-gray-500">Nenhum veículo em utilização.</p>
        )}
        {open.map((u) => (
          <div
            key={u.id}
            className="space-y-3 rounded-lg border border-gray-200 bg-white p-4"
          >
            <div className="text-sm">
              <p className="font-semibold">
                <span className="font-mono">{u.vehicles.plate}</span> - {u.vehicles.brand}{" "}
                {u.vehicles.model}
              </p>
              <p className="text-gray-600">
                {u.driver_name} · saída em {formatDate(u.departure_date)} com{" "}
                {u.departure_km.toLocaleString("pt-BR")} km
              </p>
            </div>
            <ReturnForm usageId={u.id} today={today} departureKm={u.departure_km} />
          </div>
        ))}
      </section>
    </main>
  );
}