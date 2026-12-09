const formatter = new Intl.NumberFormat('pl-PL', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatRolAmount(amount: number): string {
  return formatter.format(amount);
}
