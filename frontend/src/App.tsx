import { useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight,
  Bell, BusFront, CalendarDays, CalendarOff, Check, ChevronDown,
  ChevronLeft, ChevronRight, Clock3, Download, FileBarChart2, Filter,
  LayoutDashboard, Menu, MoreHorizontal, Plus, Search, Settings,
  ShieldCheck, SlidersHorizontal, Users, X, Route, MapPin, UserRound,
  Wallet, Zap
} from "lucide-react";

type Page = "Dashboard" | "Motoristas" | "Linhas e rotas" | "Escalas" | "Folgas" | "Banco de horas" | "Relatórios" | "Configurações";
type Driver = { id: number; registration: string; name: string; status: "Ativo" | "Inativo"; base: string; hours: string };

const initialDrivers: Driver[] = [
  { id: 1, registration: "00421", name: "Carlos Henrique", status: "Ativo", base: "Realeza", hours: "+08h 20m" },
  { id: 2, registration: "00438", name: "Marcos Antônio", status: "Ativo", base: "Realeza", hours: "-02h 10m" },
  { id: 3, registration: "00452", name: "Roberto Silva", status: "Ativo", base: "Realeza", hours: "+04h 35m" },
  { id: 4, registration: "00467", name: "André Luiz", status: "Ativo", base: "Realeza", hours: "+01h 15m" },
  { id: 5, registration: "00479", name: "Paulo Sérgio", status: "Inativo", base: "Realeza", hours: "+12h 00m" },
];

const navigation: { label: Page; icon: typeof LayoutDashboard; section: string }[] = [
  { label: "Dashboard", icon: LayoutDashboard, section: "VISÃO GERAL" },
  { label: "Motoristas", icon: Users, section: "OPERAÇÃO" },
  { label: "Linhas e rotas", icon: Route, section: "OPERAÇÃO" },
  { label: "Escalas", icon: CalendarDays, section: "OPERAÇÃO" },
  { label: "Folgas", icon: CalendarOff, section: "OPERAÇÃO" },
  { label: "Banco de horas", icon: Clock3, section: "CONTROLE" },
  { label: "Relatórios", icon: FileBarChart2, section: "CONTROLE" },
  { label: "Configurações", icon: Settings, section: "SISTEMA" },
];

function App() {
  const [page, setPage] = useState<Page>("Dashboard");
  const [drivers, setDrivers] = useState(initialDrivers);
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRegistration, setNewRegistration] = useState("");
  const [notice, setNotice] = useState("");

  const filteredDrivers = useMemo(() => drivers.filter((driver) =>
    driver.name.toLowerCase().includes(query.toLowerCase()) ||
    driver.registration.includes(query)
  ), [drivers, query]);

  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  };

  const addDriver = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newName.trim() || !newRegistration.trim()) return;
    if (drivers.some((driver) => driver.registration === newRegistration.trim())) {
      notify("Esta matrícula já está cadastrada.");
      return;
    }
    setDrivers((current) => [...current, {
      id: Math.max(0, ...current.map((driver) => driver.id)) + 1,
      registration: newRegistration.trim(),
      name: newName.trim(),
      status: "Ativo",
      base: "Realeza",
      hours: "00h 00m",
    }]);
    setNewName("");
    setNewRegistration("");
    setShowModal(false);
    notify("Motorista adicionado à demonstração.");
  };

  const toggleDriver = (id: number) => {
    setDrivers((current) => current.map((driver) => driver.id === id
      ? { ...driver, status: driver.status === "Ativo" ? "Inativo" : "Ativo" }
      : driver));
    notify("Situação atualizada na demonstração.");
  };

  const activeDrivers = drivers.filter((driver) => driver.status === "Ativo").length;

  return (
    <div className="app-shell">
      {mobileNav && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Route size={22} strokeWidth={2.4} /></div>
          <div><div className="brand-name">JardinAi <span>40</span></div><div className="brand-caption">GESTÃO OPERACIONAL</div></div>
          <button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Fechar menu"><X size={18}/></button>
        </div>
        <div className="sidebar-rule" />
        <div className="nav-list">
          {navigation.map((item, index) => {
            const previous = navigation[index - 1];
            const Icon = item.icon;
            return <div key={item.label}>
              {item.section !== previous?.section && <div className="nav-section">{item.section}</div>}
              <button className={`nav-item ${page === item.label ? "active" : ""}`} onClick={() => { setPage(item.label); setMobileNav(false); setQuery(""); }}>
                <Icon size={18} strokeWidth={1.9}/><span>{item.label}</span>
                {item.label === "Escalas" && <span className="nav-count">12</span>}
              </button>
            </div>;
          })}
        </div>
        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon"><ShieldCheck size={17}/></div>
            <div><strong>Ambiente de desenvolvimento</strong><span>Dados demonstrativos</span></div>
          </div>
          <div className="profile">
            <div className="avatar">AD</div>
            <div className="profile-copy"><strong>Administrador</strong><span>Gestão da operação</span></div>
            <MoreHorizontal size={19} className="muted-icon"/>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Abrir menu"><Menu size={21}/></button>
            <div className="breadcrumb">JardinAi 40 <ChevronRight size={14}/> <strong>{page}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="environment"><span/> AMBIENTE LOCAL</div>
            <button className="icon-button notification-button" aria-label="Notificações" onClick={() => notify("Nenhuma notificação nova.")}><Bell size={18}/><i/></button>
            <div className="topbar-divider"/>
            <div className="user-mini"><div className="avatar small">AD</div><ChevronDown size={15}/></div>
          </div>
        </header>

        <div className="page-content">
          {page === "Dashboard" && <Dashboard activeDrivers={activeDrivers} totalDrivers={drivers.length} onNavigate={setPage} />}
          {page === "Motoristas" && <DriversPage drivers={filteredDrivers} query={query} setQuery={setQuery} onAdd={() => setShowModal(true)} onToggle={toggleDriver} />}
          {page === "Linhas e rotas" && <RoutesPage />}
          {page === "Escalas" && <SchedulesPage />}
          {page === "Folgas" && <SimplePage title="Folgas" description="Organize as folgas individuais e coletivas da operação." icon={<CalendarOff size={22}/>} />}
          {page === "Banco de horas" && <SimplePage title="Banco de horas" description="Acompanhe créditos, débitos e saldos de jornada dos motoristas." icon={<Clock3 size={22}/>} />}
          {page === "Relatórios" && <SimplePage title="Relatórios" description="Indicadores e documentos da operação estarão disponíveis aqui." icon={<FileBarChart2 size={22}/>} />}
          {page === "Configurações" && <SimplePage title="Configurações" description="Preferências do sistema, integrações e regras operacionais." icon={<Settings size={22}/>} />}
        </div>
        <footer className="footer"><span>JardinAi 40 <span className="footer-dot">•</span> Versão inicial 0.1.0</span><span>Gestão inteligente de escalas</span></footer>
      </main>

      {showModal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowModal(false); }}>
        <form className="modal" onSubmit={addDriver}>
          <div className="modal-heading"><div><span className="eyebrow">CADASTRO</span><h2>Novo motorista</h2><p>Informe os dados básicos para adicionar à operação.</p></div><button type="button" className="icon-button" onClick={() => setShowModal(false)}><X size={19}/></button></div>
          <label>Nome completo<input value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Ex.: João da Silva" autoFocus required /></label>
          <label>Matrícula única<input value={newRegistration} onChange={(event) => setNewRegistration(event.target.value)} placeholder="Ex.: 00501" required /></label>
          <div className="modal-note"><ShieldCheck size={16}/> A matrícula identifica o motorista e não poderá ser reutilizada.</div>
          <div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setShowModal(false)}>Cancelar</button><button type="submit" className="button button-primary"><Plus size={16}/> Adicionar motorista</button></div>
        </form>
      </div>}
      {notice && <div className="toast"><Check size={17}/>{notice}</div>}
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Dashboard({ activeDrivers, totalDrivers, onNavigate }: { activeDrivers: number; totalDrivers: number; onNavigate: (page: Page) => void }) {
  return <>
    <PageHeading eyebrow="TERÇA-FEIRA, 29 DE DEZEMBRO" title="Visão geral" description="Acompanhe os principais indicadores da operação." action={<button className="button button-outline" onClick={() => onNavigate("Escalas")}><CalendarDays size={16}/> Ver escalas</button>} />
    <div className="welcome-strip"><div className="welcome-symbol"><Activity size={21}/></div><div><strong>Central de operações</strong><span>Unidade inicial: Realeza · MG</span></div><div className="welcome-status"><span/> Sistema em desenvolvimento</div></div>
    <div className="section-title-row"><h2>Indicadores da operação</h2><span>VISÃO GERAL</span></div>
    <div className="stats-grid">
      <StatCard label="Motoristas ativos" value={String(activeDrivers)} helper={`${totalDrivers} cadastrados no total`} icon={<Users size={19}/>} trend="Operação" />
      <StatCard label="Linhas cadastradas" value="—" helper="Aguardando importação" icon={<Route size={19}/>} trend="Catálogo" />
      <StatCard label="Jornadas programadas" value="—" helper="Nenhuma escala publicada" icon={<CalendarDays size={19}/>} trend="Agenda" />
      <StatCard label="Rotas descobertas" value="—" helper="Aguardando dados operacionais" icon={<AlertTriangle size={19}/>} trend="Atenção" warning />
    </div>
    <div className="dashboard-grid">
      <section className="panel schedule-panel">
        <div className="panel-heading"><div><h2>Programação operacional</h2><p>Resumo das próximas jornadas</p></div><button className="text-button" onClick={() => onNavigate("Escalas")}>Ver escalas <ArrowRight size={15}/></button></div>
        <div className="empty-state"><div className="empty-icon"><CalendarDays size={24}/></div><strong>Nenhuma jornada cadastrada</strong><span>As jornadas e alocações aparecerão aqui após o cadastro.</span><button className="button button-primary button-small" onClick={() => onNavigate("Escalas")}><Plus size={15}/> Acessar escalas</button></div>
      </section>
      <section className="panel attention-panel">
        <div className="panel-heading"><div><h2>Pontos de atenção</h2><p>Alertas que exigem acompanhamento</p></div><span className="panel-icon"><Zap size={17}/></span></div>
        <div className="attention-empty"><div className="attention-check"><Check size={18}/></div><div><strong>Sem alertas operacionais</strong><span>Os alertas de cobertura serão calculados quando as escalas estiverem cadastradas.</span></div></div>
        <div className="panel-footnote">O motor de sugestões será integrado em uma próxima etapa.</div>
      </section>
    </div>
    <section className="panel quick-panel"><div className="panel-heading"><div><h2>Acesso rápido</h2><p>Principais áreas de gerenciamento</p></div></div><div className="quick-actions">
      <QuickAction icon={<Users size={19}/>} title="Motoristas" detail="Gerenciar cadastros" onClick={() => onNavigate("Motoristas")}/>
      <QuickAction icon={<Route size={19}/>} title="Linhas e rotas" detail="Consultar catálogo" onClick={() => onNavigate("Linhas e rotas")}/>
      <QuickAction icon={<CalendarDays size={19}/>} title="Escalas" detail="Organizar jornadas" onClick={() => onNavigate("Escalas")}/>
      <QuickAction icon={<Clock3 size={19}/>} title="Banco de horas" detail="Consultar saldos" onClick={() => onNavigate("Banco de horas")}/>
    </div></section>
  </>;
}

function StatCard({ label, value, helper, icon, trend, warning = false }: { label: string; value: string; helper: string; icon: React.ReactNode; trend: string; warning?: boolean }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${warning ? "warning" : ""}`}>{icon}</div></div><div className="stat-value">{value}</div><div className="stat-bottom"><span>{helper}</span><span className="stat-tag">{trend}</span></div></div>;
}

function QuickAction({ icon, title, detail, onClick }: { icon: React.ReactNode; title: string; detail: string; onClick: () => void }) {
  return <button className="quick-action" onClick={onClick}><span className="quick-icon">{icon}</span><span className="quick-copy"><strong>{title}</strong><small>{detail}</small></span><ArrowRight size={16} className="quick-arrow"/></button>;
}

function DriversPage({ drivers, query, setQuery, onAdd, onToggle }: { drivers: Driver[]; query: string; setQuery: (value: string) => void; onAdd: () => void; onToggle: (id: number) => void }) {
  const active = drivers.filter((driver) => driver.status === "Ativo").length;
  return <>
    <PageHeading eyebrow="CADASTROS / OPERAÇÃO" title="Motoristas" description="Gerencie os profissionais vinculados à operação." action={<button className="button button-primary" onClick={onAdd}><Plus size={17}/> Novo motorista</button>} />
    <div className="mini-stats"><div><span>Total nesta visualização</span><strong>{drivers.length}</strong></div><div><span>Ativos</span><strong>{active}</strong></div><div><span>Inativos</span><strong>{drivers.length - active}</strong></div><div><span>Identificador</span><strong>Matrícula única</strong></div></div>
    <section className="panel table-panel">
      <div className="table-toolbar"><div><h2>Cadastro de motoristas</h2><p>Dados demonstrativos para validação da interface.</p></div><div className="table-tools"><div className="search-box"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar nome ou matrícula"/></div><button className="button button-outline button-small"><Filter size={15}/> Filtros</button></div></div>
      <div className="table-scroll"><table><thead><tr><th>MOTORISTA</th><th>MATRÍCULA</th><th>UNIDADE</th><th>BANCO DE HORAS</th><th>SITUAÇÃO</th><th></th></tr></thead><tbody>
        {drivers.map((driver) => <tr key={driver.id}><td><div className="driver-cell"><div className="avatar table-avatar">{driver.name.split(" ").map((part) => part[0]).slice(0,2).join("")}</div><strong>{driver.name}</strong></div></td><td className="mono">{driver.registration}</td><td><span className="location-cell"><MapPin size={14}/> {driver.base}</span></td><td className={driver.hours.startsWith("-") ? "negative-hours" : "positive-hours"}>{driver.hours}</td><td><span className={`status-pill ${driver.status === "Ativo" ? "status-active" : "status-inactive"}`}><i/>{driver.status}</span></td><td><button className="row-action" title={driver.status === "Ativo" ? "Desativar motorista" : "Reativar motorista"} onClick={() => onToggle(driver.id)}><MoreHorizontal size={19}/></button></td></tr>)}
        {drivers.length === 0 && <tr><td colSpan={6}><div className="no-results">Nenhum motorista encontrado.</div></td></tr>}
      </tbody></table></div>
      <div className="table-footer"><span>Exibindo {drivers.length} registro(s)</span><span>O histórico de motoristas inativos será preservado.</span></div>
    </section>
  </>;
}

function RoutesPage() {
  return <>
    <PageHeading eyebrow="CADASTROS / OPERAÇÃO" title="Linhas e rotas" description="Catálogo de linhas comerciais, trechos e pontos de rendição." action={<button className="button button-primary" onClick={() => window.alert("Cadastro de linhas será implementado na próxima etapa.")}><Plus size={17}/> Nova linha</button>} />
    <div className="info-banner"><BusFront size={19}/><div><strong>Catálogo nacional de linhas</strong><span>A estrutura permitirá cadastrar linhas de todo o Brasil, mantendo Realeza–MG como unidade inicial de operação.</span></div></div>
    <div className="route-cards"><div className="panel route-placeholder"><div className="route-card-icon"><Route size={21}/></div><span className="eyebrow">LINHAS COMERCIAIS</span><strong>Cadastro de linhas</strong><p>Origem, destino, prefixo, itinerário e situação da linha.</p></div><div className="panel route-placeholder"><div className="route-card-icon"><MapPin size={21}/></div><span className="eyebrow">TRECHOS OPERACIONAIS</span><strong>Trechos e rendições</strong><p>Segmentos percorridos por diferentes motoristas e pontos de troca.</p></div><div className="panel route-placeholder"><div className="route-card-icon"><Clock3 size={21}/></div><span className="eyebrow">HORÁRIOS</span><strong>Jornadas e partidas</strong><p>Horários previstos, dias de operação e duração estimada.</p></div></div>
    <section className="panel empty-catalog"><div className="empty-icon"><Route size={24}/></div><strong>Nenhuma linha importada</strong><span>O catálogo será preenchido por cadastro manual ou importação validada de dados.</span><button className="button button-outline button-small"><Download size={15}/> Preparar importação Excel</button></section>
  </>;
}

function SchedulesPage() {
  return <>
    <PageHeading eyebrow="OPERAÇÃO / PLANEJAMENTO" title="Escalas" description="Organize jornadas, alocações e cobertura das linhas." action={<button className="button button-primary" onClick={() => window.alert("O construtor de escalas será desenvolvido na próxima etapa.")}><Plus size={17}/> Nova escala</button>} />
    <div className="schedule-filters"><button className="date-switch"><ChevronLeft size={16}/> Dezembro 2026 <ChevronRight size={16}/></button><div className="filter-label"><SlidersHorizontal size={15}/> Visualização mensal</div></div>
    <section className="panel empty-catalog schedule-empty"><div className="empty-icon"><CalendarDays size={24}/></div><strong>Planejamento ainda não iniciado</strong><span>Cadastre linhas, trechos e jornadas para começar a montar as escalas.</span><div className="empty-hint"><Check size={15}/> Motoristas e matrículas terão vínculo permanente com o histórico.</div></section>
  </>;
}

function SimplePage({ title, description, icon }: { title: string; description: string; icon: React.ReactNode }) {
  return <><PageHeading eyebrow="GESTÃO OPERACIONAL" title={title} description={description}/><section className="panel empty-catalog simple-empty"><div className="empty-icon">{icon}</div><strong>Módulo preparado para desenvolvimento</strong><span>Esta área faz parte da arquitetura do JardinAi 40 e será implementada nas próximas etapas.</span></section></>;
}

export default App;