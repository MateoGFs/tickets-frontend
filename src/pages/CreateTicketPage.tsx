import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ticketService } from '../services/ticketService';
import { categoryService } from '../services/categoryService';
import type { Priority } from '../types/ticket';
import type { CategoryResponse } from '../types/category';
import '../styles/CreateTicketPage.css';

const PRIORITIES: {
  value: Priority;
  label: string;
  desc: string;
  icon: string;
  cls: string;
}[] = [
  { value: 'BAJA',    label: 'Baja',    desc: 'Sin urgencia, puede esperar',                    icon: '▽', cls: 'prio-baja'    },
  { value: 'MEDIA',   label: 'Media',   desc: 'Afecta el trabajo pero hay solución temporal',   icon: '◇', cls: 'prio-media'   },
  { value: 'ALTA',    label: 'Alta',    desc: 'Impacta la productividad significativamente',    icon: '△', cls: 'prio-alta'    },
  { value: 'CRITICA', label: 'Crítica', desc: 'Sistema caído, requiere atención inmediata',     icon: '▲', cls: 'prio-critica' },
];

const TITULO_MAX = 150;

interface FormState {
  titulo: string;
  descripcion: string;
  prioridad: Priority | '';
  categoriaId: number | null;
}
interface FormErrors {
  titulo?: string;
  descripcion?: string;
  prioridad?: string;
}

export default function CreateTicketPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState<FormState>({
    titulo: '', descripcion: '', prioridad: '', categoriaId: null,
  });
  const [errors, setErrors]   = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [submitting, setSubmitting]   = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess]         = useState(false);
  const [createdId, setCreatedId]     = useState<number | null>(null);

  const [categories, setCategories]   = useState<CategoryResponse[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    categoryService.findAll()
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoadingCats(false));
  }, []);

  function validate(f: FormState): FormErrors {
    const e: FormErrors = {};
    if (!f.titulo.trim())             e.titulo      = 'El título es obligatorio.';
    else if (f.titulo.length > TITULO_MAX) e.titulo = `Máximo ${TITULO_MAX} caracteres.`;
    if (!f.descripcion.trim())        e.descripcion = 'La descripción es obligatoria.';
    if (!f.prioridad)                 e.prioridad   = 'Selecciona una prioridad.';
    return e;
  }

  function getFieldError(field: keyof FormErrors) {
    return touched[field] ? errors[field] : undefined;
  }

  function handleBlur(field: string) {
    setTouched(t => ({ ...t, [field]: true }));
    setErrors(validate(form));
  }

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    const next = { ...form, [name]: value };
    setForm(next);
    if (touched[name]) setErrors(validate(next));
  }

  function selectPriority(p: Priority) {
    const next = { ...form, prioridad: p };
    setForm(next);
    setTouched(t => ({ ...t, prioridad: true }));
    setErrors(validate(next));
  }

  function toggleCategory(id: number) {
    setForm(f => ({ ...f, categoriaId: f.categoriaId === id ? null : id }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ titulo: true, descripcion: true, prioridad: true });
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const ticket = await ticketService.create({
        titulo:      form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        prioridad:   form.prioridad as Priority,
        categoriaId: form.categoriaId,
      });
      setCreatedId(ticket.id);
      setSuccess(true);
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } };
      setSubmitError(ax.response?.data?.message ?? 'Error al crear el ticket. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  }

  /* ── Pantalla de éxito ─────────────────────────────────────────────────── */
  if (success) {
    return (
      <div className="ct-success-wrap">
        <div className="ct-success-card">
          <div className="ct-success-icon">✓</div>
          <h2>¡Ticket creado!</h2>
          <p>El ticket <strong>#{createdId}</strong> fue registrado y está en espera de asignación.</p>
          <div className="ct-success-actions">
            <button className="ct-btn-primary" onClick={() => navigate('/tickets')}>
              Ver todos los tickets
            </button>
            <button className="ct-btn-ghost" onClick={() => {
              setSuccess(false); setCreatedId(null);
              setForm({ titulo: '', descripcion: '', prioridad: '', categoriaId: null });
              setTouched({}); setErrors({});
            }}>
              Crear otro ticket
            </button>
          </div>
        </div>
      </div>
    );
  }

  const completedFields = [form.titulo, form.descripcion, form.prioridad, form.categoriaId].filter(Boolean).length;

  /* ── Formulario ────────────────────────────────────────────────────────── */
  return (
    <div className="ct-page">

      {/* Breadcrumb */}
      <nav className="ct-breadcrumb">
        <Link to="/tickets">Tickets</Link>
        <span className="ct-bc-sep">›</span>
        <span>Nuevo ticket</span>
      </nav>

      <div className="ct-layout">

        {/* ── Aside: pasos y progreso ──────────────────────────────────── */}
        <aside className="ct-aside">
          <div className="ct-aside-inner">
            <h2>Nuevo ticket</h2>
            <p>Describe el problema con el mayor detalle posible para que el equipo técnico pueda atenderte rápidamente.</p>

            <div className="ct-steps">
              {[
                { label: 'Título',      desc: 'Resumen corto del problema',          done: !!form.titulo      },
                { label: 'Descripción', desc: 'Detalles y pasos para reproducir',    done: !!form.descripcion },
                { label: 'Prioridad',   desc: 'Nivel de urgencia del incidente',     done: !!form.prioridad   },
                { label: 'Categoría',   desc: 'Área técnica afectada (opcional)',     done: !!form.categoriaId },
              ].map((s, i) => (
                <div key={i} className={`ct-step ${s.done ? 'done' : ''}`}>
                  <span className="ct-step-num">{s.done ? '✓' : i + 1}</span>
                  <div>
                    <strong>{s.label}</strong>
                    <span>{s.desc}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="ct-progress-wrap">
              <div className="ct-progress-label">
                <span>Completado</span>
                <span>{completedFields} / 4</span>
              </div>
              <div className="ct-progress-bar">
                <div className="ct-progress-fill" style={{ width: `${(completedFields / 4) * 100}%` }} />
              </div>
            </div>
          </div>
        </aside>

        {/* ── Formulario ───────────────────────────────────────────────── */}
        <form className="ct-form" onSubmit={handleSubmit} noValidate>

          {submitError && (
            <div className="ct-alert ct-alert--error" role="alert">
              <span className="ct-alert-icon">!</span>
              {submitError}
            </div>
          )}

          {/* Título */}
          <div className={`ct-field ${getFieldError('titulo') ? 'has-error' : ''}`}>
            <div className="ct-label-row">
              <label htmlFor="titulo">Título <span className="ct-required">*</span></label>
              <span className={`ct-char-count ${form.titulo.length > TITULO_MAX - 20 ? 'warn' : ''} ${form.titulo.length > TITULO_MAX ? 'over' : ''}`}>
                {form.titulo.length}/{TITULO_MAX}
              </span>
            </div>
            <input
              id="titulo" name="titulo" type="text"
              placeholder="ej. La impresora del piso 2 no enciende"
              value={form.titulo}
              onChange={handleChange}
              onBlur={() => handleBlur('titulo')}
              maxLength={TITULO_MAX + 10}
              disabled={submitting}
              autoComplete="off"
            />
            {getFieldError('titulo') && <span className="ct-error-msg">{getFieldError('titulo')}</span>}
          </div>

          {/* Descripción */}
          <div className={`ct-field ${getFieldError('descripcion') ? 'has-error' : ''}`}>
            <label htmlFor="descripcion">Descripción <span className="ct-required">*</span></label>
            <textarea
              id="descripcion" name="descripcion"
              placeholder={"Describe el problema con detalle:\n• ¿Cuándo ocurrió?\n• ¿Qué pasos realizaste?\n• ¿Qué mensaje de error aparece?"}
              value={form.descripcion}
              onChange={handleChange}
              onBlur={() => handleBlur('descripcion')}
              rows={5}
              disabled={submitting}
            />
            {getFieldError('descripcion') && <span className="ct-error-msg">{getFieldError('descripcion')}</span>}
          </div>

          {/* Prioridad */}
          <div className={`ct-field ${getFieldError('prioridad') ? 'has-error' : ''}`}>
            <label>Prioridad <span className="ct-required">*</span></label>
            <div className="ct-prio-grid">
              {PRIORITIES.map(p => (
                <button
                  key={p.value} type="button"
                  className={`ct-prio-card ${p.cls} ${form.prioridad === p.value ? 'selected' : ''}`}
                  onClick={() => selectPriority(p.value)}
                  disabled={submitting}
                >
                  <span className="ct-prio-icon">{p.icon}</span>
                  <span className="ct-prio-label">{p.label}</span>
                  <span className="ct-prio-desc">{p.desc}</span>
                </button>
              ))}
            </div>
            {getFieldError('prioridad') && <span className="ct-error-msg">{getFieldError('prioridad')}</span>}
          </div>

          {/* Categoría */}
          <div className="ct-field">
            <div className="ct-label-row">
              <label>Categoría</label>
              <span className="ct-optional">opcional</span>
            </div>
            {loadingCats ? (
              <div className="ct-cats-loading">
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="ct-cat-skeleton" />)}
              </div>
            ) : (
              <div className="ct-cats-grid">
                {categories.map(cat => (
                  <button
                    key={cat.id} type="button"
                    className={`ct-cat-pill ${form.categoriaId === cat.id ? 'selected' : ''}`}
                    onClick={() => toggleCategory(cat.id)}
                    disabled={submitting}
                    title={cat.descripcion}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>
            )}
            {form.categoriaId && (
              <p className="ct-cat-hint">
                {categories.find(c => c.id === form.categoriaId)?.descripcion}
              </p>
            )}
          </div>

          {/* Acciones */}
          <div className="ct-actions">
            <Link to="/tickets" className="ct-btn-cancel">Cancelar</Link>
            <button type="submit" className="ct-btn-primary" disabled={submitting}>
              {submitting ? <><span className="ct-spinner" /> Creando…</> : '+ Crear ticket'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
