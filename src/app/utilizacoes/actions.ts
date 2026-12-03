"use server";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
export type FormState = { error?: string; ok?: boolean };
const messages: Record<string, string> = {
  VEHICLE_NOT_FOUND: "Veículo não encontrado.",
  VEHICLE_IN_USE: "Este veículo já está em utilização.",
  KM_BELOW_CURRENT:
    "A quilometragem de saída não pode ser menor que a atual do veículo.",
  USAGE_CLOSED: "Esta utilização já foi encerrada.",
  KM_BELOW_DEPARTURE:
    "A quilometragem de retorno não pode ser menor que a de saída.",
  DATE_BEFORE_DEPARTURE:
    "A data de devolução não pode ser anterior à data de saída.",
};
function translate(message: string, fallback: string) {
  const known = Object.keys(messages).find((k) => message.includes(k));
  return known ? messages[known] : fallback;
}
export async function checkoutVehicle(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const vehicleId = String(formData.get("vehicle_id") ?? "");
  const driver = String(formData.get("driver_name") ?? "").trim();
  const date = String(formData.get("departure_date") ?? "");
  const km = Number(formData.get("departure_km"));
  if (!vehicleId) return { error: "Selecione um veículo." };
  if (!driver) return { error: "Informe o nome do colaborador." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Informe a data de saída." };
  if (!Number.isInteger(km) || km < 0)
    return { error: "Quilometragem deve ser um número inteiro maior ou igual a 0." };
  const { error } = await supabase.rpc("checkout_vehicle", {
    p_vehicle_id: vehicleId,
    p_driver: driver,
    p_date: date,
    p_km: km,
  });
  if (error) return { error: translate(error.message, "Erro ao registrar a saída.") };
  revalidatePath("/utilizacoes");
  revalidatePath("/veiculos");
  return { ok: true };
}
export async function returnVehicle(
  usageId: string,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const date = String(formData.get("return_date") ?? "");
  const km = Number(formData.get("return_km"));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Informe a data de devolução." };
  if (!Number.isInteger(km) || km < 0)
    return { error: "Quilometragem deve ser um número inteiro maior ou igual a 0." };
  const { error } = await supabase.rpc("return_vehicle", {
    p_usage_id: usageId,
    p_date: date,
    p_km: km,
  });
  if (error) return { error: translate(error.message, "Erro ao registrar a devolução.") };
  revalidatePath("/utilizacoes");
  revalidatePath("/veiculos");
  revalidatePath("/");
  return { ok: true };
}