import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { BellRing, BusFront, CalendarDays, CheckCircle2, Clock3, KeyRound, LogOut, Mail, MapPin, ShieldCheck } from "lucide-react";
import { supabase } from "../../lib/supabase/client";

type PublishedShift = {
  id: string;
  dateLabel: string;
  presentationTime: string;
  startTime: string;
  vehicleNumber: string;
  vehiclePlate: string;
  segment: string;
  handoffPoint: string;
  startsInMinutes: number;
};

type AssignmentRow = {
  id: string;
  service_date: string;
  presentation_at: string;
  start_at: string;
  handoff_location: string | null;
  handoff_points: { name: string; city: string; state: string } | { name: string; city: string; state: string }[] | null;
  vehicles: { vehicle_number: string; plate: string | null } | { vehicle_number: string; plate: string | null }[] | null;
  operational_segments: { origin_label: string; destination_label: string } | { origin_label: string; destination_label: string }[] | null;
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  if (!year || !month || !day) return dateStr;
  return `${day}/${month}/${year}`;
}

const SAVED_EMAIL_KEY = "jardinai40_driver_email";
const SAVED_NAME_KEY = "jardinai40_driver_name";
const SAVED_REG_KEY = "jardinai40_driver_reg";

export function DriverPortalPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [fullName, setFullName] = useState(() => window.localStorage.getItem(SAVED_NAME_KEY) ?? "");
  const [registration, setRegistration] = useState(() => window.localStorage.getItem(SAVED_REG_KEY) ?? "");
  const [email, setEmail] = useState(() => window.localStorage.getItem(SAVED_EMAIL_KEY) ?? "");
  const [savedEmailSuggestion, setSavedEmailSuggestion] = useState(() => window.localStorage.getItem(SAVED_EMAIL_KEY) ?? "");
  const [isFirstAccess, setIsFirstAccess] = useState(() => !window.localStorage.getItem(SAVED_EMAIL_KEY));
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState<"identify" | "otp">("identify");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [shifts, setShifts] = useState<PublishedShift[]>([]);
  const [loadingShifts, setLoadingShifts] = useState(false);

  const loadPublishedShifts = useCallback(async () => {
    if (!supabase) return;
    setLoadingShifts(true);
    setError("");
    const { data, error: queryError } = await supabase
      .from("assignments")
      .select(`
        id,
        service_date,
        presentation_at,
        start_at,
        handoff_location,
        handoff_points ( name, city, state ),
        vehicles ( vehicle_number, plate ),
        operational_segments ( origin_label, destination_label )
      `)
      .order("start_at", { ascending: true });

    if (queryError) {
      setError("Não foi possível carregar sua escala agora.");
      setLoadingShifts(false);
      return;
    }

    const now = Date.now();
    const mapped: PublishedShift[] = ((data ?? []) as AssignmentRow[]).map((row) => {
      const vehicle = Array.isArray(row.vehicles) ? row.vehicles[0] : row.vehicles;
      const segment = Array.isArray(row.operational_segments) ? row.operational_segments[0] : row.operational_segments;
      const handoff = Array.isArray(row.handoff_points) ? row.handoff_points[0] : row.handoff_points;
      const startMs = new Date(row.start_at).getTime();
      const startsInMinutes = Number.isNaN(startMs) ? 999 : Math.round((startMs - now) / 60000);
      const handoffLabel = handoff
        ? `${handoff.name} (${handoff.city}/${handoff.state})`
        : (row.handoff_location ?? "A informar");

      return {
        id: row.id,
        dateLabel: formatDate(row.service_date),
        presentationTime: formatTime(row.presentation_at),
        startTime: formatTime(row.start_at),
        vehicleNumber: vehicle?.vehicle_number ?? "A informar",
        vehiclePlate: vehicle?.plate ?? "A informar",
        segment: segment ? `${segment.origin_label} x ${segment.destination_label}` : "Trecho programado",
        handoffPoint: handoffLabel,
        startsInMinutes,
      };
    });

    setShifts(mapped);
    setLoadingShifts(false);
  }, []);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!session || !client) return;

    loadPublishedShifts();

    // Atualização em tempo real quando o Gerente ou Auxiliar de Tráfego publicar/alterar a escala
    const channel = client
      .channel("driver-assignments-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "assignments" }, () => {
        loadPublishedShifts();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "schedule_versions" }, () => {
        loadPublishedShifts();
      })
      .subscribe();

    // Reavalia a contagem de 2 horas a cada 60 segundos
    const timer = window.setInterval(() => {
      loadPublishedShifts();
    }, 60000);

    return () => {
      window.clearInterval(timer);
      client.removeChannel(channel);
    };
  }, [session, loadPublishedShifts]);

  const handleSendOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase || !fullName.trim() || !registration.trim() || !email.trim()) return;
    setLoading(true);
    setError("");
    setInfo("");

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/motorista`,
        data: {
          full_name: fullName.trim(),
          registration_number: registration.trim(),
        },
      },
    });

    setLoading(false);
    if (otpError) {
      setError(`Erro ao enviar código: ${otpError.message}`);
      return;
    }

    setStep("otp");
    window.localStorage.setItem(SAVED_EMAIL_KEY, email.trim());
    window.localStorage.setItem(SAVED_NAME_KEY, fullName.trim());
    window.localStorage.setItem(SAVED_REG_KEY, registration.trim());
    setSavedEmailSuggestion(email.trim());
    setInfo("Enviamos um código de 6 dígitos para o seu e-mail.");
  };

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase || !email.trim() || !otpCode.trim()) return;
    setLoading(true);
    setError("");

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otpCode.trim(),
      type: "email",
    });

    setLoading(false);
    if (verifyError) {
      setError(`Erro ao validar código: ${verifyError.message}`);
      return;
    }

    setOtpCode("");
    setInfo("");
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.localStorage.removeItem(SAVED_EMAIL_KEY);
    window.localStorage.removeItem(SAVED_NAME_KEY);
    window.localStorage.removeItem(SAVED_REG_KEY);
    setFullName("");
    setRegistration("");
    setEmail("");
    setSavedEmailSuggestion("");
    setIsFirstAccess(true);
    setShifts([]);
    setStep("identify");
    setOtpCode("");
    setError("");
    setInfo("");
  };

  return (
    <div className="driver-portal-shell">
      <header className="driver-portal-header">
        <div className="driver-brand">
          <div className="driver-brand-logo-wrap">
            <img src="/images/logogontijo.png" alt="Logo Gontijo" className="driver-brand-logo" />
          </div>
          <div>
            <div className="driver-brand-name">
              JardinAi <span>40</span>
            </div>
            <div className="driver-brand-sub">PORTAL DO MOTORISTA</div>
          </div>
        </div>

        {session && (
          <button type="button" className="driver-logout-btn" onClick={handleLogout} aria-label="Sair">
            <LogOut size={16} />
            <span>Sair</span>
          </button>
        )}
      </header>

      <main className="driver-portal-main">
        {!supabase ? (
          <section className="driver-auth-card">
            <h1>Serviço indisponível</h1>
            <p>A conexão com o banco de dados ainda não está configurada neste ambiente.</p>
          </section>
        ) : !session ? (
          <section className="driver-auth-card">
            <div className="driver-hero-banner">
              <img src="/images/fotojardineira1970.png" alt="Jardineira 1970 — Referência histórica" className="driver-hero-img" />
            </div>
            <div className="driver-auth-badge">
              <ShieldCheck size={16} />
              <span>{isFirstAccess ? "Primeiro acesso" : "Acesso individual"}</span>
            </div>
            <h1>{isFirstAccess ? "Primeiro acesso — cadastrar e-mail" : "Consultar minha escala"}</h1>
            <p>
              {step === "identify"
                ? isFirstAccess
                  ? "Informe seu nome completo, matrícula e adicione o e-mail que você deseja usar para receber o código."
                  : "Confirme seus dados ou use o e-mail sugerido para receber o código de acesso."
                : `Digite o código de 6 dígitos enviado para ${email}.`}
            </p>

            {step === "identify" && (
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                <button
                  type="button"
                  className={isFirstAccess ? "driver-secondary-btn" : "driver-primary-btn"}
                  style={{ padding: "8px 10px", fontSize: "0.82rem" }}
                  onClick={() => setIsFirstAccess(false)}
                >
                  Já tenho acesso
                </button>
                <button
                  type="button"
                  className={isFirstAccess ? "driver-primary-btn" : "driver-secondary-btn"}
                  style={{ padding: "8px 10px", fontSize: "0.82rem" }}
                  onClick={() => {
                    setIsFirstAccess(true);
                    setEmail("");
                  }}
                >
                  Primeiro acesso
                </button>
              </div>
            )}

            {step === "identify" && !isFirstAccess && savedEmailSuggestion && email !== savedEmailSuggestion && (
              <button
                type="button"
                className="driver-alert driver-alert-info"
                style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
                onClick={() => setEmail(savedEmailSuggestion)}
              >
                Usar e-mail sugerido: <strong>{savedEmailSuggestion}</strong>
              </button>
            )}

            {error && <div className="driver-alert driver-alert-error">{error}</div>}
            {info && <div className="driver-alert driver-alert-info">{info}</div>}

            {step === "identify" ? (
              <form className="driver-auth-form" onSubmit={handleSendOtp}>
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

                <label>
                  E-mail cadastrado
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="seuemail@exemplo.com"
                    autoComplete="email"
                    required
                  />
                </label>

                <button type="submit" className="driver-primary-btn" disabled={loading}>
                  <Mail size={16} style={{ verticalAlign: "middle", marginRight: 6 }} />
                  {loading ? "Enviando código..." : "Receber código por e-mail"}
                </button>
              </form>
            ) : (
              <form className="driver-auth-form" onSubmit={handleVerifyOtp}>
                <label>
                  Código de 6 dígitos
                  <input
                    value={otpCode}
                    onChange={(event) => setOtpCode(event.target.value)}
                    placeholder="000000"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                  />
                </label>

                <button type="submit" className="driver-primary-btn" disabled={loading}>
                  <KeyRound size={16} style={{ verticalAlign: "middle", marginRight: 6 }} />
                  {loading ? "Validando..." : "Entrar na minha escala"}
                </button>

                <button
                  type="button"
                  className="driver-secondary-btn"
                  onClick={() => {
                    setStep("identify");
                    setOtpCode("");
                    setError("");
                  }}
                >
                  Voltar e corrigir dados
                </button>
              </form>
            )}
          </section>
        ) : (
          <section className="driver-schedule-view">
            <div className="driver-identity-card">
              <div>
                <span className="driver-identity-label">MOTORISTA</span>
                <h1>{(session.user.user_metadata?.full_name as string) || fullName || session.user.email}</h1>
                {((session.user.user_metadata?.registration_number as string) || registration) && (
                  <span className="driver-identity-reg">
                    Matrícula: {(session.user.user_metadata?.registration_number as string) || registration}
                  </span>
                )}
              </div>
            </div>

            <div className="driver-section-head">
              <h2>Minha escala</h2>
            </div>

            {loadingShifts ? (
              <div className="driver-empty-card">
                <strong>Carregando sua escala...</strong>
              </div>
            ) : shifts.length === 0 ? (
              <div className="driver-empty-card">
                <div className="driver-empty-icon">
                  <CalendarDays size={26} />
                </div>
                <strong>Nenhuma escala publicada disponível</strong>
                <p>Assim que sua escala for publicada, ela aparecerá aqui automaticamente.</p>
              </div>
            ) : (
              <div className="driver-shift-list">
                {shifts.map((shift) => {
                  const isImminent = shift.startsInMinutes >= 0 && shift.startsInMinutes <= 120;
                  const isPast = shift.startsInMinutes < 0;
                  return (
                    <article key={shift.id} className={`driver-shift-card ${isImminent ? "is-escalado" : ""}`}>
                      <div className="driver-shift-top">
                        <span className="driver-shift-date">{shift.dateLabel}</span>
                        <span className={`driver-shift-badge ${isImminent ? "badge-escalado" : "badge-normal"}`}>
                          {isImminent ? <BellRing size={13} /> : <CheckCircle2 size={13} />}
                          {isImminent ? "ESCALADO" : isPast ? "Encerrada" : "Programada"}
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
                          <span>Horário: <strong>{shift.startTime}</strong></span>
                        </div>
                        <div>
                          <BusFront size={15} />
                          <span>Veículo: <strong>{shift.vehicleNumber}</strong> • Placa: <strong>{shift.vehiclePlate}</strong></span>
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
