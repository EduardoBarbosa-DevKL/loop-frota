import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import EditForm from "./edit-form";
export const dynamic = "force-dynamic";
export default async function EditarVeiculoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("*")
    .eq("id", id)
    .single();
  if (!vehicle) notFound();
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <Link href="/veiculos" className="text-sm text-blue-600">
        ← Voltar
      </Link>
      <h1 className="text-2xl font-bold">Editar veículo</h1>
      <EditForm vehicle={vehicle} />
    </main>
  );
}