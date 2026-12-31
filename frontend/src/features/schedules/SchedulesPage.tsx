import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { BusFront, CalendarDays, Check, KeyRound, Mail, MapPin, Plus, Send, ShieldCheck } from "lucide-react";
import { supabase } from "../../lib/supabase/client";

type DriverOption = { id: string; full_name: string; registration_number: string; status: string };
type VehicleOption = { id: string; vehicle_number: string; plate: string | null };
type SegmentOption = { id: string; origin_label: string; destination_label: string };
type HandoffOption = { id: string; name: string; city: string; state: string };

type ScheduleVersionRow = {
  id: string;
  version_number: number;
  status: "DRAFT" | "APPROVED" | "PUBLISHED" | "SUPERSEDED";
  period_start: string;
  period_end: string;
};

type AssignmentView = {
  id: string;
  service_date: string;
  presentation_at: string;
  start_at: string;
  handoff_location: string | null;
  coverage_status: string;
  schedule_version_id: string;
  drivers: { full_name: string; registration_number: string } | { full_name: string; registration_number: string }[] | null;
  vehicles: { vehicle_number: string; plate: string | null } | { vehicle_number: string; plate: string | null }[] | null;
  operational_segments: { origin_label: string; destination_label: string } | { origin_label: string; destination_label: string }[] | null;
  handoff_points: { name: string; city: string; state: string } | { name: string; city: string; state: string }[] | null;
};

function firstOf<T>(val: T | T[] | null): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function SchedulesPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authOtp, setAuthOtp] = useState("");
  const [authStep, setAuthStep] = useState<"email" | "otp">("email");
  const [authBusy, setAuthBusy] = useState(false);

  const [drivers, setDrivers] = useState<DriverOption[]>([]);
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [segments, setSegments] = useState<SegmentOption[]>([]);
  const [handoffs, setHandoffs] = useState<HandoffOption[]>([]);
  const [versions, setVersions] = useState<ScheduleVersionRow[]>([]);
  const [assignments, setAssignments] = useState<AssignmentView[]>([]);

  const [driverId, setDriverId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [segmentId, setSegmentId] = useState("");
  const [handoffId, setHandoffId] = useState("");
  const [serviceDate, setServiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [presentationTime, setPresentationTime] = useState("13:00");
  const [startTime, setStartTime] = useState("13:30");

  const [newHandoffName, setNewHandoffName] = useState("");
  const [newHandoffCity, setNewHandoffCity] = useState("");
  const [newHandoffState, setNewHandoffState] = useState("MG");
  const [newVehicleNumber, setNewVehicleNumber] = useState("");
  const [newVehiclePlate, setNewVehiclePlate] = useState("");

  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    if (!supabase) return;
    setError("");
    const [dRes, vRes, sRes, hRes, verRes, aRes] = await Promise.all([
      supabase.from("drivers").select("id, full_name, registration_number, status").eq("status", "ACTIVE").order("full_name"),
      supabase.from("vehicles").select("id, vehicle_number, plate").eq("active", true).order("vehicle_number"),
      supabase.from("operational_segments").select("id, origin_label, destination_label").eq("active", true),
      supabase.from("handoff_points").select("id, name, city, state").order("name"),
      supabase.from("schedule_versions").select("id, version_number, status, period_start, period_end").order("created_at", { ascending: false }).limit(5),
      supabase
        .from("assignments")
        .select(`
          id, service_date, presentation_at, start_at, handoff_location, coverage_status, schedule_version_id,
          drivers ( full_name, registration_number ),
          vehicles ( vehicle_number, plate ),
          operational_segments ( origin_label, destination_label ),
          handoff_points ( name, city, state )
        `)
        .order("start_at", { ascending: true }),
    ]);

    if (dRes.error) {
      setError(`Acesso restrito pelo RLS: ${dRes.error.message}`);
      return;
    }

    const dList = (dRes.data ?? []) as DriverOption[];
    const vList = (vRes.data ?? []) as VehicleOption[];
    const sList = (sRes.data ?? []) as SegmentOption[];
    const hList = (hRes.data ?? []) as HandoffOption[];
    setDrivers(dList);
    setVehicles(vList);
    setSegments(sList);
    setHandoffs(hList);
    setVersions((verRes.data ?? []) as ScheduleVersionRow[]);
    setAssignments((aRes.data ?? []) as AssignmentView[]);

    if (!driverId && dList[0]) setDriverId(dList[0].id);
    if (!vehicleId && vList[0]) setVehicleId(vList[0].id);
    if (!segmentId && sList[0]) setSegmentId(sList[0].id);
    if (!handoffId && hList[0]) setHandoffId(hList[0].id);
  }, [driverId, vehicleId, segmentId, handoffId]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) loadData();
  }, [session, loadData]);

  const handleStaffSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !authEmail.trim()) return;
    setAuthBusy(true);
    setError("");
    const { error: err } = await supabase.auth.signInWithOtp({ email: authEmail.trim() });
    setAuthBusy(false);
    if (err) {
      setError(`Erro ao enviar código: ${err.message}`);
      return;
    }
    setAuthStep("otp");
    setFeedback("Código de 6 dígitos enviado para seu e-mail.");
  };

  const handleStaffVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !authEmail.trim() || !authOtp.trim()) return;
    setAuthBusy(true);
    setError("");
    const { error: err } = await supabase.auth.verifyOtp({ email: authEmail.trim(), token: authOtp.trim(), type: "email" });
    setAuthBusy(false);
    if (err) {
      setError(`Código inválido: ${err.message}`);
      return;
    }
    setAuthOtp("");
    setFeedback("Autenticado como Gerente / Aux. Tráfego.");
  };

  const handleAddHandoff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !newHandoffName.trim() || !newHandoffCity.trim()) return;
    setBusy(true);
    setError("");
    const { data, error: err } = await supabase
      .from("handoff_points")
      .insert({ name: newHandoffName.trim(), city: newHandoffCity.trim(), state: newHandoffState.trim().toUpperCase() || "MG" })
      .select("id")
      .single();
    setBusy(false);
    if (err) {
      setError(`Erro ao cadastrar ponto de rendição: ${err.message}`);
      return;
    }
    setNewHandoffName("");
    setNewHandoffCity("");
    if (data?.id) setHandoffId(data.id);
    setFeedback("Local de rendição cadastrado no Supabase.");
    loadData();
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !newVehicleNumber.trim()) return;
    setBusy(true);
    setError("");
    const { data, error: err } = await supabase
      .from("vehicles")
      .insert({ vehicle_number: newVehicleNumber.trim(), plate: newVehiclePlate.trim().toUpperCase() || "A informar", active: true })
      .select("id")
      .single();
    setBusy(false);
    if (err) {
      setError(`Erro ao cadastrar veículo: ${err.message}`);
      return;
    }
    setNewVehicleNumber("");
    setNewVehiclePlate("");
    if (data?.id) setVehicleId(data.id);
    setFeedback("Veículo cadastrado no Supabase.");
    loadData();
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !driverId || !vehicleId || !segmentId) {
      setError("Selecione motorista, veículo e trecho operacional.");
      return;
    }
    setBusy(true);
    setError("");
    setFeedback("");

    let draftVersion = versions.find((v) => v.status === "DRAFT");
    if (!draftVersion) {
      const nextNum = (versions[0]?.version_number ?? 0) + 1;
      const { data: createdVer, error: verErr } = await supabase
        .from("schedule_versions")
        .insert({
          period_start: serviceDate,
          period_end: serviceDate,
          version_number: nextNum,
          status: "DRAFT",
        })
        .select("id, version_number, status, period_start, period_end")
        .single();

      if (verErr || !createdVer) {
        setBusy(false);
        setError(`Erro ao criar rascunho de escala: ${verErr?.message ?? "desconhecido"}`);
        return;
      }
      draftVersion = createdVer as ScheduleVersionRow;
    }

    const selectedHandoff = handoffs.find((h) => h.id === handoffId);
    const presentationIso = new Date(`${serviceDate}T${presentationTime}:00-03:00`).toISOString();
    const startIso = new Date(`${serviceDate}T${startTime}:00-03:00`).toISOString();

    const { error: assignErr } = await supabase.from("assignments").insert({
      schedule_version_id: draftVersion.id,
      driver_id: driverId,
      vehicle_id: vehicleId,
      operational_segment_id: segmentId,
      handoff_point_id: handoffId || null,
      handoff_location: selectedHandoff ? `${selectedHandoff.name} (${selectedHandoff.city}/${selectedHandoff.state})` : "A informar",
      service_date: serviceDate,
      presentation_at: presentationIso,
      start_at: startIso,
      coverage_status: "ASSIGNED",
    });

    setBusy(false);
    if (assignErr) {
      setError(`Erro ao adicionar escala: ${assignErr.message}`);
      return;
    }

    setFeedback("Alocação adicionada ao rascunho (DRAFT). Clique em 'Aprovar e Publicar' para liberar no Portal do Motorista.");
    loadData();
  };

  const handlePublishVersion = async (versionId: string) => {
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: pubErr } = await supabase
      .from("schedule_versions")
      .update({ status: "PUBLISHED", published_at: new Date().toISOString() })
      .eq("id", versionId);
    setBusy(false);
    if (pubErr) {
      setError(`Erro ao publicar escala: ${pubErr.message}`);
      return;
    }
    setFeedback("Escala publicada (PUBLISHED)! O Portal do Motorista recebe a atualização em tempo real.");
    loadData();
  };

  if (!supabase) {
    return <section className="panel empty-catalog"><strong>Supabase não configurado neste ambiente.</strong></section>;
  }

  if (!session) {
    return (
      <>
        <div className="page-heading">
          <div>
            <div className="eyebrow">OPERAÇÃO / PLANEJAMENTO</div>
            <h1>Escalas</h1>
            <p>Autentique-se como Gerente ou Auxiliar de Tráfego para criar e publicar escalas no Supabase.</p>
          </div>
        </div>
        <section className="panel" style={{ maxWidth: 460, padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#176b42", fontWeight: 700 }}>
            <ShieldCheck size={18} /> Acesso operacional (RLS)
          </div>
          {error && <div className="driver-alert driver-alert-error">{error}</div>}
          {feedback && <div className="driver-alert driver-alert-info">{feedback}</div>}
          {authStep === "email" ? (
            <form onSubmit={handleStaffSendOtp} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 600 }}>
                E-mail do Gerente / Aux. Tráfego
                <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="seuemail@exemplo.com" required style={{ padding: 10, borderRadius: 8, border: "1px solid #cad6cf" }} />
              </label>
              <button type="submit" className="button button-primary" disabled={authBusy}>
                <Mail size={16} /> {authBusy ? "Enviando..." : "Receber código por e-mail"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStaffVerifyOtp} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 600 }}>
                Código de 6 dígitos
                <input value={authOtp} onChange={(e) => setAuthOtp(e.target.value)} placeholder="000000" required style={{ padding: 10, borderRadius: 8, border: "1px solid #cad6cf" }} />
              </label>
              <button type="submit" className="button button-primary" disabled={authBusy}>
                <KeyRound size={16} /> {authBusy ? "Validando..." : "Entrar na gestão de escalas"}
              </button>
            </form>
          )}
        </section>
      </>
    );
  }

  const draftVersion = versions.find((v) => v.status === "DRAFT");

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">OPERAÇÃO / PLANEJAMENTO REAL (SUPABASE)</div>
          <h1>Escalas e Locais de Rendição</h1>
          <p>Crie alocações em rascunho (DRAFT) e publique (PUBLISHED) para o Portal do Motorista em tempo real.</p>
        </div>
        {draftVersion && (
          <button type="button" className="button button-primary" disabled={busy} onClick={() => handlePublishVersion(draftVersion.id)}>
            <Send size={16} /> Aprovar e Publicar (v{draftVersion.version_number})
          </button>
        )}
      </div>

      {error && <div className="driver-alert driver-alert-error">{error}</div>}
      {feedback && <div className="driver-alert driver-alert-info"><Check size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />{feedback}</div>}

      <section className="panel" style={{ padding: 20, marginBottom: 18 }}>
        <h2 style={{ marginTop: 0, marginBottom: 14 }}>Nova alocação de escala</h2>
        <form onSubmit={handleCreateAssignment} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem", fontWeight: 600 }}>
            Motorista
            <select value={driverId} onChange={(e) => setDriverId(e.target.value)} required style={{ padding: 9, borderRadius: 8, border: "1px solid #cad6cf" }}>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name} ({d.registration_number})</option>)}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem", fontWeight: 600 }}>
            Veículo (Ônibus / Placa)
            <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} required style={{ padding: 9, borderRadius: 8, border: "1px solid #cad6cf" }}>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.vehicle_number} • {v.plate || "A informar"}</option>)}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem", fontWeight: 600 }}>
            Trecho operacional
            <select value={segmentId} onChange={(e) => setSegmentId(e.target.value)} required style={{ padding: 9, borderRadius: 8, border: "1px solid #cad6cf" }}>
              {segments.map((s) => <option key={s.id} value={s.id}>{s.origin_label} x {s.destination_label}</option>)}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem", fontWeight: 600 }}>
            Local de rendição
            <select value={handoffId} onChange={(e) => setHandoffId(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid #cad6cf" }}>
              {handoffs.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.city}/{h.state})</option>)}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem", fontWeight: 600 }}>
            Data
            <input type="date" value={serviceDate} onChange={(e) => setServiceDate(e.target.value)} required style={{ padding: 9, borderRadius: 8, border: "1px solid #cad6cf" }} />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem", fontWeight: 600 }}>
            Apresentação
            <input type="time" value={presentationTime} onChange={(e) => setPresentationTime(e.target.value)} required style={{ padding: 9, borderRadius: 8, border: "1px solid #cad6cf" }} />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem", fontWeight: 600 }}>
            Horário da saída
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required style={{ padding: 9, borderRadius: 8, border: "1px solid #cad6cf" }} />
          </label>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button type="submit" className="button button-primary" disabled={busy} style={{ width: "100%" }}>
              <Plus size={16} /> Adicionar ao rascunho
            </button>
          </div>
        </form>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 18 }}>
        <section className="panel" style={{ padding: 18 }}>
          <h3 style={{ marginTop: 0, display: "flex", alignItems: "center", gap: 6 }}><MapPin size={16} /> Novo local de rendição</h3>
          <form onSubmit={handleAddHandoff} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <input value={newHandoffName} onChange={(e) => setNewHandoffName(e.target.value)} placeholder="Ex.: Terminal Caratinga" required style={{ flex: 2, minWidth: 140, padding: 8, borderRadius: 8, border: "1px solid #cad6cf" }} />
            <input value={newHandoffCity} onChange={(e) => setNewHandoffCity(e.target.value)} placeholder="Cidade" required style={{ flex: 1, minWidth: 100, padding: 8, borderRadius: 8, border: "1px solid #cad6cf" }} />
            <input value={newHandoffState} onChange={(e) => setNewHandoffState(e.target.value)} placeholder="UF" maxLength={2} style={{ width: 52, padding: 8, borderRadius: 8, border: "1px solid #cad6cf" }} />
            <button type="submit" className="button button-outline button-small" disabled={busy}><Plus size={14} /> Salvar</button>
          </form>
        </section>

        <section className="panel" style={{ padding: 18 }}>
          <h3 style={{ marginTop: 0, display: "flex", alignItems: "center", gap: 6 }}><BusFront size={16} /> Novo veículo (Ônibus)</h3>
          <form onSubmit={handleAddVehicle} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <input value={newVehicleNumber} onChange={(e) => setNewVehicleNumber(e.target.value)} placeholder="Número (ex.: 217260)" required style={{ flex: 1, minWidth: 120, padding: 8, borderRadius: 8, border: "1px solid #cad6cf" }} />
            <input value={newVehiclePlate} onChange={(e) => setNewVehiclePlate(e.target.value)} placeholder="Placa (ex.: ABC1D23)" style={{ flex: 1, minWidth: 120, padding: 8, borderRadius: 8, border: "1px solid #cad6cf" }} />
            <button type="submit" className="button button-outline button-small" disabled={busy}><Plus size={14} /> Salvar</button>
          </form>
        </section>
      </div>

      <section className="panel table-panel">
        <div className="table-toolbar">
          <div>
            <h2>Alocações no Supabase</h2>
            <p>{assignments.length} registro(s) salvo(s) no banco.</p>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>MOTORISTA</th><th>TRECHO</th><th>DATA / HORÁRIO</th><th>VEÍCULO / PLACA</th><th>RENDIÇÃO</th><th>VERSÃO</th></tr>
            </thead>
            <tbody>
              {assignments.map((a) => {
                const drv = firstOf(a.drivers);
                const veh = firstOf(a.vehicles);
                const seg = firstOf(a.operational_segments);
                const hp = firstOf(a.handoff_points);
                const ver = versions.find((v) => v.id === a.schedule_version_id);
                return (
                  <tr key={a.id}>
                    <td><strong>{drv?.full_name ?? "—"}</strong> <span className="mono">({drv?.registration_number ?? "—"})</span></td>
                    <td>{seg ? `${seg.origin_label} x ${seg.destination_label}` : "—"}</td>
                    <td className="mono">{a.service_date} · {fmtTime(a.start_at)}</td>
                    <td className="mono">{veh?.vehicle_number ?? "—"} • {veh?.plate ?? "A informar"}</td>
                    <td>{hp ? `${hp.name} (${hp.city}/${hp.state})` : (a.handoff_location ?? "—")}</td>
                    <td>
                      <span className={`status-pill ${ver?.status === "PUBLISHED" ? "status-active" : "status-inactive"}`}>
                        <i />{ver?.status ?? "PUBLISHED"}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {assignments.length === 0 && (
                <tr><td colSpan={6}><div className="no-results"><CalendarDays size={16} /> Nenhuma alocação cadastrada no banco ainda.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
