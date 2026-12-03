export const FUEL_TYPES = [
  { value: "gasolina", label: "Gasolina" },
  { value: "etanol", label: "Etanol" },
  { value: "flex", label: "Flex" },
  { value: "diesel", label: "Diesel" },
  { value: "gnv", label: "GNV" },
  { value: "eletrico", label: "Elétrico" },
  { value: "hibrido", label: "Híbrido" },
] as const;
export function isFuelType(value: string) {
  return FUEL_TYPES.some((f) => f.value === value);
}
export function fuelLabel(value: string) {
  return FUEL_TYPES.find((f) => f.value === value)?.label ?? value;
}