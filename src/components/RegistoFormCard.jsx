// src/components/RegistoFormCard.jsx
// Formulário + KPIs (totais)

import { formatEuro } from "../domain/formatacao";

export default function RegistoFormCard({
  form,
  setForm,
  onAdicionar,
  erro,
  totals,
}) {
  return (
    <div className="card">
      <div className="cardHeader">
        <div className="brandTitle">Novo registo</div>
        <div className="muted">Rendimentos e despesas.</div>
      </div>

      <div className="cardBody">
        <div className="row">
          <label>
            Tipo
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="income">Rendimento</option>
              <option value="expense">Despesa</option>
            </select>
          </label>

          <label>
            Conta
            <select
              value={form.account}
              onChange={(e) => setForm({ ...form, account: e.target.value })}
            >
              <option value="bank">Banco</option>
              <option value="cash">Caixa</option>
            </select>
          </label>
        </div>

        <div className="row">
          <label>
            Valor (€)
            <input
              inputMode="decimal"
              placeholder="0,00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </label>

          <label>
            Data
            <input
              type="date"
              value={form.dateISO}
              onChange={(e) => setForm({ ...form, dateISO: e.target.value })}
            />
          </label>
        </div>

        <label>
          Nota
          <input
            placeholder="Descrição opcional"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") onAdicionar();
            }}
          />
        </label>

        {erro && <div className="error">{erro}</div>}

        <div className="actions" style={{ justifyContent: "flex-end" }}>
          <button className="btn" onClick={onAdicionar}>
            Guardar registo
          </button>
        </div>

        <hr className="sep" />

        <div className="grid3">
          <div className="kpi">
            <div className="kpiLabel">Total rendimentos</div>
            <div className="kpiValue">{formatEuro(totals.income)}</div>
          </div>
          <div className="kpi">
            <div className="kpiLabel">Total despesas</div>
            <div className="kpiValue">{formatEuro(totals.expenses)}</div>
          </div>
          <div className="kpi">
            <div className="kpiLabel">Saldo disponível (mês)</div>
            <div className="kpiValue">{formatEuro(totals.saldoMes)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}