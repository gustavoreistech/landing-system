export function formatCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  }).format(safeValue || 0);
}

export function formatNumber(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 0
  }).format(safeValue || 0);
}

export function formatPercent(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("pt-BR", {
    style: "percent",
    maximumFractionDigits: 0
  }).format(safeValue || 0);
}

export function formatDate(value: Date) {
  return new Intl.DateTimeFormat("pt-BR").format(
    Number.isNaN(value.getTime()) ? new Date() : value
  );
}

export function translateRisk(risk: "low" | "medium" | "high") {
  const labels = {
    low: "Baixo",
    medium: "Medio",
    high: "Alto"
  };

  return labels[risk] ?? "Medio";
}

export function slugify(value: string) {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
