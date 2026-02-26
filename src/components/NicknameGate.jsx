import { useState } from "react";

export default function NicknameGate({ onSave }) {
  const [nickname, setNickname] = useState("");
  const [erro, setErro] = useState("");

  async function guardar() {
    setErro("");
    const n = nickname.trim();
    if (n.length < 2) return setErro("O nickname deve ter pelo menos 2 caracteres.");
    await onSave(n);
  }

  return (
    <div className="container">
      <div className="card">
        <div className="cardHeader">
          <div className="brandTitle">Definir nickname</div>
          <div className="muted">Vai aparecer na app em vez do teu e-mail.</div>
        </div>

        <div className="cardBody">
          <label>
            Nickname
            <input
              autoFocus
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Ex: João"
              onKeyDown={(e) => { if (e.key === "Enter") guardar(); }}
            />
          </label>

          {erro && <div className="error">{erro}</div>}

          <div className="actions" style={{ justifyContent: "flex-end", marginTop: 10 }}>
            <button className="btn" onClick={guardar}>Guardar</button>
          </div>
        </div>
      </div>
    </div>
  );
}