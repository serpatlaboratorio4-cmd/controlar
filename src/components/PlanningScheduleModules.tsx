import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Printer,
  Download,
  BarChart2,
  ListChecks,
  ShieldCheck,
  Save,
} from 'lucide-react';
import {
  CronogramaActividad,
  DocumentoGuardado,
  EstadoAuditoria,
  PlanAuditoriaItem,
} from '../types/serpat';
import { exportarCronogramaExcel } from '../utils/exportTools';

function getEstadoColor(estado: EstadoAuditoria): {
  badge: string;
  bar: string;
  dot: string;
} {
  switch (estado) {
    case 'Programada':
      return {
        badge: 'bg-sky-50 text-[#0878ce] border-sky-200',
        bar: 'bg-[#0878ce]',
        dot: 'bg-[#0878ce]',
      };
    case 'En proceso':
      return {
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
        bar: 'bg-amber-500',
        dot: 'bg-amber-500',
      };
    case 'Finalizada':
      return {
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        bar: 'bg-emerald-600',
        dot: 'bg-emerald-600',
      };
    case 'Vencida':
      return {
        badge: 'bg-rose-50 text-rose-800 border-rose-200',
        bar: 'bg-rose-600',
        dot: 'bg-rose-600',
      };
  }
}

function getEstadoEfectivo(estado: EstadoAuditoria, fechaFin: string): EstadoAuditoria {
  if (estado === 'Finalizada') return 'Finalizada';
  if (fechaFin) {
    const hoy = new Date().toISOString().slice(0, 10);
    if (fechaFin < hoy && estado !== 'Vencida') {
      return 'Vencida';
    }
  }
  return estado;
}

function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function formatMonthLabel(yearMonth: string): string {
  const [y, m] = yearMonth.split('-').map(Number);
  if (!y || !m) return yearMonth;
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
}

interface MonthlyCalendarProps {
  yearMonth: string;
  onChangeMonth: (val: string) => void;
  items: Array<{
    id: string;
    titulo: string;
    proceso: string;
    fechaInicio: string;
    fechaFin: string;
    estado: EstadoAuditoria;
  }>;
}

const InteractiveMonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  yearMonth,
  onChangeMonth,
  items,
}) => {
  const [y, m] = yearMonth.split('-').map(Number);
  const year = y || new Date().getFullYear();
  const monthIdx = (m || new Date().getMonth() + 1) - 1;
  const totalDays = getDaysInMonth(year, monthIdx);
  const firstWeekday = new Date(year, monthIdx, 1).getDay(); // 0=Sun
  const leadingBlanks = firstWeekday === 0 ? 6 : firstWeekday - 1; // Mon=0

  const cells: Array<number | null> = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-bold text-[#073b70] capitalize">
            Calendario Mensual · {formatMonthLabel(yearMonth)}
          </h4>
          <p className="text-xs text-slate-500">
            Código visual: Azul (Programada) · Amarillo (En proceso) · Verde (Finalizada) · Rojo
            (Vencida)
          </p>
        </div>
        <input
          type="month"
          value={yearMonth}
          onChange={(e) => onChangeMonth(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-sky-200 text-xs font-semibold text-[#073b70]"
        />
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500">
        {weekDays.map((d) => (
          <div key={d} className="py-1.5 bg-sky-50/60 rounded-lg">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, i) => {
          if (day === null) {
            return <div key={`blank-${i}`} className="min-h-[76px] rounded-xl bg-slate-50/40" />;
          }
          const dateStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dayItems = items.filter((it) => {
            if (!it.fechaInicio) return false;
            const end = it.fechaFin || it.fechaInicio;
            return dateStr >= it.fechaInicio && dateStr <= end;
          });

          return (
            <div
              key={dateStr}
              className="min-h-[76px] rounded-xl border border-sky-100 p-1.5 flex flex-col gap-1 bg-white hover:border-sky-300 transition"
            >
              <span className="text-[11px] font-bold text-slate-600 tabular-nums">{day}</span>
              <div className="space-y-1 overflow-hidden">
                {dayItems.slice(0, 2).map((ev) => {
                  const eff = getEstadoEfectivo(ev.estado, ev.fechaFin);
                  const col = getEstadoColor(eff);
                  return (
                    <div
                      key={ev.id}
                      title={`${ev.titulo} (${ev.proceso}) - ${eff}`}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold text-white truncate ${col.bar}`}
                    >
                      {ev.titulo}
                    </div>
                  );
                })}
                {dayItems.length > 2 && (
                  <div className="text-[10px] font-bold text-[#0878ce]">
                    +{dayItems.length - 2} más
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PlanificacionProps {
  planes: PlanAuditoriaItem[];
  setPlanes: React.Dispatch<React.SetStateAction<PlanAuditoriaItem[]>>;
  onSyncToCronograma: (plan: PlanAuditoriaItem) => void;
}

export const PlanificacionView: React.FC<PlanificacionProps> = ({
  planes,
  setPlanes,
  onSyncToCronograma,
}) => {
  const hoy = new Date().toISOString().slice(0, 10);
  const [mesCalendario, setMesCalendario] = useState(hoy.slice(0, 7));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<string>('Todos');

  const [form, setForm] = useState<Omit<PlanAuditoriaItem, 'id'>>({
    codigo: `AUD-${String(planes.length + 1).padStart(2, '0')}`,
    proceso: '',
    objetivo: '',
    alcance: '',
    responsable: '',
    auditor: '',
    fechaInicio: hoy,
    fechaFin: hoy,
    criterios: 'ISO 9001:2015, ISO 19011:2018, Manual SSP-MN-01',
    observaciones: '',
    estado: 'Programada',
    independenciaVerificada: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      codigo: `AUD-${String(planes.length + 1).padStart(2, '0')}`,
      proceso: '',
      objetivo: '',
      alcance: '',
      responsable: '',
      auditor: '',
      fechaInicio: hoy,
      fechaFin: hoy,
      criterios: 'ISO 9001:2015, ISO 19011:2018, Manual SSP-MN-01',
      observaciones: '',
      estado: 'Programada',
      independenciaVerificada: true,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.proceso.trim() || !form.objetivo.trim()) return;

    if (editingId) {
      const updated: PlanAuditoriaItem = { id: editingId, ...form };
      setPlanes((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
      onSyncToCronograma(updated);
      resetForm();
    } else {
      const created: PlanAuditoriaItem = {
        id: `plan-${Date.now()}`,
        ...form,
      };
      setPlanes((prev) => [created, ...prev]);
      onSyncToCronograma(created);
      resetForm();
    }
  };

  const handleEdit = (item: PlanAuditoriaItem) => {
    setEditingId(item.id);
    setForm({
      codigo: item.codigo,
      proceso: item.proceso,
      objetivo: item.objetivo,
      alcance: item.alcance,
      responsable: item.responsable,
      auditor: item.auditor,
      fechaInicio: item.fechaInicio,
      fechaFin: item.fechaFin,
      criterios: item.criterios,
      observaciones: item.observaciones,
      estado: item.estado,
      independenciaVerificada: item.independenciaVerificada,
    });
  };

  const planesConEstado = useMemo(
    () =>
      planes.map((p) => ({
        ...p,
        estadoEfectivo: getEstadoEfectivo(p.estado, p.fechaFin),
      })),
    [planes]
  );

  const filtrados = useMemo(
    () =>
      planesConEstado.filter((p) =>
        filtroEstado === 'Todos' ? true : p.estadoEfectivo === filtroEstado
      ),
    [planesConEstado, filtroEstado]
  );

  // Compute Gantt range
  const ganttBounds = useMemo(() => {
    if (filtrados.length === 0) return null;
    const starts = filtrados.map((p) => new Date(p.fechaInicio).getTime()).filter(Number.isFinite);
    const ends = filtrados.map((p) => new Date(p.fechaFin || p.fechaInicio).getTime()).filter(Number.isFinite);
    const min = Math.min(...starts);
    const max = Math.max(...ends);
    const span = Math.max(86400000, max - min);
    return { min, max, span };
  }, [filtrados]);

  return (
    <div className="space-y-6">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0878ce]">
              Anexo 1 · Formato FO-CA-01
            </span>
            <h3 className="text-xl font-extrabold text-[#073b70]">
              {editingId ? 'Editar Plan de Auditoría' : 'Programar Nueva Auditoría Interna'}
            </h3>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Código</label>
            <input
              type="text"
              required
              value={form.codigo}
              onChange={(e) => setForm({ ...form, codigo: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Proceso / Área auditada *
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Laboratorio de Patología · Trazabilidad"
              value={form.proceso}
              onChange={(e) => setForm({ ...form, proceso: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Estado</label>
            <select
              value={form.estado}
              onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoAuditoria })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
              <option value="Programada">Programada (Azul)</option>
              <option value="En proceso">En proceso (Amarillo)</option>
              <option value="Finalizada">Finalizada (Verde)</option>
              <option value="Vencida">Vencida (Rojo)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-600 mb-1">Objetivo *</label>
            <input
              type="text"
              required
              placeholder="Verificar cumplimiento de requisitos legales, normativos e internos..."
              value={form.objetivo}
              onChange={(e) => setForm({ ...form, objetivo: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Alcance</label>
            <input
              type="text"
              placeholder="Periodo, sede o subprocesos cubiertos"
              value={form.alcance}
              onChange={(e) => setForm({ ...form, alcance: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Responsable del proceso
            </label>
            <input
              type="text"
              placeholder="Líder de área / auditado"
              value={form.responsable}
              onChange={(e) => setForm({ ...form, responsable: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Auditor asignado</label>
            <input
              type="text"
              placeholder="Nombre del auditor independiente"
              value={form.auditor}
              onChange={(e) => setForm({ ...form, auditor: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Fecha inicio</label>
              <input
                type="date"
                value={form.fechaInicio}
                onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl border border-sky-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Fecha fin</label>
              <input
                type="date"
                value={form.fechaFin}
                onChange={(e) => setForm({ ...form, fechaFin: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl border border-sky-200 text-xs"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-600 mb-1">Criterios</label>
            <input
              type="text"
              value={form.criterios}
              onChange={(e) => setForm({ ...form, criterios: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Observaciones</label>
            <input
              type="text"
              placeholder="Notas logísticas o de muestreo"
              value={form.observaciones}
              onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.independenciaVerificada}
              onChange={(e) => setForm({ ...form, independenciaVerificada: e.target.checked })}
              className="w-4 h-4 accent-[#0878ce]"
            />
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Principio de Independencia verificado (el auditor no evalúa su propio trabajo)
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] transition cursor-pointer whitespace-nowrap shrink-0"
          >
            {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {editingId ? 'Guardar cambios' : 'Registrar auditoría y sincronizar cronograma'}
          </button>
        </div>
      </form>

      {/* Visual Gantt Timeline + Calendar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6">
          <InteractiveMonthlyCalendar
            yearMonth={mesCalendario}
            onChangeMonth={setMesCalendario}
            items={planes.map((p) => ({
              id: p.id,
              titulo: `${p.codigo}: ${p.proceso}`,
              proceso: p.proceso,
              fechaInicio: p.fechaInicio,
              fechaFin: p.fechaFin,
              estado: p.estado,
            }))}
          />
        </div>

        <div className="xl:col-span-6 bg-white rounded-3xl border border-sky-100 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-[#073b70] flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[#0878ce]" /> Línea de Tiempo Visual (Gantt)
              </h4>
              <p className="text-xs text-slate-500">
                Visualización de fechas de inicio, cierre y estado de cada auditoría.
              </p>
            </div>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-sky-200 text-xs font-semibold text-[#073b70]"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Programada">Programada</option>
              <option value="En proceso">En proceso</option>
              <option value="Finalizada">Finalizada</option>
              <option value="Vencida">Vencida</option>
            </select>
          </div>

          {filtrados.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-sky-50/50 border border-dashed border-sky-200 text-sm text-slate-500">
              Aún no hay auditorías programadas. Registra la primera auditoría en el formulario
              superior para verla en el calendario y en la línea de tiempo.
            </div>
          ) : (
            <div className="space-y-3">
              {filtrados.map((plan) => {
                const col = getEstadoColor(plan.estadoEfectivo);
                const startMs = new Date(plan.fechaInicio).getTime();
                const endMs = new Date(plan.fechaFin || plan.fechaInicio).getTime();
                const leftPct = ganttBounds
                  ? Math.max(0, Math.min(85, ((startMs - ganttBounds.min) / ganttBounds.span) * 100))
                  : 0;
                const widthPct = ganttBounds
                  ? Math.max(15, Math.min(100 - leftPct, ((Math.max(endMs - startMs, 86400000)) / ganttBounds.span) * 100))
                  : 100;

                return (
                  <div
                    key={plan.id}
                    className="p-3.5 rounded-2xl border border-sky-100 bg-slate-50/50 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-[#073b70]">
                          {plan.codigo} · {plan.proceso}
                        </span>
                        <div className="text-[11px] text-slate-500">
                          Auditor: {plan.auditor || 'Pendiente'} · Responsable:{' '}
                          {plan.responsable || 'Pendiente'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${col.badge}`}
                        >
                          {plan.estadoEfectivo}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleEdit(plan)}
                          aria-label="Editar plan"
                          className="p-1.5 rounded-lg hover:bg-sky-100 text-[#0878ce] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlanes((prev) => prev.filter((x) => x.id !== plan.id))}
                          aria-label="Eliminar plan"
                          className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="relative h-5 rounded-full bg-sky-100/70 overflow-hidden">
                      <div
                        className={`absolute top-0 bottom-0 rounded-full ${col.bar} flex items-center px-2 text-[10px] font-bold text-white whitespace-nowrap`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      >
                        {plan.fechaInicio} → {plan.fechaFin}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface CronogramaProps {
  actividades: CronogramaActividad[];
  setActividades: React.Dispatch<React.SetStateAction<CronogramaActividad[]>>;
  onSaveDocument: (doc: Omit<DocumentoGuardado, 'id'>) => void;
}

export const CronogramaView: React.FC<CronogramaProps> = ({
  actividades,
  setActividades,
  onSaveDocument,
}) => {
  const hoy = new Date().toISOString().slice(0, 10);
  const [vista, setVista] = useState<'tabla' | 'calendario'>('tabla');
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const [filtroProceso, setFiltroProceso] = useState('Todos');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mensajeGuardado, setMensajeGuardado] = useState('');

  const [form, setForm] = useState<Omit<CronogramaActividad, 'id'>>({
    codigo: `CR-${String(actividades.length + 1).padStart(2, '0')}`,
    actividad: '',
    proceso: '',
    responsable: '',
    fechaInicio: hoy,
    fechaFin: hoy,
    estado: 'Programada',
    observaciones: '',
  });

  const procesosUnicos = useMemo(() => {
    const set = new Set(actividades.map((a) => a.proceso).filter(Boolean));
    return ['Todos', ...Array.from(set)];
  }, [actividades]);

  const filtradas = useMemo(
    () =>
      actividades
        .map((a) => ({ ...a, estadoEfectivo: getEstadoEfectivo(a.estado, a.fechaFin) }))
        .filter((a) => (filtroProceso === 'Todos' ? true : a.proceso === filtroProceso)),
    [actividades, filtroProceso]
  );

  const total = filtradas.length;
  const finalizadas = filtradas.filter((a) => a.estadoEfectivo === 'Finalizada').length;
  const cumplimiento = total > 0 ? Math.round((finalizadas / total) * 100) : 0;

  const guardarActividad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.actividad.trim() || !form.proceso.trim()) return;
    if (editingId) {
      setActividades((prev) =>
        prev.map((item) => (item.id === editingId ? { id: editingId, ...form } : item))
      );
      setEditingId(null);
    } else {
      setActividades((prev) => [{ id: `cron-${Date.now()}`, ...form }, ...prev]);
    }
    setForm({
      codigo: `CR-${String(actividades.length + 2).padStart(2, '0')}`,
      actividad: '',
      proceso: '',
      responsable: '',
      fechaInicio: hoy,
      fechaFin: hoy,
      estado: 'Programada',
      observaciones: '',
    });
  };

  const guardarEnDocumentos = () => {
    onSaveDocument({
      nombre: `Cronograma de Auditorías SERPAT (${hoy})`,
      categoria: 'Cronograma',
      fecha: hoy,
      contenido: `Total actividades: ${actividades.length} | Finalizadas: ${finalizadas} | Cumplimiento: ${cumplimiento}%`,
    });
    setMensajeGuardado('Cronograma archivado en Mis documentos.');
    setTimeout(() => setMensajeGuardado(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* KPI Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-sky-100 p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">Actividades programadas</div>
          <div className="text-2xl font-extrabold text-[#073b70] tabular-nums mt-1">{total}</div>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-xs">
          <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Finalizadas
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {finalizadas}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-xs">
          <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> En proceso / Programadas
          </div>
          <div className="text-2xl font-extrabold text-amber-700 tabular-nums mt-1">
            {filtradas.filter((a) => a.estadoEfectivo === 'En proceso' || a.estadoEfectivo === 'Programada').length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-sky-200 p-4 shadow-xs">
          <div className="text-xs font-bold text-[#0878ce]">% Cumplimiento del cronograma</div>
          <div className="text-2xl font-extrabold text-[#073b70] tabular-nums mt-1">
            {total > 0 ? `${cumplimiento} %` : 'Pendiente'}
          </div>
        </div>
      </div>

      {/* Add / Edit Activity Form */}
      <form
        onSubmit={guardarActividad}
        className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-4 no-print"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-[#073b70]">
            {editingId ? 'Editar actividad del cronograma' : 'Agregar actividad al cronograma'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <input
            type="text"
            required
            placeholder="Código (CR-01)"
            value={form.codigo}
            onChange={(e) => setForm({ ...form, codigo: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="text"
            required
            placeholder="Actividad (Ej. Auditoría trazabilidad)"
            value={form.actividad}
            onChange={(e) => setForm({ ...form, actividad: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200 md:col-span-2"
          />
          <input
            type="text"
            required
            placeholder="Proceso / Área"
            value={form.proceso}
            onChange={(e) => setForm({ ...form, proceso: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="text"
            placeholder="Responsable"
            value={form.responsable}
            onChange={(e) => setForm({ ...form, responsable: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="date"
            value={form.fechaInicio}
            onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="date"
            value={form.fechaFin}
            onChange={(e) => setForm({ ...form, fechaFin: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <select
            value={form.estado}
            onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoAuditoria })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          >
            <option value="Programada">Programada</option>
            <option value="En proceso">En proceso</option>
            <option value="Finalizada">Finalizada</option>
            <option value="Vencida">Vencida</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            placeholder="Observaciones..."
            value={form.observaciones}
            onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
            className="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-sky-200 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> {editingId ? 'Actualizar' : 'Agregar actividad'}
          </button>
        </div>
      </form>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-sky-100 p-4 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setVista('tabla')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              vista === 'tabla' ? 'bg-[#073b70] text-white' : 'bg-sky-50 text-[#073b70]'
            }`}
          >
            <ListChecks className="w-4 h-4" /> Vista de tabla
          </button>
          <button
            type="button"
            onClick={() => setVista('calendario')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              vista === 'calendario' ? 'bg-[#073b70] text-white' : 'bg-sky-50 text-[#073b70]'
            }`}
          >
            <Calendar className="w-4 h-4" /> Vista calendario
          </button>

          <select
            value={filtroProceso}
            onChange={(e) => setFiltroProceso(e.target.value)}
            className="px-3 py-2 rounded-xl border border-sky-200 text-xs font-semibold text-[#073b70]"
          >
            {procesosUnicos.map((p) => (
              <option key={p} value={p}>
                Proceso: {p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={guardarEnDocumentos}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Guardar
          </button>
          <button
            type="button"
            onClick={() => exportarCronogramaExcel(actividades)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 bg-white text-[#073b70] text-xs font-bold hover:bg-sky-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Imprimir
          </button>
        </div>
      </div>

      {mensajeGuardado && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          {mensajeGuardado}
        </div>
      )}

      {vista === 'calendario' ? (
        <InteractiveMonthlyCalendar
          yearMonth={mes}
          onChangeMonth={setMes}
          items={filtradas.map((a) => ({
            id: a.id,
            titulo: `${a.codigo}: ${a.actividad}`,
            proceso: a.proceso,
            fechaInicio: a.fechaInicio,
            fechaFin: a.fechaFin,
            estado: a.estadoEfectivo,
          }))}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#073b70] text-white">
                <tr>
                  <th className="p-3.5">Código</th>
                  <th className="p-3.5">Actividad</th>
                  <th className="p-3.5">Proceso</th>
                  <th className="p-3.5">Responsable</th>
                  <th className="p-3.5">Fechas</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5">Observaciones</th>
                  <th className="p-3.5 no-print">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {filtradas.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      No hay actividades en el cronograma. Agrega una actividad arriba o programa
                      una auditoría en el módulo de Planificación.
                    </td>
                  </tr>
                ) : (
                  filtradas.map((act) => {
                    const col = getEstadoColor(act.estadoEfectivo);
                    return (
                      <tr key={act.id} className="hover:bg-sky-50/50">
                        <td className="p-3.5 font-bold text-[#073b70] whitespace-nowrap">
                          {act.codigo}
                        </td>
                        <td className="p-3.5 font-semibold text-slate-800">{act.actividad}</td>
                        <td className="p-3.5 text-slate-600">{act.proceso}</td>
                        <td className="p-3.5 text-slate-700">{act.responsable || 'Pendiente'}</td>
                        <td className="p-3.5 tabular-nums whitespace-nowrap text-slate-600">
                          {act.fechaInicio} → {act.fechaFin}
                        </td>
                        <td className="p-3.5">
                          <select
                            value={act.estado}
                            onChange={(e) =>
                              setActividades((prev) =>
                                prev.map((x) =>
                                  x.id === act.id
                                    ? { ...x, estado: e.target.value as EstadoAuditoria }
                                    : x
                                )
                              )
                            }
                            className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${col.badge}`}
                          >
                            <option value="Programada">Programada</option>
                            <option value="En proceso">En proceso</option>
                            <option value="Finalizada">Finalizada</option>
                            <option value="Vencida">Vencida</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-slate-600">{act.observaciones || '—'}</td>
                        <td className="p-3.5 no-print">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(act.id);
                                setForm({
                                  codigo: act.codigo,
                                  actividad: act.actividad,
                                  proceso: act.proceso,
                                  responsable: act.responsable,
                                  fechaInicio: act.fechaInicio,
                                  fechaFin: act.fechaFin,
                                  estado: act.estado,
                                  observaciones: act.observaciones,
                                });
                              }}
                              className="p-1.5 rounded-lg hover:bg-sky-100 text-[#0878ce] cursor-pointer"
                              aria-label="Editar actividad"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setActividades((prev) => prev.filter((x) => x.id !== act.id))
                              }
                              className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 cursor-pointer"
                              aria-label="Eliminar actividad"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtradas.some((a) => a.estadoEfectivo === 'Vencida') && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs text-rose-900 font-semibold">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          Tienes actividades vencidas en el cronograma. Reprograma fechas o registra el cierre
          correspondiente.
        </div>
      )}
    </div>
  );
};
