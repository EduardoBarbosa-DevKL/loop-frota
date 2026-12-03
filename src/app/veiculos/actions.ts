"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { isFuelType } from "@/lib/fuel";
export type FormState = { error?: string; ok?: boolean };
function parseVehicle(formData: FormData, validateKm = true) {
  const plate = String(formData.get("plate") ?? "")
    .toUpperCase()
    .replace(/[\s-]/g, "");
  const brand = String(formData.get("brand") ?? "").trim();
  const model = String(formData.get("model") ?? "").trim();
  const fuel = String(formData.get("fuel_type") ?? "");
  const km = Number(formData.get("current_km"));
  let error: string | undefined;
  if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(plate))
    error = "Placa inválida. Use o formato ABC1D23 ou ABC1234.";
  else if (!brand || !model) error = "Informe marca e modelo.";
  else if (!isFuelType(fuel)) error = "Selecione o tipo de combustível.";
  else if (validateKm && (!Number.isInteger(km) || km < 0))
    error = "Quilometragem deve ser um número inteiro maior ou igual a 0.";
  return { plate, brand, model, fuel, km, error };
}
export async function createVehicle(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const v = parseVehicle(formData);
  if (v.error) return { error: v.error };
  const { error } = await supabase.from("vehicles").insert({
    plate: v.plate,
    brand: v.brand,
    model: v.model,
    fuel_type: v.fuel,
    current_km: v.km,
  });
  if (error) {
    if (error.code === "23505")
      return { error: "Já existe um veículo com essa placa." };
    return { error: "Erro ao salvar o veículo." };
  }
  revalidatePath("/veiculos");
  return { ok: true };
}
export async function updateVehicle(
  id: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const { data: current } = await supabase
    .from("vehicles")
    .select("status")
    .eq("id", id)
    .single();
  if (!current) return { error: "Veículo não encontrado." };
  const inUse = current.status === "in_use";
  const v = parseVehicle(formData, !inUse);
  if (v.error) return { error: v.error };
  const changes = {
    plate: v.plate,
    brand: v.brand,
    model: v.model,
    fuel_type: v.fuel,
    ...(inUse ? {} : { current_km: v.km }),
  };
  const { error } = await supabase.from("vehicles").update(changes).eq("id", id);
  if (error) {
    if (error.code === "23505")
      return { error: "Já existe um veículo com essa placa." };
    return { error: "Erro ao salvar as alterações." };
  }
  revalidatePath("/veiculos");
  redirect("/veiculos");
}