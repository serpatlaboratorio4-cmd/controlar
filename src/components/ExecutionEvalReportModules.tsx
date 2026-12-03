import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  UserCheck,
  TrendingUp,
} from 'lucide-react';
import {
  ChecklistItem,
  ConfiguracionSerpat,
  DocumentoGuardado,
  EstadoHallazgo,
  EvaluacionAuditorRecord,
  HallazgoItem,
  IndicadorItem,
  InformeAuditoriaRecord,
  PlanMejoramientoItem,
  PrioridadHallazgo,
  RespuestaChecklist,
  TipoHallazgo,
} from '../types/serpat';
import {
  exportarCsv,
  exportarEvaluacionAuditorExcel,
  exportarEvaluacionAuditorPdf,
  exportarInformeAuditoriaExcel,
  exportarInformeAuditoriaPdf,
} from '../utils/exportTools';
import { evaluarIndicador } from '../utils/calculations';
import { EVALUACION_AUDITOR_VACIA, INFORME_AUDITORIA_VACIO } from '../data/serpatData';

interface EjecucionChecklistProps {
  modo: 'ejecucion' | 'lista';
  checklist: ChecklistItem[];
  setChecklist: React.Dispatch<React.SetStateAction<ChecklistItem[]>>;
  onSendToHallazgos: (item: ChecklistItem) => void;
  onSaveDocument: (doc: Omit<DocumentoGuardado, 'id'>) => void;
}

export const EjecucionChecklistView: React.FC<EjecucionChecklistProps> = ({
  modo,
  checklist,
  setChecklist,
  onSendToHallazgos,
  onSaveDocument,
}) => {
  const hoy = new Date().toISOString().slice(0, 10);
  const [procesoGeneral, setProcesoGeneral] = useState(checklist[0]?.proceso || '');
  const [auditorGeneral, setAuditorGeneral] = useState(checklist[0]?.auditor || '');
  const [fechaGeneral, setFechaGeneral] = useState(checklist[0]?.fecha || hoy);
  const [nuevoRequisito, setNuevoRequisito] = useState('');
  const [nuevoCriterio, setNuevoCriterio] = useState('ISO 9001:2015 · Manual SSP-MN-01');
  const [bloqueNuevo, setBloqueNuevo] = useState('D. Operación y mejora');
  const [aviso, setAviso] = useState('');

  const evaluados = checklist.filter(
    (c) => c.resultado === 'Cumple' || c.resultado === 'No cumple'
  );
  const cumplen = checklist.filter((c) => c.resultado === 'Cumple').length;
  const noCumplen = checklist.filter((c) => c.resultado === 'No cumple').length;
  const conformidadPct =
    evaluados.length > 0 ? Math.round((cumplen / evaluados.length) * 100) : null;

  const aplicarEncabezadoATodos = () => {
    setChecklist((prev) =>
      prev.map((c) => ({
        ...c,
        proceso: procesoGeneral || c.proceso,
        auditor: auditorGeneral || c.auditor,
        fecha: fechaGeneral || c.fecha,
      }))
    );
    setAviso('Encabezado de ejecución aplicado a la lista de verificación.');
    setTimeout(() => setAviso(''), 2500);
  };

  const agregarItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoRequisito.trim()) return;
    setChecklist((prev) => [
      ...prev,
      {
        id: `chk-${Date.now()}`,
        bloque: bloqueNuevo,
        numero: prev.length + 1,
        proceso: procesoGeneral,
        auditor: auditorGeneral,
        fecha: fechaGeneral,
        criterio: nuevoCriterio,
        requisito: nuevoRequisito.trim(),
        evidencia: '',
        resultado: 'Pendiente',
        observaciones: '',
      },
    ]);
    setNuevoRequisito('');
  };

  const exportarListaCsv = () => {
    exportarCsv(
      `Lista_Verificacion_FOCA02_${fechaGeneral}.csv`,
      ['N°', 'Bloque', 'Proceso', 'Auditor', 'Fecha', 'Criterio', 'Requisito', 'Evidencia', 'Resultado', 'Observaciones'],
      checklist.map((c) => [
        c.numero,
        c.bloque,
        c.proceso || procesoGeneral,
        c.auditor || auditorGeneral,
        c.fecha || fechaGeneral,
        c.criterio,
        c.requisito,
        c.evidencia,
        c.resultado,
        c.observaciones,
      ])
    );
  };

  const guardarEnDocs = () => {
    onSaveDocument({
      nombre: `Lista de Verificación FO-CA-02 (${procesoGeneral || 'General'} · ${fechaGeneral})`,
      categoria: 'Lista de verificación',
      fecha: fechaGeneral,
      contenido: `Cumplen: ${cumplen} | No cumplen: ${noCumplen} | Conformidad: ${conformidadPct !== null ? `${conformidadPct}%` : 'Pendiente'}`,
    });
    setAviso('Lista de verificación guardada en Mis documentos.');
    setTimeout(() => setAviso(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Execution Metadata Header */}
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0878ce]">
              {modo === 'ejecucion'
                ? 'Ejecución en Campo · Evidencias y Criterios'
                : 'Anexo 2 · Lista de Verificación FO-CA-02'}
            </span>
            <h3 className="text-xl font-extrabold text-[#073b70]">
              {modo === 'ejecucion'
                ? 'Registro de Ejecución de Auditoría'
                : 'Lista de Verificación Interactiva (FO-CA-02)'}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={guardarEnDocs}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Guardar
            </button>
            <button
              type="button"
              onClick={exportarListaCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Exportar CSV/Excel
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <input
            type="text"
            placeholder="Proceso auditado (Ej. Trazabilidad de muestras)"
            value={procesoGeneral}
            onChange={(e) => setProcesoGeneral(e.target.value)}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="text"
            placeholder="Auditor responsable"
            value={auditorGeneral}
            onChange={(e) => setAuditorGeneral(e.target.value)}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="date"
            value={fechaGeneral}
            onChange={(e) => setFechaGeneral(e.target.value)}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <button
            type="button"
            onClick={aplicarEncabezadoATodos}
            className="px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-[#073b70] font-bold hover:bg-sky-100 cursor-pointer"
          >
            Aplicar datos a la lista
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-100">
            <div className="text-[11px] font-bold text-slate-500">Total ítems</div>
            <div className="text-xl font-extrabold text-[#073b70] tabular-nums">{checklist.length}</div>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
            <div className="text-[11px] font-bold text-emerald-700">Cumple</div>
            <div className="text-xl font-extrabold text-emerald-700 tabular-nums">{cumplen}</div>
          </div>
          <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100">
            <div className="text-[11px] font-bold text-rose-700">No cumple</div>
            <div className="text-xl font-extrabold text-rose-700 tabular-nums">{noCumplen}</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#073b70] text-white">
            <div className="text-[11px] font-bold text-sky-200">% Conformidad</div>
            <div className="text-xl font-extrabold tabular-nums">
              {conformidadPct !== null ? `${conformidadPct} %` : 'Pendiente'}
            </div>
          </div>
        </div>
      </div>

      {aviso && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          {aviso}
        </div>
      )}

      {/* Add new verification criterion */}
      <form
        onSubmit={agregarItem}
        className="bg-white rounded-2xl border border-sky-100 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs no-print"
      >
        <input
          type="text"
          value={bloqueNuevo}
          onChange={(e) => setBloqueNuevo(e.target.value)}
          placeholder="Bloque"
          className="md:col-span-2 px-3 py-2 rounded-xl border border-sky-200"
        />
        <input
          type="text"
          value={nuevoCriterio}
          onChange={(e) => setNuevoCriterio(e.target.value)}
          placeholder="Criterio de auditoría"
          className="md:col-span-3 px-3 py-2 rounded-xl border border-sky-200"
        />
        <input
          type="text"
          required
          value={nuevoRequisito}
          onChange={(e) => setNuevoRequisito(e.target.value)}
          placeholder="Nuevo punto o pregunta de verificación..."
          className="md:col-span-5 px-3 py-2 rounded-xl border border-sky-200"
        />
        <button
          type="submit"
          className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0878ce] text-white font-bold hover:bg-[#073b70] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Agregar punto
        </button>
      </form>

      {/* Checklist Cards */}
      <div className="space-y-3">
        {checklist.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-sky-100 shadow-xs p-5 space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0878ce]">
                    Punto #{item.numero} · {item.bloque}
                  </span>
                  <span className="text-slate-500">Criterio: {item.criterio}</span>
                </div>
                <p className="text-sm font-bold text-[#073b70]">{item.requisito}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['Cumple', 'No cumple', 'No aplica', 'Pendiente'] as RespuestaChecklist[]).map(
                  (op) => {
                    const active = item.resultado === op;
                    const colorClass =
                      op === 'Cumple'
                        ? active
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                        : op === 'No cumple'
                          ? active
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                          : op === 'No aplica'
                            ? active
                              ? 'bg-slate-600 text-white border-slate-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            : active
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50';
                    return (
                      <button
                        key={op}
                        type="button"
                        onClick={() =>
                          setChecklist((prev) =>
                            prev.map((c) => (c.id === item.id ? { ...c, resultado: op } : c))
                          )
                        }
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${colorClass}`}
                      >
                        {op}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-500 mb-1">
                  Evidencia objetiva observada / soporte
                </label>
                <input
                  type="text"
                  placeholder="Ej. Registro de cadena de custodia #024, acta firmada..."
                  value={item.evidencia}
                  onChange={(e) =>
                    setChecklist((prev) =>
                      prev.map((c) => (c.id === item.id ? { ...c, evidencia: e.target.value } : c))
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-sky-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Observaciones</label>
                <input
                  type="text"
                  placeholder="Comentarios del auditor..."
                  value={item.observaciones}
                  onChange={(e) =>
                    setChecklist((prev) =>
                      prev.map((c) =>
                        c.id === item.id ? { ...c, observaciones: e.target.value } : c
                      )
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-sky-200"
                />
              </div>
            </div>

            {item.resultado === 'No cumple' && (
              <div className="pt-1 flex justify-end no-print">
                <button
                  type="button"
                  onClick={() => {
                    onSendToHallazgos({
                      ...item,
                      proceso: item.proceso || procesoGeneral,
                      auditor: item.auditor || auditorGeneral,
                      fecha: item.fecha || fechaGeneral,
                    });
                    setAviso(`Hallazgo enviado al módulo de Hallazgos desde el punto #${item.numero}.`);
                    setTimeout(() => setAviso(''), 3000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                >
                  <FilePlus2 className="w-3.5 h-3.5" /> Registrar como Hallazgo
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

interface HallazgosProps {
  hallazgos: HallazgoItem[];
  setHallazgos: React.Dispatch<React.SetStateAction<HallazgoItem[]>>;
  onCreatePlanMejora: (h: HallazgoItem) => void;
}

export const HallazgosView: React.FC<HallazgosProps> = ({
  hallazgos,
  setHallazgos,
  onCreatePlanMejora,
}) => {
  const hoy = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState<Omit<HallazgoItem, 'id'>>({
    codigo: `HAL-${String(hallazgos.length + 1).padStart(2, '0')}`,
    proceso: '',
    fecha: hoy,
    descripcion: '',
    evidencia: '',
    tipo: 'No conformidad menor',
    prioridad: 'Media',
    responsable: '',
    accionCorrectiva: '',
    fechaCompromiso: hoy,
    estado: 'Abierto',
  });
  const [aviso, setAviso] = useState('');

  const evaluados = useMemo(
    () =>
      hallazgos.map((h) => {
        const vencido =
          h.estado !== 'Cerrado' && h.fechaCompromiso && h.fechaCompromiso < hoy ? 'Vencido' : h.estado;
        return { ...h, estadoEfectivo: vencido as EstadoHallazgo };
      }),
    [hallazgos, hoy]
  );

  const abiertos = evaluados.filter(
    (h) => h.estadoEfectivo === 'Abierto' || h.estadoEfectivo === 'En proceso'
  ).length;
  const cerrados = evaluados.filter((h) => h.estadoEfectivo === 'Cerrado').length;
  const vencidos = evaluados.filter((h) => h.estadoEfectivo === 'Vencido').length;

  const registrarHallazgo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.proceso.trim() || !form.descripcion.trim()) return;
    setHallazgos((prev) => [{ id: `hal-${Date.now()}`, ...form }, ...prev]);
    setForm({
      codigo: `HAL-${String(hallazgos.length + 2).padStart(2, '0')}`,
      proceso: '',
      fecha: hoy,
      descripcion: '',
      evidencia: '',
      tipo: 'No conformidad menor',
      prioridad: 'Media',
      responsable: '',
      accionCorrectiva: '',
      fechaCompromiso: hoy,
      estado: 'Abierto',
    });
  };

  return (
    <div className="space-y-6">
      {(abiertos > 0 || vencidos > 0) && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-xs font-bold text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            Alerta de control: Hay {abiertos} hallazgo(s) abierto(s) y {vencidos} vencido(s) sin
            cierre definitivo.
          </span>
        </div>
      )}

      {/* Visual Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-sky-100 p-4">
          <div className="text-xs font-bold text-slate-500">Total hallazgos</div>
          <div className="text-2xl font-extrabold text-[#073b70] tabular-nums">{hallazgos.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-amber-200 p-4">
          <div className="text-xs font-bold text-amber-700">Abiertos / En proceso</div>
          <div className="text-2xl font-extrabold text-amber-700 tabular-nums">{abiertos}</div>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-200 p-4">
          <div className="text-xs font-bold text-emerald-700">Cerrados</div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums">{cerrados}</div>
        </div>
        <div className="bg-white rounded-2xl border border-rose-200 p-4">
          <div className="text-xs font-bold text-rose-700">Vencidos</div>
          <div className="text-2xl font-extrabold text-rose-700 tabular-nums">{vencidos}</div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={registrarHallazgo}
        className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-4"
      >
        <h3 className="text-lg font-extrabold text-[#073b70]">
          Registrar Hallazgo o No Conformidad (Clasificación oficial SSP-MN-01)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input
            type="text"
            required
            placeholder="Código (HAL-01)"
            value={form.codigo}
            onChange={(e) => setForm({ ...form, codigo: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="text"
            required
            placeholder="Proceso *"
            value={form.proceso}
            onChange={(e) => setForm({ ...form, proceso: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="date"
            value={form.fecha}
            onChange={(e) => setForm({ ...form, fecha: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <select
            value={form.tipo}
            onChange={(e) => setForm({ ...form, tipo: e.target.value as TipoHallazgo })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          >
            <option value="Conformidad">Conformidad</option>
            <option value="No conformidad mayor">No conformidad mayor</option>
            <option value="No conformidad menor">No conformidad menor</option>
            <option value="Observación">Observación</option>
            <option value="Oportunidad de mejora">Oportunidad de mejora</option>
            <option value="Buena práctica">Buena práctica</option>
          </select>
          <select
            value={form.prioridad}
            onChange={(e) => setForm({ ...form, prioridad: e.target.value as PrioridadHallazgo })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          >
            <option value="Alta">Prioridad Alta</option>
            <option value="Media">Prioridad Media</option>
            <option value="Baja">Prioridad Baja</option>
          </select>
          <input
            type="text"
            placeholder="Responsable"
            value={form.responsable}
            onChange={(e) => setForm({ ...form, responsable: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <textarea
            rows={2}
            required
            placeholder="Descripción objetiva del hallazgo *"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            className="md:col-span-2 px-3 py-2 rounded-xl border border-sky-200"
          />
          <textarea
            rows={2}
            placeholder="Evidencia objetiva verificada"
            value={form.evidencia}
            onChange={(e) => setForm({ ...form, evidencia: e.target.value })}
            className="px-3 py-2 rounded-xl border border-sky-200"
          />
          <input
            type="text"
            placeholder="Acción correctiva / mejora propuesta"
            value={form.accionCorrectiva}
            onChange={(e) => setForm({ ...form, accionCorrectiva: e.target.value })}
            className="md:col-span-2 px-3 py-2 rounded-xl border border-sky-200"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              title="Fecha compromiso"
              value={form.fechaCompromiso}
              onChange={(e) => setForm({ ...form, fechaCompromiso: e.target.value })}
              className="px-2 py-2 rounded-xl border border-sky-200"
            />
            <select
              value={form.estado}
              onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoHallazgo })}
              className="px-2 py-2 rounded-xl border border-sky-200"
            >
              <option value="Abierto">Abierto</option>
              <option value="En proceso">En proceso</option>
              <option value="Cerrado">Cerrado</option>
              <option value="Vencido">Vencido</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Registrar hallazgo
          </button>
        </div>
      </form>

      {aviso && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          {aviso}
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {evaluados.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-sky-200 p-8 text-center text-sm text-slate-500">
            No hay hallazgos registrados todavía. Puedes registrar uno arriba o enviar ítems en "No
            cumple" desde la Lista de Verificación.
          </div>
        ) : (
          evaluados.map((h) => (
            <div
              key={h.id}
              className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#073b70] text-white text-xs font-bold">
                    {h.codigo}
                  </span>
                  <span className="text-sm font-bold text-[#073b70]">{h.proceso}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0878ce] text-[11px] font-bold">
                    {h.tipo}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                    Prioridad: {h.prioridad}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={h.estado}
                    onChange={(e) =>
                      setHallazgos((prev) =>
                        prev.map((x) =>
                          x.id === h.id ? { ...x, estado: e.target.value as EstadoHallazgo } : x
                        )
                      )
                    }
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold ${
                      h.estadoEfectivo === 'Cerrado'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : h.estadoEfectivo === 'Vencido'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <option value="Abierto">Abierto</option>
                    <option value="En proceso">En proceso</option>
                    <option value="Cerrado">Cerrado</option>
                    <option value="Vencido">Vencido</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      onCreatePlanMejora(h);
                      setAviso(`Plan de mejoramiento creado para ${h.codigo}.`);
                      setTimeout(() => setAviso(''), 3000);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer"
                  >
                    Crear plan de mejora
                  </button>
                  <button
                    type="button"
                    onClick={() => setHallazgos((prev) => prev.filter((x) => x.id !== h.id))}
                    className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 cursor-pointer"
                    aria-label="Eliminar hallazgo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700">{h.descripcion}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-600 bg-sky-50/50 rounded-xl p-3">
                <div>
                  <strong>Evidencia:</strong> {h.evidencia || 'Pendiente'}
                </div>
                <div>
                  <strong>Acción:</strong> {h.accionCorrectiva || 'Pendiente'}
                </div>
                <div>
                  <strong>Responsable / Compromiso:</strong> {h.responsable || 'Por definir'} (
                  {h.fechaCompromiso})
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

interface EvaluacionAuditorProps {
  evaluacion: EvaluacionAuditorRecord;
  setEvaluacion: React.Dispatch<React.SetStateAction<EvaluacionAuditorRecord>>;
  onSaveDocument: (doc: Omit<DocumentoGuardado, 'id'>) => void;
}

export const EvaluacionAuditorView: React.FC<EvaluacionAuditorProps> = ({
  evaluacion,
  setEvaluacion,
  onSaveDocument,
}) => {
  const [aviso, setAviso] = useState('');

  const itemsAuditado = evaluacion.aspectos.filter((a) => a.evaluador === 'Auditado');
  const itemsLider = evaluacion.aspectos.filter((a) => a.evaluador === 'Auditor líder');

  const promAuditado =
    itemsAuditado.reduce((acc, a) => acc + (Number(a.puntaje) || 0), 0) /
    Math.max(1, itemsAuditado.length);
  const promLider =
    itemsLider.reduce((acc, a) => acc + (Number(a.puntaje) || 0), 0) /
    Math.max(1, itemsLider.length);

  const totalPonderado = promAuditado * 0.4 + promLider * 0.6;
  const nivelGlobal =
    totalPonderado === 0
      ? 'Pendiente de diligenciar'
      : totalPonderado >= 61
        ? 'Bueno (61 - 80)'
        : totalPonderado >= 41
          ? 'Aceptable (41 - 60)'
          : 'Por mejorar (0 - 40)';

  const actualizarPuntaje = (id: string, puntajeRaw: number) => {
    const puntaje = Math.max(0, Math.min(80, puntajeRaw));
    const calificacion: 'Bueno' | 'Aceptable' | 'Por mejorar' | '' =
      puntaje === 0 ? '' : puntaje >= 61 ? 'Bueno' : puntaje >= 41 ? 'Aceptable' : 'Por mejorar';
    setEvaluacion((prev) => ({
      ...prev,
      aspectos: prev.aspectos.map((a) => (a.id === id ? { ...a, puntaje, calificacion } : a)),
    }));
  };

  const guardarEvaluacion = () => {
    onSaveDocument({
      nombre: `Evaluación del Auditor (${evaluacion.auditorEvaluado || 'Sin nombre'} · ${evaluacion.fecha})`,
      categoria: 'Evaluación de auditor',
      fecha: evaluacion.fecha,
      contenido: `Proceso: ${evaluacion.procesoAuditado || 'Pendiente'} | Puntaje ponderado: ${totalPonderado.toFixed(1)} / 80 (${nivelGlobal})`,
    });
    setAviso('Evaluación del auditor guardada en Mis documentos.');
    setTimeout(() => setAviso(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/image_6289e83e.png"
              alt="Logo SERPAT"
              className="h-10 w-auto object-contain"
            />
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0878ce]">
                Formato SGC 2025 · Ponderación 40 % Auditado / 60 % Auditor Líder
              </span>
              <h3 className="text-xl font-extrabold text-[#073b70]">
                Evaluación de Desempeño del Auditor Interno
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={guardarEvaluacion}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Guardar
            </button>
            <button
              type="button"
              onClick={() => exportarEvaluacionAuditorPdf(evaluacion)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> PDF
            </button>
            <button
              type="button"
              onClick={() => exportarEvaluacionAuditorExcel(evaluacion)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 bg-white text-[#073b70] text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Imprimir
            </button>
            <button
              type="button"
              onClick={() => setEvaluacion({ ...EVALUACION_AUDITOR_VACIA, fecha: new Date().toISOString().slice(0, 10) })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Limpiar
            </button>
          </div>
        </div>

        {aviso && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            {aviso}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Fecha</label>
            <input
              type="date"
              value={evaluacion.fecha}
              onChange={(e) => setEvaluacion({ ...evaluacion, fecha: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Proceso auditado</label>
            <input
              type="text"
              placeholder="Proceso / Área"
              value={evaluacion.procesoAuditado}
              onChange={(e) => setEvaluacion({ ...evaluacion, procesoAuditado: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Auditor evaluado</label>
            <input
              type="text"
              placeholder="Nombre completo"
              value={evaluacion.auditorEvaluado}
              onChange={(e) => setEvaluacion({ ...evaluacion, auditorEvaluado: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Nombre del auditado</label>
            <input
              type="text"
              placeholder="Líder auditado"
              value={evaluacion.nombreAuditado}
              onChange={(e) => setEvaluacion({ ...evaluacion, nombreAuditado: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Nombre del auditor líder</label>
            <input
              type="text"
              placeholder="Auditor líder"
              value={evaluacion.nombreAuditorLider}
              onChange={(e) => setEvaluacion({ ...evaluacion, nombreAuditorLider: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
        </div>

        {/* Scale Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs bg-sky-50/70 p-3 rounded-2xl border border-sky-100">
          <strong className="text-[#073b70]">Escala oficial (0 a 80 puntos):</strong>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
            Bueno: 61 – 80
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
            Aceptable: 41 – 60
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
            Por mejorar: 0 – 40
          </span>
        </div>

        {/* Evaluation Table */}
        <div className="overflow-x-auto rounded-2xl border border-sky-100">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#073b70] text-white">
              <tr>
                <th className="p-3">Evaluador</th>
                <th className="p-3">Aspecto evaluado</th>
                <th className="p-3">Puntaje (0 - 80)</th>
                <th className="p-3">Calificación automática</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {evaluacion.aspectos.map((asp) => (
                <tr key={asp.id} className="hover:bg-sky-50/40">
                  <td className="p-3 font-bold text-[#0878ce] whitespace-nowrap">
                    {asp.evaluador} ({asp.evaluador === 'Auditado' ? '40 %' : '60 %'})
                  </td>
                  <td className="p-3 text-slate-800 font-medium">{asp.aspecto}</td>
                  <td className="p-3 w-36">
                    <input
                      type="number"
                      min={0}
                      max={80}
                      value={asp.puntaje || ''}
                      placeholder="0 - 80"
                      onChange={(e) => actualizarPuntaje(asp.id, Number(e.target.value))}
                      className="w-24 px-2.5 py-1.5 rounded-xl border border-sky-200 font-bold tabular-nums text-center"
                    />
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        asp.calificacion === 'Bueno'
                          ? 'bg-emerald-50 text-emerald-700'
                          : asp.calificacion === 'Aceptable'
                            ? 'bg-amber-50 text-amber-800'
                            : asp.calificacion === 'Por mejorar'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {asp.calificacion || 'Pendiente'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100">
            <div className="text-xs font-bold text-slate-500">Promedio Auditado (40 %)</div>
            <div className="text-xl font-extrabold text-[#073b70] tabular-nums">
              {promAuditado.toFixed(1)} / 80
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100">
            <div className="text-xs font-bold text-slate-500">Promedio Auditor Líder (60 %)</div>
            <div className="text-xl font-extrabold text-[#073b70] tabular-nums">
              {promLider.toFixed(1)} / 80
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#073b70] text-white">
            <div className="text-xs font-bold text-sky-200">Resultado Total Ponderado</div>
            <div className="text-2xl font-extrabold tabular-nums">
              {totalPonderado.toFixed(1)} / 80
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200">
            <div className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" /> Concepto Global
            </div>
            <div className="text-base font-extrabold text-teal-900 mt-0.5">{nivelGlobal}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Comentarios del auditado</label>
            <textarea
              rows={3}
              value={evaluacion.comentarios}
              onChange={(e) => setEvaluacion({ ...evaluacion, comentarios: e.target.value })}
              placeholder="Fortalezas observadas durante el ejercicio..."
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">
              Puntos de mejora para el auditor
            </label>
            <textarea
              rows={3}
              value={evaluacion.puntosMejora}
              onChange={(e) => setEvaluacion({ ...evaluacion, puntosMejora: e.target.value })}
              placeholder="Oportunidades de fortalecimiento técnico o metodológico..."
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

interface InformesAuditoriaProps {
  informe: InformeAuditoriaRecord;
  setInforme: React.Dispatch<React.SetStateAction<InformeAuditoriaRecord>>;
  hallazgos: HallazgoItem[];
  checklist: ChecklistItem[];
  indicadores: IndicadorItem[];
  planesMejora: PlanMejoramientoItem[];
  config: ConfiguracionSerpat;
  onSaveDocument: (doc: Omit<DocumentoGuardado, 'id'>) => void;
}

export const InformesAuditoriaView: React.FC<InformesAuditoriaProps> = ({
  informe,
  setInforme,
  hallazgos,
  checklist,
  indicadores,
  planesMejora,
  config,
  onSaveDocument,
}) => {
  const [vistaPrevia, setVistaPrevia] = useState(false);
  const [generandoIA, setGenerandoIA] = useState(false);
  const [errorIA, setErrorIA] = useState('');
  const [aviso, setAviso] = useState('');

  const sincronizarHallazgosYEvidencias = () => {
    const evs = checklist
      .filter((c) => c.evidencia.trim() !== '')
      .map((c) => `• [Pto ${c.numero} · ${c.resultado}] ${c.evidencia}`)
      .join('\n');
    const hals = hallazgos
      .map((h) => `• ${h.codigo} (${h.tipo} - ${h.prioridad}): ${h.descripcion}`)
      .join('\n');
    const accs = planesMejora
      .map((p) => `• ${p.hallazgoRelacionado}: ${p.accionMejora} (Resp: ${p.responsable}, Límite: ${p.fechaLimite})`)
      .join('\n');

    setInforme((prev) => ({
      ...prev,
      evidencias: evs || prev.evidencias,
      hallazgosResumen: hals || prev.hallazgosResumen,
      accionesMejora: accs || prev.accionesMejora,
    }));
    setAviso('Datos reales de Lista de verificación, Hallazgos y Planes sincronizados.');
    setTimeout(() => setAviso(''), 3000);
  };

  const redactarConIA = async () => {
    setErrorIA('');
    setGenerandoIA(true);
    try {
      const indEval = indicadores.map((i) => ({
        codigo: i.codigo,
        nombre: i.nombre,
        estado: evaluarIndicador(i, config.margenAlertaPorcentaje).estado,
      }));
      const res = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipoInforme: 'Informe de Auditoría Interna FO-CA-03',
          procesoAuditado: informe.procesoAuditado || 'Procesos SERPAT',
          auditorLider: informe.auditor || config.auditorDefecto,
          auditado: informe.responsables,
          fechaAuditoria: informe.fecha,
          criterios: informe.criterios,
          notasAdicionales: informe.actividadesRealizadas,
          checklistResumen: {
            total: checklist.length,
            cumplen: checklist.filter((c) => c.resultado === 'Cumple').length,
            noCumplen: checklist.filter((c) => c.resultado === 'No cumple').length,
          },
          hallazgos,
          acciones: planesMejora,
          indicadoresResumen: {
            evaluados: indEval.filter((x) => x.estado !== 'Pendiente de diligenciar').length,
            rojos: indEval.filter((x) => x.estado === 'No cumple'),
          },
        }),
      });
      const data = (await res.json()) as { content?: string; error?: string };
      if (!res.ok || !data.content) {
        setErrorIA(data.error || 'No fue posible generar el borrador asistido.');
        return;
      }
      setInforme((prev) => ({
        ...prev,
        conclusiones: data.content || prev.conclusiones,
      }));
      setAviso('Borrador técnico generado en Conclusiones. Puedes editarlo libremente.');
      setTimeout(() => setAviso(''), 4000);
    } catch {
      setErrorIA('Error de conexión al servidor al solicitar el borrador.');
    } finally {
      setGenerandoIA(false);
    }
  };

  const guardarInforme = () => {
    onSaveDocument({
      nombre: `Informe de Auditoría ${informe.codigoDocumental} (${informe.procesoAuditado || 'SERPAT'} · ${informe.fecha})`,
      categoria: 'Informe de auditoría',
      fecha: informe.fecha,
      contenido: `Objetivo: ${informe.objetivo || 'Pendiente'}\nHallazgos:\n${informe.hallazgosResumen || 'Sin hallazgos'}\nConclusiones:\n${informe.conclusiones || 'Pendiente'}`,
    });
    setAviso('Informe guardado en Mis documentos.');
    setTimeout(() => setAviso(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/image_6289e83e.png"
            alt="Logo SERPAT"
            className="h-9 w-auto object-contain"
          />
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0878ce]">
              Anexo 3 · Formato FO-CA-03
            </span>
            <h3 className="text-lg font-extrabold text-[#073b70]">
              Generador de Informes de Auditoría
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={sincronizarHallazgosYEvidencias}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-[#073b70] text-xs font-bold hover:bg-sky-100 cursor-pointer"
          >
            <ClipboardCheck className="w-3.5 h-3.5" /> Traer evidencias y hallazgos
          </button>
          <button
            type="button"
            disabled={generandoIA}
            onClick={redactarConIA}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />{' '}
            {generandoIA ? 'Redactando...' : 'Asistir redacción (IA)'}
          </button>
          <button
            type="button"
            onClick={() => setVistaPrevia((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 bg-white text-[#073b70] text-xs font-bold hover:bg-sky-50 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> {vistaPrevia ? 'Modo edición' : 'Vista previa'}
          </button>
          <button
            type="button"
            onClick={guardarInforme}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Guardar
          </button>
          <button
            type="button"
            onClick={() => exportarInformeAuditoriaPdf(informe)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={() => exportarInformeAuditoriaExcel(informe)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 bg-white text-[#073b70] text-xs font-bold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Imprimir
          </button>
        </div>
      </div>

      {errorIA && (
        <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
          {errorIA}
        </div>
      )}
      {aviso && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          {aviso}
        </div>
      )}

      {vistaPrevia ? (
        <div className="bg-white rounded-3xl border border-sky-200 shadow-md p-8 space-y-6 max-w-4xl mx-auto">
          {/* Formal Preview Header */}
          <div className="grid grid-cols-12 border border-slate-300 rounded-xl overflow-hidden text-xs">
            <div className="col-span-3 p-4 flex items-center justify-center border-r border-slate-300 bg-white">
              <img
                src="/assets/aistudio/image_6289e83e.png"
                alt="Logo SERPAT"
                className="h-12 w-auto object-contain"
              />
            </div>
            <div className="col-span-6 p-4 flex flex-col justify-center items-center text-center border-r border-slate-300">
              <div className="font-extrabold text-[#073b70] text-sm">
                SERPAT SERVICIOS DE PATOLOGÍA S.A.S.
              </div>
              <div className="font-bold text-slate-700 mt-1">INFORME DE AUDITORÍA INTERNA</div>
            </div>
            <div className="col-span-3 p-3 space-y-1 bg-slate-50">
              <div>
                <strong>Código:</strong> {informe.codigoDocumental}
              </div>
              <div>
                <strong>Versión:</strong> {informe.version}
              </div>
              <div>
                <strong>Fecha:</strong> {informe.fecha}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-sky-50/50 p-4 rounded-2xl border border-sky-100">
            <div>
              <strong>Proceso auditado:</strong> {informe.procesoAuditado || 'Pendiente de diligenciar'}
            </div>
            <div>
              <strong>Auditor responsable:</strong> {informe.auditor || 'Pendiente de diligenciar'}
            </div>
            <div>
              <strong>Responsables / Auditados:</strong>{' '}
              {informe.responsables || 'Pendiente de diligenciar'}
            </div>
            <div>
              <strong>Criterios:</strong> {informe.criterios || 'Pendiente de diligenciar'}
            </div>
          </div>

          {[
            ['1. Objetivo de la auditoría', informe.objetivo],
            ['2. Alcance', informe.alcance],
            ['3. Actividades realizadas', informe.actividadesRealizadas],
            ['4. Evidencias recopiladas', informe.evidencias],
            ['5. Hallazgos identificados', informe.hallazgosResumen],
            ['6. Conclusiones', informe.conclusiones],
            ['7. Recomendaciones', informe.recomendaciones],
            ['8. Acciones de mejora', informe.accionesMejora],
          ].map(([titulo, val]) => (
            <div key={titulo} className="space-y-1 border-b border-slate-100 pb-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#073b70]">
                {titulo}
              </h4>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {val || 'Pendiente de diligenciar'}
              </p>
            </div>
          ))}

          {/* Signatures */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 text-center text-xs">
            {[
              ['Auditor Interno', informe.firmaAuditor],
              ['Líder del Proceso', informe.firmaLiderProceso],
              ['Auditado', informe.firmaAuditado],
              ['Coordinador de Calidad', informe.firmaCoordinadorCalidad],
            ].map(([rol, nombre]) => (
              <div key={rol} className="pt-8 border-t border-slate-400">
                <div className="font-bold text-[#073b70]">{nombre || '________________'}</div>
                <div className="text-slate-500">{rol}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Código documental</label>
              <input
                type="text"
                value={informe.codigoDocumental}
                onChange={(e) => setInforme({ ...informe, codigoDocumental: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Versión</label>
              <input
                type="text"
                value={informe.version}
                onChange={(e) => setInforme({ ...informe, version: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Fecha</label>
              <input
                type="date"
                value={informe.fecha}
                onChange={(e) => setInforme({ ...informe, fecha: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Proceso auditado</label>
              <input
                type="text"
                placeholder="Ej. Laboratorio de Patología"
                value={informe.procesoAuditado}
                onChange={(e) => setInforme({ ...informe, procesoAuditado: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Auditor</label>
              <input
                type="text"
                value={informe.auditor}
                onChange={(e) => setInforme({ ...informe, auditor: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Responsables / Auditados</label>
              <input
                type="text"
                value={informe.responsables}
                onChange={(e) => setInforme({ ...informe, responsables: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Criterios</label>
              <input
                type="text"
                value={informe.criterios}
                onChange={(e) => setInforme({ ...informe, criterios: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Objetivo</label>
              <textarea
                rows={2}
                value={informe.objetivo}
                onChange={(e) => setInforme({ ...informe, objetivo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Alcance</label>
              <textarea
                rows={2}
                value={informe.alcance}
                onChange={(e) => setInforme({ ...informe, alcance: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Actividades realizadas</label>
              <textarea
                rows={3}
                value={informe.actividadesRealizadas}
                onChange={(e) => setInforme({ ...informe, actividadesRealizadas: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Evidencias recopiladas</label>
              <textarea
                rows={3}
                value={informe.evidencias}
                onChange={(e) => setInforme({ ...informe, evidencias: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Hallazgos identificados</label>
              <textarea
                rows={4}
                value={informe.hallazgosResumen}
                onChange={(e) => setInforme({ ...informe, hallazgosResumen: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Conclusiones</label>
              <textarea
                rows={4}
                value={informe.conclusiones}
                onChange={(e) => setInforme({ ...informe, conclusiones: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Recomendaciones</label>
              <textarea
                rows={3}
                value={informe.recomendaciones}
                onChange={(e) => setInforme({ ...informe, recomendaciones: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Acciones de mejora</label>
              <textarea
                rows={3}
                value={informe.accionesMejora}
                onChange={(e) => setInforme({ ...informe, accionesMejora: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-sky-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2 border-t border-sky-100">
            <input
              type="text"
              placeholder="Firma Auditor Interno"
              value={informe.firmaAuditor}
              onChange={(e) => setInforme({ ...informe, firmaAuditor: e.target.value })}
              className="px-3 py-2 rounded-xl border border-sky-200"
            />
            <input
              type="text"
              placeholder="Firma Líder del Proceso"
              value={informe.firmaLiderProceso}
              onChange={(e) => setInforme({ ...informe, firmaLiderProceso: e.target.value })}
              className="px-3 py-2 rounded-xl border border-sky-200"
            />
            <input
              type="text"
              placeholder="Firma Auditado"
              value={informe.firmaAuditado}
              onChange={(e) => setInforme({ ...informe, firmaAuditado: e.target.value })}
              className="px-3 py-2 rounded-xl border border-sky-200"
            />
            <input
              type="text"
              placeholder="Firma Coordinador de Calidad"
              value={informe.firmaCoordinadorCalidad}
              onChange={(e) => setInforme({ ...informe, firmaCoordinadorCalidad: e.target.value })}
              className="px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setInforme({ ...INFORME_AUDITORIA_VACIO, fecha: new Date().toISOString().slice(0, 10) })}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
            >
              Reiniciar plantilla FO-CA-03
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface PlanesMejoramientoProps {
  planes: PlanMejoramientoItem[];
  setPlanes: React.Dispatch<React.SetStateAction<PlanMejoramientoItem[]>>;
  hallazgos: HallazgoItem[];
  onSaveDocument: (doc: Omit<DocumentoGuardado, 'id'>) => void;
}

export const PlanesMejoramientoView: React.FC<PlanesMejoramientoProps> = ({
  planes,
  setPlanes,
  hallazgos,
  onSaveDocument,
}) => {
  const hoy = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState<Omit<PlanMejoramientoItem, 'id'>>({
    hallazgoRelacionado: '',
    accionMejora: '',
    responsable: '',
    fechaInicio: hoy,
    fechaLimite: hoy,
    evidencia: '',
    estado: 'Pendiente',
    porcentajeAvance: 0,
    fechaCierre: '',
  });
  const [aviso, setAviso] = useState('');

  const evaluados = useMemo(
    () =>
      planes.map((p) => {
        const vencido = p.estado !== 'Cerrado' && p.fechaLimite && p.fechaLimite < hoy;
        return { ...p, vencido };
      }),
    [planes, hoy]
  );

  const agregar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.accionMejora.trim()) return;
    setPlanes((prev) => [{ id: `pm-${Date.now()}`, ...form }, ...prev]);
    setForm({
      hallazgoRelacionado: '',
      accionMejora: '',
      responsable: '',
      fechaInicio: hoy,
      fechaLimite: hoy,
      evidencia: '',
      estado: 'Pendiente',
      porcentajeAvance: 0,
      fechaCierre: '',
    });
  };

  return (
    <div className="space-y-6">
      {evaluados.some((p) => p.vencido) && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs font-bold text-rose-900">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          Hay acciones de mejoramiento cuya fecha límite ya venció. Actualiza su evidencia o cierra
          la acción una vez verificada la eficacia.
        </div>
      )}

      <form
        onSubmit={agregar}
        className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-4 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-extrabold text-[#073b70] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#0878ce]" /> Nuevo Plan de Mejoramiento
          </h3>
          <button
            type="button"
            onClick={() => {
              onSaveDocument({
                nombre: `Planes de Mejoramiento SERPAT (${hoy})`,
                categoria: 'Plan de mejoramiento',
                fecha: hoy,
                contenido: `Total planes: ${planes.length} | Cerrados: ${planes.filter((p) => p.estado === 'Cerrado').length}`,
              });
              setAviso('Planes de mejoramiento guardados en Mis documentos.');
              setTimeout(() => setAviso(''), 3000);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Archivar en documentos
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Hallazgo relacionado</label>
            <input
              list="hallazgos-lista"
              placeholder="Ej. HAL-01 o Indicador IG-05"
              value={form.hallazgoRelacionado}
              onChange={(e) => setForm({ ...form, hallazgoRelacionado: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
            <datalist id="hallazgos-lista">
              {hallazgos.map((h) => (
                <option key={h.id} value={`${h.codigo} · ${h.proceso}`} />
              ))}
            </datalist>
          </div>
          <div className="md:col-span-2">
            <label className="block font-bold text-slate-600 mb-1">Acción de mejora *</label>
            <input
              type="text"
              required
              placeholder="Describe la acción correctiva, preventiva o de mejora sobre la causa raíz..."
              value={form.accionMejora}
              onChange={(e) => setForm({ ...form, accionMejora: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Responsable</label>
            <input
              type="text"
              placeholder="Responsable de ejecutar"
              value={form.responsable}
              onChange={(e) => setForm({ ...form, responsable: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Fecha inicio</label>
            <input
              type="date"
              value={form.fechaInicio}
              onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Fecha límite</label>
            <input
              type="date"
              value={form.fechaLimite}
              onChange={(e) => setForm({ ...form, fechaLimite: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#073b70] text-white font-bold hover:bg-[#0878ce] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Registrar acción de mejora
          </button>
        </div>
      </form>

      {aviso && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          {aviso}
        </div>
      )}

      <div className="space-y-3">
        {evaluados.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-sky-200 p-8 text-center text-sm text-slate-500">
            No hay planes de mejoramiento activos aún. Crea uno arriba o desde el módulo de
            Hallazgos / Cuadro de Mando.
          </div>
        ) : (
          evaluados.map((plan) => (
            <div
              key={plan.id}
              className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold text-[#0878ce]">
                    {plan.hallazgoRelacionado || 'Mejora continua'}
                  </span>
                  <h4 className="text-sm font-bold text-[#073b70]">{plan.accionMejora}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={plan.vencido && plan.estado !== 'Cerrado' ? 'Vencido' : plan.estado}
                    onChange={(e) => {
                      const st = e.target.value as PlanMejoramientoItem['estado'];
                      setPlanes((prev) =>
                        prev.map((x) =>
                          x.id === plan.id
                            ? {
                                ...x,
                                estado: st,
                                porcentajeAvance: st === 'Cerrado' ? 100 : x.porcentajeAvance,
                                fechaCierre: st === 'Cerrado' ? hoy : x.fechaCierre,
                              }
                            : x
                        )
                      );
                    }}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold ${
                      plan.estado === 'Cerrado'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : plan.vencido
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="En ejecución">En ejecución</option>
                    <option value="Cerrado">Cerrado</option>
                    <option value="Vencido">Vencido</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setPlanes((prev) => prev.filter((x) => x.id !== plan.id))}
                    className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 cursor-pointer"
                    aria-label="Eliminar plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress bar + slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Avance de ejecución</span>
                  <span className="tabular-nums text-[#073b70]">{plan.porcentajeAvance} %</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-sky-100 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      plan.porcentajeAvance === 100 ? 'bg-emerald-600' : 'bg-[#0878ce]'
                    }`}
                    style={{ width: `${plan.porcentajeAvance}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={plan.porcentajeAvance}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPlanes((prev) =>
                      prev.map((x) =>
                        x.id === plan.id
                          ? {
                              ...x,
                              porcentajeAvance: val,
                              estado: val === 100 ? 'Cerrado' : val > 0 ? 'En ejecución' : 'Pendiente',
                              fechaCierre: val === 100 ? hoy : x.fechaCierre,
                            }
                          : x
                      )
                    );
                  }}
                  className="w-full accent-[#0878ce]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Evidencia de cumplimiento..."
                  value={plan.evidencia}
                  onChange={(e) =>
                    setPlanes((prev) =>
                      prev.map((x) => (x.id === plan.id ? { ...x, evidencia: e.target.value } : x))
                    )
                  }
                  className="px-3 py-1.5 rounded-xl border border-sky-200 md:col-span-2"
                />
                <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-sky-50 text-slate-600">
                  <span>Límite: {plan.fechaLimite}</span>
                  <span>{plan.fechaCierre ? `Cierre: ${plan.fechaCierre}` : plan.responsable}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
