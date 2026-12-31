import { useMemo, useState } from "react";
import { BusFront, ChevronLeft, ChevronRight, Clock3, Filter, MapPin, Route, Search } from "lucide-react";
import anttLinesData from "../../data/anttLines2026.json";

export type AnttLine = {
  code: string;
  route: string;
  origin: string;
  destination: string;
  classes: string;
  scheduleCount: number;
  comparison2022: string;
  legacyCodes: string;
};

const anttLines = anttLinesData as AnttLine[];
const PAGE_SIZE = 25;

export function RoutesPage() {
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("Todas");
  const [page, setPage] = useState(1);

  const distinctRoutesCount = useMemo(() => new Set(anttLines.map((item) => item.route)).size, []);
  const totalSchedulesCount = useMemo(
    () => anttLines.reduce((acc, item) => acc + item.scheduleCount, 0),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return anttLines.filter((line) => {
      const matchesClass =
        classFilter === "Todas" || line.classes.toLowerCase().includes(classFilter.toLowerCase());
      if (!matchesClass) return false;
      if (!q) return true;
      return (
        line.code.toLowerCase().includes(q) ||
        line.route.toLowerCase().includes(q) ||
        line.origin.toLowerCase().includes(q) ||
        line.destination.toLowerCase().includes(q) ||
        line.legacyCodes.toLowerCase().includes(q)
      );
    });
  }, [query, classFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">CADASTROS / CATÁLOGO NACIONAL</div>
          <h1>Linhas e rotas</h1>
          <p>Catálogo oficial de linhas comerciais ANTT 2026 (atualizado em 23/12/2026).</p>
        </div>
      </div>

      <div className="mini-stats">
        <div>
          <span>Prefixos ANTT 2026</span>
          <strong>{anttLines.length}</strong>
        </div>
        <div>
          <span>Trajetos distintos</span>
          <strong>{distinctRoutesCount}</strong>
        </div>
        <div>
          <span>Registros de horários</span>
          <strong>{totalSchedulesCount}</strong>
        </div>
        <div>
          <span>Unidade inicial</span>
          <strong>Realeza–MG</strong>
        </div>
      </div>

      <div className="info-banner">
        <BusFront size={19} />
        <div>
          <strong>Catálogo nacional carregado ({anttLines.length} linhas ANTT 2026)</strong>
          <span>
            Fonte oficial: Quadro de Horários ANTT (23/12/2026). Trechos operacionais, pontos de rendição e veículos por partida são vinculados na montagem de escalas.
          </span>
        </div>
      </div>

      <section className="panel table-panel">
        <div className="table-toolbar">
          <div>
            <h2>Linhas comerciais ANTT 2026</h2>
            <p>
              Exibindo {filtered.length} de {anttLines.length} prefixos cadastrados.
            </p>
          </div>
          <div className="table-tools">
            <div className="search-box">
              <Search size={16} />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Buscar prefixo, cidade ou UF"
              />
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Filter size={15} />
              <select
                aria-label="Filtrar por classe de conforto"
                value={classFilter}
                onChange={(event) => {
                  setClassFilter(event.target.value);
                  setPage(1);
                }}
                style={{
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #d5dfd9",
                  background: "#ffffff",
                  fontSize: "0.86rem",
                  color: "#173b2d",
                  fontWeight: 600,
                }}
              >
                <option value="Todas">Todas as classes</option>
                <option value="Básica">Básica</option>
                <option value="Executiva">Executiva</option>
                <option value="Leito">Leito</option>
                <option value="Semi-Leito">Semi-Leito</option>
              </select>
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>PREFIXO ANTT</th>
                <th>TRAJETO (ORIGEM — DESTINO)</th>
                <th>CLASSES DE CONFORTO</th>
                <th>HORÁRIOS</th>
                <th>PREFIXO ANTERIOR</th>
                <th>SITUAÇÃO</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((line) => (
                <tr key={line.code}>
                  <td className="mono">
                    <strong>{line.code}</strong>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Route size={15} style={{ color: "#176b42", flexShrink: 0 }} />
                      <div>
                        <strong>{line.route}</strong>
                        <div style={{ fontSize: "0.76rem", color: "#5c7065", display: "flex", alignItems: "center", gap: 4 }}>
                          <MapPin size={12} /> {line.origin} → {line.destination || "Itinerário completo"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{line.classes || "—"}</td>
                  <td className="mono">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <Clock3 size={14} style={{ color: "#176b42" }} /> {line.scheduleCount}
                    </span>
                  </td>
                  <td className="mono" style={{ fontSize: "0.78rem", color: "#5c7065" }}>
                    {line.legacyCodes || "—"}
                  </td>
                  <td>
                    <span className="status-pill status-active">
                      <i />
                      Ativa
                    </span>
                  </td>
                </tr>
              ))}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="no-results">Nenhuma linha encontrada para os filtros informados.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>
            Página {safePage} de {totalPages} ({filtered.length} linha(s))
          </span>
          <div style={{ display: "inline-flex", gap: 8 }}>
            <button
              type="button"
              className="button button-outline button-small"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={15} /> Anterior
            </button>
            <button
              type="button"
              className="button button-outline button-small"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Próxima <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
