// src/domain/formatacao.js
// Formatação e parsing (valores, moeda)

export function formatEuro(cents) {
  return (Number(cents || 0) / 100).toLocaleString("pt-PT", {
    style: "currency",
    currency: "EUR",
  });
}

/**
 * Converte texto (ex: "12,34" ou "12.34") em cêntimos (int).
 * Devolve null se inválido.
 */
export function parseEuroToCents(input) {
  const valor = String(input || "").replace(",", ".").trim();
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}