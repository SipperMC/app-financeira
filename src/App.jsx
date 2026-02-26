import { useEffect, useMemo, useState } from "react";
import "./styles/dark.css";
import "./data/firebase";
import { listenAuth, entrarComGoogle, sair, tratarRedirect } from "./data/auth";
import {
  adicionarMovimento,
  listarMovimentos,
  lerPerfil,
  guardarNickname,
} from "./data/firestore";
import NicknameGate from "./components/NicknameGate";

function hojeISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function monthFromISO(dateISO) {
  return dateISO.slice(0, 7);
}

function formatEuro(cents) {
  return (Number(cents || 0) / 100).toLocaleString("pt-PT", {
    style: "currency",
    currency: "EUR",
  });
}

export default function App() {
  const [user, setUser] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [perfilAcarregar, setPerfilAcarregar] = useState(false);

  const [month, setMonth] = useState(monthFromISO(hojeISO()));
  const [movimentos, setMovimentos] = useState([]);
  const [loadingMov, setLoadingMov] = useState(false);
  const [erro, setErro] = useState("");

  const [form, setForm] = useState({
    type: "income",
    amount: "",
    account: "bank",
    description: "",
    dateISO: hojeISO(),
  });

  useEffect(() => {
    let unsub = null;

    (async () => {
      await tratarRedirect();
      unsub = listenAuth((u) => {
        setUser(u || null);
        setPerfil(null);
      });
    })();

    return () => {
      if (unsub) unsub();
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    (async () => {
      setPerfilAcarregar(true);
      try {
        const p = await lerPerfil(user.uid);
        setPerfil(p);
      } finally {
        setPerfilAcarregar(false);
      }
    })();
  }, [user]);

  useEffect(() => {
  if (!user) return;

  (async () => {
    setLoadingMov(true);
    setErro("");
    try {
      const data = await listarMovimentos(user.uid, month);
      setMovimentos(data);
    } catch {
      setErro("Erro ao carregar registos.");
    } finally {
      setLoadingMov(false);
    }
  })();
}, [user, month]);

  const totals = useMemo(() => {
    const income = movimentos
      .filter((m) => m.type === "income")
      .reduce((s, m) => s + (m.amountCents || 0), 0);

    const expenses = movimentos
      .filter((m) => m.type === "expense")
      .reduce((s, m) => s + (m.amountCents || 0), 0);

    return {
      income,
      expenses,
      saldoMes: income - expenses,
    };
  }, [movimentos]);

  async function adicionar() {
    setErro("");

    const valor = String(form.amount || "").replace(",", ".").trim();
    const n = Number(valor);

    if (!Number.isFinite(n) || n <= 0) {
      return setErro("Indica um valor válido (ex: 12,34).");
    }

    try {
      await adicionarMovimento(user.uid, {
        type: form.type,
        amountCents: Math.round(n * 100),
        account: form.account,
        description: (form.description || "").trim(),
        dateISO: form.dateISO,
      });

      setForm((f) => ({ ...f, amount: "", description: "" }));
      const data = await listarMovimentos(user.uid, month);
        setMovimentos(data);
    } catch {
      setErro("Erro ao guardar registo.");
    }
  }

  if (!user) {
    return (
      <div className="container">
        <div className="topbar">
          <div className="brand">
            <div className="brandTitle">Painel Financeiro</div>
            <div className="muted">Gestão pessoal simples e segura.</div>
          </div>
        </div>

        <div style={{ height: 14 }} />

        <div className="card">
          <div className="cardBody">
            <div className="muted" style={{ marginBottom: 10 }}>
              Inicia sessão com Google para sincronizar os teus dados.
            </div>
            <button className="btn" onClick={entrarComGoogle}>
              Entrar com Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (perfilAcarregar) {
    return (
      <div className="container">
        <div className="card">
          <div className="cardBody">
            <div className="muted">A carregar perfil...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!perfil || !perfil.nickname) {
    return (
      <NicknameGate
        onSave={async (n) => {
          await guardarNickname(user.uid, n);
          setPerfil({ ...(perfil || {}), nickname: n });
        }}
      />
    );
  }

  return (
    <div className="container">
      <div className="topbar">
        <div className="brand">
          <div className="brandTitle">Painel Financeiro</div>
          <div className="muted">Olá, {perfil.nickname}</div>
        </div>

        <div className="actions">
          <label style={{ margin: 0 }}>
            <span className="muted">Mês</span>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              style={{ width: 170, marginTop: 6 }}
            />
          </label>

          <button className="btn btnGhost" onClick={sair}>
            Terminar sessão
          </button>
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div className="grid2">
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
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") adicionar();
                }}
              />
            </label>

            {erro && <div className="error">{erro}</div>}

            <div className="actions" style={{ justifyContent: "flex-end" }}>
              <button className="btn" onClick={adicionar}>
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

        <div className="card">
          <div className="cardHeader">
            <div className="brandTitle">Registos</div>
            <div className="muted">Movimentos do mês selecionado.</div>
          </div>

          <div className="cardBody">
            {loadingMov ? (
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
      </div>
    </div>
  );
}