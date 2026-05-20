import { useAuth } from '../context/AuthContext';
import { useTickets } from '../hooks/useTickets';
import type { TicketStatus, Priority } from '../types/ticket';
import '../styles/TicketsPage.css';

// ── Metadatos visuales ─────────────────────────────────────────────────────
const STATUS_META: Record<TicketStatus, { label: string; cls: string }> = {
  ABIERTO:    { label: 'Abierto',     cls: 'status-abierto'   },
  EN_PROCESO: { label: 'En proceso',  cls: 'status-en-proceso'},
  PENDIENTE:  { label: 'Pendiente',   cls: 'status-pendiente' },
  RESUELTO:   { label: 'Resuelto',    cls: 'status-resuelto'  },
  CERRADO:    { label: 'Cerrado',     cls: 'status-cerrado'   },
};

const PRIORITY_META: Record<Priority, { label: string; cls: string; icon: string }> = {
  BAJA:    { label: 'Baja',    cls: 'prio-baja',    icon: '▽' },
  MEDIA:   { label: 'Media',   cls: 'prio-media',   icon: '◇' },
  ALTA:    { label: 'Alta',    cls: 'prio-alta',    icon: '△' },
  CRITICA: { label: 'Crítica', cls: 'prio-critica', icon: '▲' },
};

// ── Helpers ────────────────────────────────────────────────────────────────
function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso));
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');
}

// ── Componente principal ───────────────────────────────────────────────────
export default function TicketsPage() {
  const { user } = useAuth();
  const {
    tickets, totalSinFiltro, loading, error,
    filters, stats, updateFilter, resetFilters, refresh,
  } = useTickets();

  const isAdminOrTech = user?.role === 'ADMIN' || user?.role === 'TECNICO';
  const isAdmin = user?.role === 'ADMIN';
  const hasActiveFilters =
    filters.search !== '' || filters.status !== '' || filters.prioridad !== '';

  return (
    <div className="tk-page">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="tk-header">
        <div className="tk-header-left">
          <h1>Tickets</h1>
          <span className="tk-total-badge">{totalSinFiltro}</span>
        </div>
        <button className="tk-btn-primary" disabled>
          + Nuevo ticket
        </button>
      </header>

      {/* ── Stats cards ─────────────────────────────────────────────────── */}
      <section className="tk-stats">
        <div className="tk-stat-card" onClick={() => updateFilter('status', 'ABIERTO')}
          data-active={filters.status === 'ABIERTO'}>
          <span className="tk-stat-dot dot-abierto" />
          <div>
            <span className="tk-stat-num">{stats.abiertos}</span>
            <span className="tk-stat-lbl">Abiertos</span>
          </div>
        </div>
        <div className="tk-stat-card" onClick={() => updateFilter('status', 'EN_PROCESO')}
          data-active={filters.status === 'EN_PROCESO'}>
          <span className="tk-stat-dot dot-en-proceso" />
          <div>
            <span className="tk-stat-num">{stats.enProceso}</span>
            <span className="tk-stat-lbl">En proceso</span>
          </div>
        </div>
        <div className="tk-stat-card" onClick={() => updateFilter('status', 'PENDIENTE')}
          data-active={filters.status === 'PENDIENTE'}>
          <span className="tk-stat-dot dot-pendiente" />
          <div>
            <span className="tk-stat-num">{stats.pendientes}</span>
            <span className="tk-stat-lbl">Pendientes</span>
          </div>
        </div>
        <div className="tk-stat-card" onClick={() => updateFilter('status', 'RESUELTO')}
          data-active={filters.status === 'RESUELTO'}>
          <span className="tk-stat-dot dot-resuelto" />
          <div>
            <span className="tk-stat-num">{stats.resueltos}</span>
            <span className="tk-stat-lbl">Resueltos</span>
          </div>
        </div>
        <div className="tk-stat-card tk-stat-card--alert"
          onClick={() => updateFilter('prioridad', 'CRITICA')}
          data-active={filters.prioridad === 'CRITICA'}>
          <span className="tk-stat-dot dot-critica" />
          <div>
            <span className="tk-stat-num">{stats.criticos}</span>
            <span className="tk-stat-lbl">Críticos</span>
          </div>
        </div>
      </section>

      {/* ── Barra de filtros ─────────────────────────────────────────────── */}
      <section className="tk-filters">
        {/* Búsqueda */}
        <div className="tk-search-wrap">
          <span className="tk-search-icon">⌕</span>
          <input
            className="tk-search"
            type="text"
            placeholder="Buscar por título, usuario o categoría…"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
          />
          {filters.search && (
            <button className="tk-clear-btn" onClick={() => updateFilter('search', '')}>✕</button>
          )}
        </div>

        {/* Estado */}
        <select
          className="tk-select"
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value as TicketStatus | '')}
        >
          <option value="">Todos los estados</option>
          {Object.entries(STATUS_META).map(([val, m]) => (
            <option key={val} value={val}>{m.label}</option>
          ))}
        </select>

        {/* Prioridad */}
        <select
          className="tk-select"
          value={filters.prioridad}
          onChange={(e) => updateFilter('prioridad', e.target.value as Priority | '')}
        >
          <option value="">Todas las prioridades</option>
          {Object.entries(PRIORITY_META).map(([val, m]) => (
            <option key={val} value={val}>{m.label}</option>
          ))}
        </select>

        {/* Vista (solo admin/técnico) */}
        {isAdminOrTech && (
          <div className="tk-vista-tabs">
            <button
              className={`tk-vista-tab ${filters.vista === 'todos' ? 'active' : ''}`}
              onClick={() => updateFilter('vista', 'todos')}
            >Todos</button>
            <button
              className={`tk-vista-tab ${filters.vista === 'mis-tickets' ? 'active' : ''}`}
              onClick={() => updateFilter('vista', 'mis-tickets')}
            >Mis tickets</button>
            {isAdmin && (
              <button
                className={`tk-vista-tab ${filters.vista === 'sin-asignar' ? 'active' : ''}`}
                onClick={() => updateFilter('vista', 'sin-asignar')}
              >Sin asignar</button>
            )}
          </div>
        )}

        {/* Resetear filtros */}
        {hasActiveFilters && (
          <button className="tk-reset-btn" onClick={resetFilters}>
            ↺ Limpiar
          </button>
        )}

        {/* Refresh */}
        <button className="tk-refresh-btn" onClick={refresh} title="Actualizar">
          ⟳
        </button>
      </section>

      {/* ── Resultados activos ───────────────────────────────────────────── */}
      {hasActiveFilters && (
        <div className="tk-result-info">
          Mostrando <strong>{tickets.length}</strong> de <strong>{totalSinFiltro}</strong> tickets
        </div>
      )}

      {/* ── Estado: error ────────────────────────────────────────────────── */}
      {error && (
        <div className="tk-error-banner">
          <span>!</span> {error}
          <button onClick={refresh}>Reintentar</button>
        </div>
      )}

      {/* ── Estado: cargando ─────────────────────────────────────────────── */}
      {loading && (
        <div className="tk-loading">
          <div className="tk-skeleton-table">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="tk-skeleton-row" style={{ opacity: 1 - i * 0.12 }} />
            ))}
          </div>
        </div>
      )}

      {/* ── Estado: vacío ────────────────────────────────────────────────── */}
      {!loading && !error && tickets.length === 0 && (
        <div className="tk-empty">
          <span className="tk-empty-icon">◈</span>
          <h3>Sin resultados</h3>
          <p>
            {hasActiveFilters
              ? 'Ningún ticket coincide con los filtros aplicados.'
              : 'No hay tickets disponibles para este usuario.'}
          </p>
          {hasActiveFilters && (
            <button className="tk-btn-secondary" onClick={resetFilters}>Limpiar filtros</button>
          )}
        </div>
      )}

      {/* ── Tabla ────────────────────────────────────────────────────────── */}
      {!loading && !error && tickets.length > 0 && (
        <div className="tk-table-wrap">
          <table className="tk-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Título</th>
                <th>Estado</th>
                <th>Prioridad</th>
                <th>Categoría</th>
                <th>Creado por</th>
                <th>Asignado a</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => {
                const s = STATUS_META[ticket.status];
                const p = PRIORITY_META[ticket.prioridad];
                return (
                  <tr key={ticket.id} className="tk-row">
                    {/* ID */}
                    <td>
                      <span className="tk-id">#{ticket.id}</span>
                    </td>

                    {/* Título */}
                    <td>
                      <div className="tk-titulo">{ticket.titulo}</div>
                      {ticket.descripcion && (
                        <div className="tk-descripcion" title={ticket.descripcion}>
                          {ticket.descripcion.length > 60
                            ? ticket.descripcion.slice(0, 60) + '…'
                            : ticket.descripcion}
                        </div>
                      )}
                    </td>

                    {/* Estado */}
                    <td>
                      <span className={`tk-badge ${s.cls}`}>{s.label}</span>
                    </td>

                    {/* Prioridad */}
                    <td>
                      <span className={`tk-prio-badge ${p.cls}`}>
                        {p.icon} {p.label}
                      </span>
                    </td>

                    {/* Categoría */}
                    <td>
                      {ticket.categoriaNombre
                        ? <span className="tk-categoria">{ticket.categoriaNombre}</span>
                        : <span className="tk-null">—</span>}
                    </td>

                    {/* Creado por */}
                    <td>
                      <div className="tk-user">
                        <span className="tk-avatar tk-avatar--creator">
                          {initials(ticket.creadoPorUsername)}
                        </span>
                        <span className="tk-username">{ticket.creadoPorUsername}</span>
                      </div>
                    </td>

                    {/* Asignado a */}
                    <td>
                      {ticket.asignadoANombreCompleto ? (
                        <div className="tk-user">
                          <span className="tk-avatar tk-avatar--tech">
                            {initials(ticket.asignadoANombreCompleto)}
                          </span>
                          <span className="tk-username">{ticket.asignadoANombreCompleto}</span>
                        </div>
                      ) : (
                        <span className="tk-unassigned">Sin asignar</span>
                      )}
                    </td>

                    {/* Fecha */}
                    <td>
                      <span className="tk-date">{formatDate(ticket.createdAt)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
