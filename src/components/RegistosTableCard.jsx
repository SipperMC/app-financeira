// src/components/RegistosTableCard.jsx
// Tabela de registos do mês

import { formatEuro } from "../domain/formatacao";

export default function RegistosTableCard({ month, loading, movimentos }) {
  return (
    <div className="card">
      <div className="cardHeader">
        <div className="brandTitle">Registos</div>
        <div className="muted">Movimentos do mês {month}.</div>
      </div>

      <div className="cardBody">
        {loading ? (
          <div className="muted">A carregar...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Conta</th>
                <th>Nota</th>
                <th className="right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {movimentos.map((m) => (
                <tr key={m.id}>
                  <td>{m.dateISO}</td>
                  <td>{m.type === "income" ? "Rendimento" : "Despesa"}</td>
                  <td>{m.account === "bank" ? "Banco" : "Caixa"}</td>
                  <td>{m.description || "—"}</td>
                  <td className="right">{formatEuro(m.amountCents)}</td>
                </tr>
              ))}

              {movimentos.length === 0 && (
                <tr>
                  <td colSpan="5" className="muted">
                    Sem registos neste mês.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}