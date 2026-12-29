import { useState } from "react";
import { BellRing, CalendarDays, CheckCircle2, Clock3, LogOut, MapPin, Radio, Route, ShieldCheck } from "lucide-react";

type PublishedShift = {
  id: string;
  dateLabel: string;
  presentationTime: string;
  startTime: string;
  endTime: string;
  segment: string;
  handoffPoint: string;
  startsInMinutes: number;
};

export function DriverPortalPage() {
  const [fullName, setFullName] = useState("");
  const [registration, setRegistration] = useState("");
  const [sessionDriver, setSessionDriver] = useState<{ name: string; registration: string } | null>(null);

  // Sem dados mockados: será preenchido em tempo real via Supabase (somente escalas PUBLISHED do motorista autenticado)
  const shifts: PublishedShift[] = [];

  const handleIdentify = (event: React.FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || !registration.trim()) return;
    setSessionDriver({
      name: fullName.trim(),
      registration: registration.trim(),
    });
  };

  const handleLogout = () => {
    setSessionDriver(null);
    setFullName("");
    setRegistration("");
  };

  return (
    <div className="driver-portal-shell">
      <header className="driver-portal-header">
        <div className="driver-brand">
          <div className="driver-brand-mark">
            <Route size={20} strokeWidth={2.4} />
          </div>
          <div>
            <div className="driver-brand-name">
              JardinAi <span>40</span>
            </div>
            <div className="driver-brand-sub">PORTAL DO MOTORISTA</div>
          </div>
        </div>

        {sessionDriver && (
          <button type="button" className="driver-logout-btn" onClick={handleLogout} aria-label="Sair">
            <LogOut size={16} />
            <span>Sair</span>
          </button>
        )}
      </header>

      <main className="driver-portal-main">
        {!sessionDriver ? (
          <section className="driver-auth-card">
            <div className="driver-auth-badge">
              <ShieldCheck size={16} />
              <span>Acesso individual</span>
            </div>
            <h1>Consultar minha escala</h1>
            <p>
              Informe seu nome completo e sua matrícula para visualizar exclusivamente a sua escala publicada.
            </p>

            <form className="driver-auth-form" onSubmit={handleIdentify}>
              <label>
                Nome completo
                <input
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Digite seu nome completo"
                  autoComplete="name"
                  required
                />
              </label>

              <label>
                Matrícula
                <input
                  value={registration}
                  onChange={(event) => setRegistration(event.target.value)}
                  placeholder="Digite sua matrícula"
                  inputMode="numeric"
                  required
                />
              </label>

              <div className="driver-auth-note">
                <ShieldCheck size={16} />
                <span>
                  A verificação por código (OTP) no celular cadastrado será ativada quando o banco e o provedor estiverem conectados.
                </span>
              </div>

              <button type="submit" className="driver-primary-btn">
                Acessar minha escala
              </button>
            </form>
          </section>
        ) : (
          <section className="driver-schedule-view">
            <div className="driver-identity-card">
              <div>
                <span className="driver-identity-label">MOTORISTA</span>
                <h1>{sessionDriver.name}</h1>
                <span className="driver-identity-reg">Matrícula: {sessionDriver.registration}</span>
              </div>
              <div className="driver-realtime-pill" title="Atualização automática quando conectado ao backend">
                <Radio size={14} />
                <span>Tempo real</span>
              </div>
            </div>

            <div className="driver-rule-banner">
              <BellRing size={18} />
              <div>
                <strong>Aviso automático de escala (2 horas antes)</strong>
                <span>
                  Mais de 2h antes do horário: escala exibida normalmente. Com menos de 2h para o início: o status muda para <strong>ESCALADO</strong> com notificação.
                </span>
              </div>
            </div>

            <div className="driver-section-head">
              <h2>Minha escala publicada</h2>
            </div>

            {shifts.length === 0 ? (
              <div className="driver-empty-card">
                <div className="driver-empty-icon">
                  <CalendarDays size={26} />
                </div>
                <strong>Nenhuma escala publicada disponível</strong>
                <p>
                  Assim que a escala for aprovada e publicada pela operação, apenas os seus horários aparecerão aqui automaticamente.
                </p>
              </div>
            ) : (
              <div className="driver-shift-list">
                {shifts.map((shift) => {
                  const isImminent = shift.startsInMinutes <= 120;
                  return (
                    <article key={shift.id} className={`driver-shift-card ${isImminent ? "is-escalado" : ""}`}>
                      <div className="driver-shift-top">
                        <span className="driver-shift-date">{shift.dateLabel}</span>
                        <span className={`driver-shift-badge ${isImminent ? "badge-escalado" : "badge-normal"}`}>
                          {isImminent ? <BellRing size={13} /> : <CheckCircle2 size={13} />}
                          {isImminent ? "ESCALADO" : "Programada"}
                        </span>
                      </div>

                      <div className="driver-shift-segment">{shift.segment}</div>

                      <div className="driver-shift-meta">
                        <div>
                          <Clock3 size={15} />
                          <span>Apresentação: <strong>{shift.presentationTime}</strong></span>
                        </div>
                        <div>
                          <Clock3 size={15} />
                          <span>Jornada: <strong>{shift.startTime} – {shift.endTime}</strong></span>
                        </div>
                        <div>
                          <MapPin size={15} />
                          <span>Rendição: <strong>{shift.handoffPoint}</strong></span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="driver-portal-footer">
        <span>JardinAi 40 • Portal do Motorista</span>
        <span>Visualização exclusiva da própria escala</span>
      </footer>
    </div>
  );
}
