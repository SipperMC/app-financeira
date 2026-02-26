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
import TopBar from "./components/TopBar";
import LoginCard from "./components/LoginCard";
import RegistoFormCard from "./components/RegistoFormCard";
import RegistosTableCard from "./components/RegistosTableCard";

import { hojeISO, monthFromISO } from "./domain/datas";
import { parseEuroToCents } from "./domain/formatacao";

export default function App() {
  const [user, setUser] = useState(null);

  // Perfil (nickname obrigatório)
  const [perfil, setPerfil] = useState(null);
  const [perfilAcarregar, setPerfilAcarregar] = useState(false);

  // Mês e lista
  const [month, setMonth] = useState(monthFromISO(hojeISO()));
  const [movimentos, setMovimentos] = useState([]);
  const [loadingMov, setLoadingMov] = useState(false);

  // Form
  const [form, setForm] = useState({
    type: "income",
    amount: "",
    account: "bank",
    description: "",
    dateISO: hojeISO(),
  });

  const [erro, setErro] = useState("");

  // Bootstrap auth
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

  // Carregar perfil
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

  // Carregar registos do mês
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

  // Totais
  const totals = useMemo(() => {
    const income = movimentos
      .filter((m) => m.type === "income")
      .reduce((s, m) => s + (m.amountCents || 0), 0);

    const expenses = movimentos
      .filter((m) => m.type === "expense")
      .reduce((s, m) => s + (m.amountCents || 0), 0);

    return { income, expenses, saldoMes: income - expenses };
  }, [movimentos]);

  async function adicionar() {
    setErro("");

    const cents = parseEuroToCents(form.amount);
    if (cents == null) return setErro("Indica um valor válido (ex: 12,34).");
    if (!form.dateISO) return setErro("Indica uma data.");

    try {
      await adicionarMovimento(user.uid, {
        type: form.type,
        amountCents: cents,
        account: form.account,
        description: (form.description || "").trim(),
        dateISO: form.dateISO,
      });

      setForm((f) => ({ ...f, amount: "", description: "" }));

      // Recarrega (sem depender de função externa)
      const data = await listarMovimentos(user.uid, month);
      setMovimentos(data);
    } catch {
      setErro("Erro ao guardar registo.");
    }
  }

  // UI: sem login
  if (!user) {
    return (
      <div className="container">
        <TopBar
          titulo="Painel Financeiro"
          subtitulo="Gestão pessoal simples e segura."
        />
        <div style={{ height: 14 }} />
        <LoginCard onEntrar={entrarComGoogle} />
      </div>
    );
  }

  // UI: a carregar perfil
  if (perfilAcarregar) {
    return (
      <div className="container">
        <TopBar
          titulo="Painel Financeiro"
          subtitulo="A carregar perfil…"
          onSair={sair}
        />
        <div style={{ height: 14 }} />
        <div className="card">
          <div className="cardBody">
            <div className="muted">Só um segundo…</div>
          </div>
        </div>
      </div>
    );
  }

  // UI: nickname obrigatório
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

  // UI principal
  return (
    <div className="container">
      <TopBar
        titulo="Painel Financeiro"
        subtitulo={`Olá, ${perfil.nickname}`}
        month={month}
        onMonthChange={setMonth}
        onSair={sair}
      />

      <div style={{ height: 14 }} />

      <div className="grid2">
        <RegistoFormCard
          form={form}
          setForm={setForm}
          onAdicionar={adicionar}
          erro={erro}
          totals={totals}
        />

        <RegistosTableCard
          month={month}
          loading={loadingMov}
          movimentos={movimentos}
        />
      </div>
    </div>
  );
}