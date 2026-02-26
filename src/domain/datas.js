// src/domain/datas.js
// Utilitários de datas (sem dependências da UI)

export function hojeISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function monthFromISO(dateISO) {
  return String(dateISO).slice(0, 7);
}