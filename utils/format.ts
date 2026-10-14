export function displayValue(value: string | number | null | undefined): string {
  return value === null || value === undefined || value === '' ? 'No registrado' : String(value);
}

export function formatDate(value: string | null): string {
  if (!value) {
    return 'No registrada';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('es-PE');
}

export function formatPrice(value: number | null): string {
  return value === null ? 'No registrado' : `S/ ${value.toFixed(2)}`;
}
