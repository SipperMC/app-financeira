// src/components/LoginCard.jsx
// Ecrã simples de login

export default function LoginCard({ onEntrar }) {
  return (
    <div className="card">
      <div className="cardBody">
        <div className="muted" style={{ marginBottom: 10 }}>
          Inicia sessão com Google para sincronizar os teus dados.
        </div>
        <button className="btn" onClick={onEntrar}>
          Entrar com Google
        </button>
      </div>
    </div>
  );
}