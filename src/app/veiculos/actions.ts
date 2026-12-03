"use server";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
export type FormState = { error?: string; ok?: boolean };
export async function createVehicle(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const plate = String(formData.get("plate") ?? "")
    .toUpperCase()
    .replace(/[\s-]/g, "");
  const brand = String(formData.get("brand") ?? "").trim();
  const model = String(formData.get("model") ?? "").trim();
  const km = Number(formData.get("current_km"));
  if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(plate))
    return { error: "Placa inválida. Use o formato ABC1D23 ou ABC1234." };
  if (!brand || !model) return { error: "Informe marca e modelo." };
  if (!Number.isInteger(km) || km < 0)
    return { error: "Quilometragem deve ser um número inteiro maior ou igual a 0." };
  const { error } = await supabase
    .from("vehicles")
    .insert({ plate, brand, model, current_km: km });
  if (error) {
    if (error.code === "23505")
      return { error: "Já existe um veículo com essa placa." };
    return { error: "Erro ao salvar o veículo." };
  }
  revalidatePath("/veiculos");
  return { ok: true };
}
