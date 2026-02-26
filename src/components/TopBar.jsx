// src/components/TopBar.jsx
// Barra superior: título, saudação, mês e botão de sair

export default function TopBar({ titulo, subtitulo, month, onMonthChange, onSair }) {
  return (
    <div className="topbar">
      <div className="brand">
        <div className="brandTitle">{titulo}</div>
        <div className="muted">{subtitulo}</div>
      </div>

      <div className="actions">
        {typeof month === "string" && onMonthChange && (
          <label style={{ margin: 0 }}>
            <span className="muted">Mês</span>
            <input
              type="month"
              value={month}
              onChange={(e) => onMonthChange(e.target.value)}
              style={{ width: 170, marginTop: 6 }}
            />
          </label>
        )}

        {onSair && (
          <button className="btn btnGhost" onClick={onSair}>
            Terminar sessão
          </button>
        )}
      </div>
    </div>
  );
}