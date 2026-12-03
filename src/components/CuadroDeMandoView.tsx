import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Download,
  Edit3,
  FileSpreadsheet,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Printer,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import {
  ConfiguracionSerpat,
  Dimension,
  DocumentoGuardado,
  EstadoSemaforo,
  IndicadorItem,
  PerspectivaCMI,
  PlanMejoramientoItem,
  Sentido,
} from '../types/serpat';
import {
  evaluarEstadoProcedimiento,
  evaluarIndicador,
  formatearResultado,
} from '../utils/calculations';
import {
  exportarCsv,
  exportarCuadroMandoExcel,
  exportarCuadroMandoPdf,
} from '../utils/exportTools';

interface CuadroDeMandoViewProps {
  indicadores: IndicadorItem[];
  setIndicadores: React.Dispatch<React.SetStateAction<IndicadorItem[]>>;
  planesMejora: PlanMejoramientoItem[];
  setPlanesMejora: React.Dispatch<React.SetStateAction<PlanMejoramientoItem[]>>;
  config: ConfiguracionSerpat;
  onSaveDocument: (doc: Omit<DocumentoGuardado, 'id'>) => void;
  onResetIndicadores: () => void;
}

const PERSPECTIVAS: PerspectivaCMI[] = [
  'Financiera',
  'Clientes',
  'Procesos internos',
  'Aprendizaje y crecimiento',
];

function etiquetaCMU(estado: EstadoSemaforo): string {
  switch (estado) {
    case 'Cumple':
      return 'Cumple';
    case 'Alerta':
      return 'En riesgo';
    case 'No cumple':
      return 'No cumple';
    default:
      return 'Sin datos';
  }
}

function estiloCeldaSemaforo(estado: EstadoSemaforo): string {
  switch (estado) {
    case 'Cumple':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Alerta':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'No cumple':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}

function badgePerspectiva(p: PerspectivaCMI): string {
  switch (p) {
    case 'Financiera':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Clientes':
      return 'bg-sky-50 text-[#0878ce] border-sky-200';
    case 'Procesos internos':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Aprendizaje y crecimiento':
      return 'bg-teal-50 text-teal-800 border-teal-200';
  }
}

export const CuadroDeMandoView: React.FC<CuadroDeMandoViewProps> = ({
  indicadores,
  setIndicadores,
  planesMejora,
  setPlanesMejora,
  config,
  onSaveDocument,
  onResetIndicadores,
}) => {
  // Por defecto muestra exactamente el Cuadro de Mando de Talento Humano (SSP-CMU-01, 24 indicadores, 8 procedimientos)
  const [tableroActivo, setTableroActivo] = useState<'talento_humano' | 'auditoria' | 'todos'>(
    'talento_humano'
  );
  const [hojaActiva, setHojaActiva] = useState<
    'cuadro' | 'registro' | 'perspectivas' | 'como_usar'
  >('cuadro');
  const [perspectivaFiltro, setPerspectivaFiltro] = useState<string>('Todas');
  const [periodoEvaluado, setPeriodoEvaluado] = useState<string>(config.periodoDefecto || '');
  const [margenLocal, setMargenLocal] = useState<number>(config.margenAlertaPorcentaje || 10);
  const [modoPresentacion, setModoPresentacion] = useState(false);
  const [aviso, setAviso] = useState('');

  // Modal automático para indicador en Rojo (No cumple)
  const [alertaRojoModal, setAlertaRojoModal] = useState<{
    indicadorId: string;
    codigo: string;
    nombre: string;
    observacion: string;
    accion: string;
    responsable: string;
    fechaSeguimiento: string;
  } | null>(null);

  const indicadoresTablero = useMemo(() => {
    return indicadores.filter((ind) =>
      tableroActivo === 'todos' ? true : ind.tablero === tableroActivo
    );
  }, [indicadores, tableroActivo]);

  const evaluados = useMemo(
    () =>
      indicadoresTablero.map((ind) => ({
        ...ind,
        evaluacion: evaluarIndicador(ind, margenLocal),
      })),
    [indicadoresTablero, margenLocal]
  );

  const filtradosPorPerspectiva = useMemo(() => {
    if (perspectivaFiltro === 'Todas') return evaluados;
    return evaluados.filter((e) => e.perspectiva === perspectivaFiltro);
  }, [evaluados, perspectivaFiltro]);

  // Resumen General (exacto al formato SSP-CMU-01)
  const totalInd = filtradosPorPerspectiva.length;
  const cumplenCount = filtradosPorPerspectiva.filter(
    (i) => i.evaluacion.estado === 'Cumple'
  ).length;
  const riesgoCount = filtradosPorPerspectiva.filter(
    (i) => i.evaluacion.estado === 'Alerta'
  ).length;
  const noCumplenCount = filtradosPorPerspectiva.filter(
    (i) => i.evaluacion.estado === 'No cumple'
  ).length;
  const sinDatosCount = filtradosPorPerspectiva.filter(
    (i) => i.evaluacion.estado === 'Pendiente de diligenciar'
  ).length;
  const evaluadosConDatos = totalInd - sinDatosCount;
  const cumplimientoGlobal =
    evaluadosConDatos > 0 ? `${Math.round((cumplenCount / evaluadosConDatos) * 100)} %` : '–';

  // Procedimientos en el orden oficial del documento
  const procedimientosLista = useMemo(() => {
    const orden = Array.from(new Set(filtradosPorPerspectiva.map((e) => e.procedimiento)));
    return orden.map((proc, index) => {
      const sub = filtradosPorPerspectiva.filter((e) => e.procedimiento === proc);
      const ef = sub.find((s) => s.dimension === 'Eficacia');
      const efi = sub.find((s) => s.dimension === 'Eficiencia');
      const efe = sub.find((s) => s.dimension === 'Efectividad');
      const estados = sub.map((s) => s.evaluacion.estado);
      const cumplenProc = estados.filter((st) => st === 'Cumple').length;
      const conDatosProc = estados.filter((st) => st !== 'Pendiente de diligenciar').length;
      const pctProc =
        conDatosProc > 0 ? `${Math.round((cumplenProc / conDatosProc) * 100)} %` : '–';
      const estadoProc = evaluarEstadoProcedimiento(estados);
      const perspectivasProc = Array.from(new Set(sub.map((s) => s.perspectiva)));

      return {
        numero: index + 1,
        procedimiento: proc,
        perspectivas: perspectivasProc,
        eficacia: ef?.evaluacion.estado ?? 'Pendiente de diligenciar',
        eficiencia: efi?.evaluacion.estado ?? 'Pendiente de diligenciar',
        efectividad: efe?.evaluacion.estado ?? 'Pendiente de diligenciar',
        cumplen: cumplenProc,
        totalDims: sub.length,
        pct: pctProc,
        estadoProc,
        // Para gráfica horizontal página 2
        chartCumple: cumplenProc,
        chartRiesgo: estados.filter((st) => st === 'Alerta').length,
        chartNoCumple: estados.filter((st) => st === 'No cumple').length,
        chartSinDatos: estados.filter((st) => st === 'Pendiente de diligenciar').length,
        shortProc:
          proc.includes('Preselección')
            ? 'Selección y vinculación'
            : proc.includes('Seguridad y salud')
              ? 'SST'
              : proc.includes('Bienestar')
                ? 'Bienestar'
                : proc.includes('Nómina')
                  ? 'Nómina y financiero'
                  : proc,
      };
    });
  }, [filtradosPorPerspectiva]);

  // Resultados por Dimensión (Eficacia, Eficiencia, Efectividad)
  const dimensionesResumen = useMemo(() => {
    const defs: Array<{ dim: Dimension; mide: string }> = [
      { dim: 'Eficacia', mide: 'Logro de lo planeado (resultados vs. metas)' },
      { dim: 'Eficiencia', mide: 'Uso de recursos: tiempo, dinero, cupos' },
      { dim: 'Efectividad', mide: 'Impacto real en personas y organización' },
    ];
    return defs.map(({ dim, mide }) => {
      const sub = filtradosPorPerspectiva.filter((e) => e.dimension === dim);
      const c = sub.filter((e) => e.evaluacion.estado === 'Cumple').length;
      const r = sub.filter((e) => e.evaluacion.estado === 'Alerta').length;
      const n = sub.filter((e) => e.evaluacion.estado === 'No cumple').length;
      const s = sub.filter((e) => e.evaluacion.estado === 'Pendiente de diligenciar').length;
      const ev = sub.length - s;
      return {
        dim,
        mide,
        total: sub.length,
        cumple: c,
        riesgo: r,
        noCumple: n,
        sinDatos: s,
        pct: ev > 0 ? `${Math.round((c / ev) * 100)} %` : '–',
      };
    });
  }, [filtradosPorPerspectiva]);

  // Agrupación por Perspectiva CMI (Financiera, Clientes, Procesos internos, Aprendizaje y crecimiento)
  const resumenPorPerspectiva = useMemo(() => {
    return PERSPECTIVAS.map((p) => {
      const sub = evaluados.filter((e) => e.perspectiva === p);
      const procedimientosUnicos = Array.from(new Set(sub.map((s) => s.procedimiento)));
      const c = sub.filter((e) => e.evaluacion.estado === 'Cumple').length;
      const r = sub.filter((e) => e.evaluacion.estado === 'Alerta').length;
      const n = sub.filter((e) => e.evaluacion.estado === 'No cumple').length;
      const s = sub.filter((e) => e.evaluacion.estado === 'Pendiente de diligenciar').length;
      const ev = sub.length - s;
      return {
        perspectiva: p,
        indicadores: sub,
        procedimientos: procedimientosUnicos,
        total: sub.length,
        cumple: c,
        riesgo: r,
        noCumple: n,
        sinDatos: s,
        pct: ev > 0 ? `${Math.round((c / ev) * 100)} %` : '–',
      };
    });
  }, [evaluados]);

  const actualizarCampoIndicador = (
    ind: IndicadorItem,
    campo:
      | 'numerador'
      | 'denominador'
      | 'meta'
      | 'sentido'
      | 'unidad'
      | 'perspectiva'
      | 'frecuencia'
      | 'responsable'
      | 'observacion'
      | 'accion',
    valor: string
  ) => {
    const actualizado: IndicadorItem =
      campo === 'meta'
        ? { ...ind, meta: Number(valor) || 0 }
        : campo === 'sentido'
          ? { ...ind, sentido: valor as Sentido }
          : campo === 'perspectiva'
            ? { ...ind, perspectiva: valor as PerspectivaCMI }
            : { ...ind, [campo]: valor };

    setIndicadores((prev) => prev.map((x) => (x.id === ind.id ? actualizado : x)));
  };

  const verificarAlertaRojo = (ind: IndicadorItem) => {
    const ev = evaluarIndicador(ind, margenLocal);
    if (ev.estado === 'No cumple' && !ind.accion.trim()) {
      setAlertaRojoModal({
        indicadorId: ind.id,
        codigo: ind.codigo,
        nombre: ind.nombre,
        observacion: ind.observacion,
        accion: ind.accion,
        responsable: ind.responsable,
        fechaSeguimiento: ind.fechaSeguimiento || new Date().toISOString().slice(0, 10),
      });
    }
  };

  const guardarModalRojo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertaRojoModal) return;
    setIndicadores((prev) =>
      prev.map((x) =>
        x.id === alertaRojoModal.indicadorId
          ? {
              ...x,
              observacion: alertaRojoModal.observacion,
              accion: alertaRojoModal.accion,
              responsable: alertaRojoModal.responsable,
              fechaSeguimiento: alertaRojoModal.fechaSeguimiento,
            }
          : x
      )
    );
    if (alertaRojoModal.accion.trim()) {
      const hoy = new Date().toISOString().slice(0, 10);
      setPlanesMejora((prev) => [
        {
          id: `pm-cmu-${Date.now()}`,
          hallazgoRelacionado: `Indicador en Rojo ${alertaRojoModal.codigo} · ${alertaRojoModal.nombre}`,
          accionMejora: alertaRojoModal.accion,
          responsable: alertaRojoModal.responsable,
          fechaInicio: hoy,
          fechaLimite: alertaRojoModal.fechaSeguimiento || hoy,
          evidencia: alertaRojoModal.observacion,
          estado: 'Pendiente',
          porcentajeAvance: 0,
          fechaCierre: '',
        },
        ...prev,
      ]);
    }
    setAlertaRojoModal(null);
    setAviso(`Acción registrada en seguimiento para ${alertaRojoModal.codigo}.`);
    setTimeout(() => setAviso(''), 3500);
  };

  const tituloDinamico =
    tableroActivo === 'talento_humano'
      ? 'CUADRO DE MANDO · PROCESO DE TALENTO HUMANO'
      : tableroActivo === 'auditoria'
        ? 'CUADRO DE MANDO · AUDITORÍA INTERNA (SSP-MN-01)'
        : 'CUADRO DE MANDO INTEGRAL CONSOLIDADO SERPAT';

  const codigoDinamico = tableroActivo === 'auditoria' ? 'SSP-MN-01' : 'SSP-CMU-01';

  return (
    <div
      className={`space-y-5 ${
        modoPresentacion ? 'fixed inset-0 z-40 bg-[#f4f9fd] overflow-y-auto p-5 lg:p-8' : ''
      }`}
    >
      {/* Top Action & Sheet Switcher Bar */}
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHojaActiva('cuadro')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              hojaActiva === 'cuadro'
                ? 'bg-[#1f4e78] text-white shadow-sm'
                : 'bg-sky-50 text-[#073b70] hover:bg-sky-100'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Cuadro de mando
          </button>
          <button
            type="button"
            onClick={() => setHojaActiva('registro')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              hojaActiva === 'registro'
                ? 'bg-[#1f4e78] text-white shadow-sm'
                : 'bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Registro de indicadores (Editar)
          </button>
          <button
            type="button"
            onClick={() => setHojaActiva('perspectivas')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              hojaActiva === 'perspectivas'
                ? 'bg-[#1f4e78] text-white shadow-sm'
                : 'bg-sky-50 text-[#073b70] hover:bg-sky-100'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Por Perspectiva CMI
          </button>
          <button
            type="button"
            onClick={() => setHojaActiva('como_usar')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              hojaActiva === 'como_usar'
                ? 'bg-[#1f4e78] text-white shadow-sm'
                : 'bg-sky-50 text-[#073b70] hover:bg-sky-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Cómo usar
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={tableroActivo}
            onChange={(e) =>
              setTableroActivo(e.target.value as 'talento_humano' | 'auditoria' | 'todos')
            }
            className="px-3 py-2 rounded-xl border border-sky-200 text-xs font-bold text-[#073b70] bg-white"
          >
            <option value="talento_humano">SSP-CMU-01 · Talento Humano (24)</option>
            <option value="auditoria">SSP-MN-01 · Auditoría Interna (15)</option>
            <option value="todos">Consolidado Completo (39)</option>
          </select>

          <select
            value={perspectivaFiltro}
            onChange={(e) => setPerspectivaFiltro(e.target.value)}
            className="px-3 py-2 rounded-xl border border-sky-200 text-xs font-bold text-[#073b70] bg-white"
          >
            <option value="Todas">Perspectiva CMI: Todas</option>
            {PERSPECTIVAS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setModoPresentacion((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-sky-200 bg-white text-[#073b70] text-xs font-bold hover:bg-sky-50 cursor-pointer"
          >
            {modoPresentacion ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" /> Salir
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" /> Presentación
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              exportarCuadroMandoPdf(
                indicadoresTablero,
                margenLocal,
                periodoEvaluado,
                tituloDinamico,
                codigoDinamico
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Descargar PDF Original
          </button>
          <button
            type="button"
            onClick={() =>
              exportarCuadroMandoExcel(
                indicadoresTablero,
                planesMejora,
                margenLocal,
                periodoEvaluado
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-sky-200 bg-white text-[#073b70] text-xs font-bold hover:bg-sky-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Imprimir
          </button>
        </div>
      </div>

      {aviso && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
          {aviso}
        </div>
      )}

      {/* ==================== OFFICIAL INSTITUTIONAL DOCUMENT FRAME (SSP-CMU-01) ==================== */}
      <div className="bg-white rounded-3xl border border-slate-300 shadow-sm overflow-hidden">
        {/* Top Formal Header Box identical to PDF Page 1 & Page 4 */}
        <div className="p-4 lg:p-6 pb-3">
          <div className="grid grid-cols-1 md:grid-cols-12 border border-slate-700 text-xs">
            <div className="md:col-span-3 p-3 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-700 bg-white">
              <img
                src="/assets/aistudio/image_6289e83e.png"
                alt="Logo SerPAT"
                className="h-12 w-auto object-contain"
              />
            </div>
            <div className="md:col-span-6 grid grid-rows-2 border-b md:border-b-0 md:border-r border-slate-700 text-center">
              <div className="p-2.5 font-extrabold text-sm text-slate-900 border-b border-slate-700 flex items-center justify-center">
                SERPAT SERVICIOS DE PATOLOGÍA
              </div>
              <div className="p-2.5 font-extrabold text-xs text-slate-800 flex items-center justify-center">
                {hojaActiva === 'registro'
                  ? 'REGISTRO DE INDICADORES · PROCESO DE TALENTO HUMANO'
                  : tituloDinamico}
              </div>
            </div>
            <div className="md:col-span-3 grid grid-rows-3 text-center font-bold text-slate-800">
              <div className="p-1.5 border-b border-slate-700 flex items-center justify-center">
                Código: {codigoDinamico}
              </div>
              <div className="p-1.5 border-b border-slate-700 flex items-center justify-center">
                Versión: {tableroActivo === 'auditoria' ? '01' : '02'}
              </div>
              <div className="p-1.5 flex items-center justify-center">
                Fecha: {tableroActivo === 'auditoria' ? '12/11/2026' : '30/11/2026'}
              </div>
            </div>
          </div>
        </div>

        {/* ==================== TAB 1: CUADRO DE MANDO (SSP-CMU-01) ==================== */}
        {hojaActiva === 'cuadro' && (
          <div className="p-4 lg:p-6 pt-2 space-y-5">
            {/* Dark Blue Title Strip */}
            <div className="border border-slate-300">
              <div className="bg-[#1f4e78] text-white text-center font-extrabold text-sm py-1.5 tracking-wide">
                {tableroActivo === 'talento_humano'
                  ? 'CUADRO DE MANDO DE TALENTO HUMANO'
                  : 'CUADRO DE MANDO INTEGRAL SERPAT'}
              </div>
              <div className="bg-slate-100 text-center italic text-[11px] text-slate-600 py-1">
                {totalInd} indicadores: {procedimientosLista.length} procedimientos × 3 dimensiones
                (eficacia, eficiencia y efectividad)
              </div>
              <div className="p-2.5 flex flex-wrap items-center justify-between gap-3 text-xs bg-white">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#1f4e78]">Periodo evaluado:</span>
                  <input
                    type="text"
                    value={periodoEvaluado}
                    onChange={(e) => setPeriodoEvaluado(e.target.value)}
                    placeholder="← escriba el periodo (ej.: 2026 – II semestre)"
                    className="px-3 py-1 bg-amber-100/90 border border-amber-300 text-slate-900 font-semibold w-72 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#1f4e78]">Margen de alerta:</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={margenLocal}
                    onChange={(e) => setMargenLocal(Number(e.target.value) || 0)}
                    className="w-16 px-2 py-1 bg-sky-50 border border-sky-300 text-center font-bold text-[#1f4e78] tabular-nums"
                  />
                  <span className="font-bold text-[#1f4e78]">%</span>
                </div>
              </div>
            </div>

            {/* RESUMEN GENERAL */}
            <div className="border border-slate-300 overflow-hidden">
              <div className="bg-[#1f4e78] text-white font-extrabold text-xs px-3 py-1.5 uppercase">
                RESUMEN GENERAL
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 text-center text-xs">
                <div className="border-r border-b lg:border-b-0 border-slate-200">
                  <div className="bg-slate-600 text-white font-bold py-1.5 px-2">
                    Total indicadores
                  </div>
                  <div className="py-3 text-2xl font-extrabold text-slate-900 tabular-nums">
                    {totalInd}
                  </div>
                </div>
                <div className="border-r border-b lg:border-b-0 border-slate-200">
                  <div className="bg-slate-600 text-white font-bold py-1.5 px-2">
                    Cumplimiento global
                  </div>
                  <div className="py-3 text-2xl font-extrabold text-slate-900 tabular-nums">
                    {cumplimientoGlobal}
                  </div>
                </div>
                <div className="border-r border-b lg:border-b-0 border-slate-200">
                  <div className="bg-emerald-600 text-white font-bold py-1.5 px-2">Cumplen</div>
                  <div className="py-3 text-2xl font-extrabold text-emerald-700 tabular-nums">
                    {cumplenCount}
                  </div>
                </div>
                <div className="border-r border-b sm:border-b-0 border-slate-200">
                  <div className="bg-amber-600 text-white font-bold py-1.5 px-2">En riesgo</div>
                  <div className="py-3 text-2xl font-extrabold text-amber-700 tabular-nums">
                    {riesgoCount}
                  </div>
                </div>
                <div className="border-r border-slate-200">
                  <div className="bg-rose-600 text-white font-bold py-1.5 px-2">No cumplen</div>
                  <div className="py-3 text-2xl font-extrabold text-rose-700 tabular-nums">
                    {noCumplenCount}
                  </div>
                </div>
                <div>
                  <div className="bg-slate-500 text-white font-bold py-1.5 px-2">Sin datos</div>
                  <div className="py-3 text-2xl font-extrabold text-slate-600 tabular-nums">
                    {sinDatosCount}
                  </div>
                </div>
              </div>
            </div>

            {/* ORGANIZACIÓN POR PERSPECTIVAS CMI (Financiera · Clientes · Procesos internos · Aprendizaje) */}
            <div className="border border-slate-300 overflow-hidden">
              <div className="bg-[#1f4e78] text-white font-extrabold text-xs px-3 py-1.5 flex items-center justify-between">
                <span>
                  ORGANIZACIÓN POR PERSPECTIVAS DEL CUADRO DE MANDO (FINANCIERO · CLIENTE · PROCESO
                  INTERNO · APRENDIZAJE)
                </span>
                <span className="text-[10px] font-normal text-sky-200">
                  Haz clic en una perspectiva para filtrar
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-xs">
                {resumenPorPerspectiva.map((item) => {
                  const activa = perspectivaFiltro === item.perspectiva;
                  return (
                    <button
                      key={item.perspectiva}
                      type="button"
                      onClick={() =>
                        setPerspectivaFiltro((prev) =>
                          prev === item.perspectiva ? 'Todas' : item.perspectiva
                        )
                      }
                      className={`p-3.5 text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
                        activa ? 'bg-sky-50 ring-2 ring-inset ring-[#0878ce]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${badgePerspectiva(
                            item.perspectiva
                          )}`}
                        >
                          {item.perspectiva}
                        </span>
                        <span className="font-extrabold text-[#1f4e78] tabular-nums">
                          {item.pct} ({item.total} ind.)
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 leading-snug">
                        <strong>Procedimientos:</strong>{' '}
                        {item.procedimientos.length > 0
                          ? item.procedimientos.join(' · ')
                          : 'Sin indicadores en este tablero'}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold tabular-nums pt-1">
                        <span className="text-emerald-700">✓ {item.cumple}</span>
                        <span className="text-amber-700">⚠ {item.riesgo}</span>
                        <span className="text-rose-700">✕ {item.noCumple}</span>
                        <span className="text-slate-500">○ {item.sinDatos} Sin datos</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SEMÁFORO POR PROCEDIMIENTO (Page 1 exact table) */}
            <div className="border border-slate-300 overflow-hidden">
              <div className="bg-[#1f4e78] text-white font-extrabold text-xs px-3 py-1.5 uppercase">
                SEMÁFORO POR PROCEDIMIENTO
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-600 text-white">
                    <tr>
                      <th className="p-2 border border-slate-300 text-center w-10">N.º</th>
                      <th className="p-2 border border-slate-300">Procedimiento</th>
                      <th className="p-2 border border-slate-300">Perspectiva CMI</th>
                      <th className="p-2 border border-slate-300 text-center">Eficacia</th>
                      <th className="p-2 border border-slate-300 text-center">Eficiencia</th>
                      <th className="p-2 border border-slate-300 text-center">Efectividad</th>
                      <th className="p-2 border border-slate-300 text-center">Cumplen (de 3)</th>
                      <th className="p-2 border border-slate-300 text-center">% de cumplimiento</th>
                      <th className="p-2 border border-slate-300 text-center">
                        Estado del procedimiento
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {procedimientosLista.map((row) => (
                      <tr key={row.procedimiento} className="hover:bg-sky-50/40">
                        <td className="p-2 border border-slate-200 text-center font-bold tabular-nums">
                          {row.numero}
                        </td>
                        <td className="p-2 border border-slate-200 font-bold text-slate-800">
                          {row.procedimiento}
                        </td>
                        <td className="p-2 border border-slate-200">
                          <div className="flex flex-wrap gap-1">
                            {row.perspectivas.map((p) => (
                              <span
                                key={p}
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${badgePerspectiva(
                                  p
                                )}`}
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td
                          className={`p-2 border border-slate-200 text-center font-bold ${estiloCeldaSemaforo(
                            row.eficacia
                          )}`}
                        >
                          {etiquetaCMU(row.eficacia)}
                        </td>
                        <td
                          className={`p-2 border border-slate-200 text-center font-bold ${estiloCeldaSemaforo(
                            row.eficiencia
                          )}`}
                        >
                          {etiquetaCMU(row.eficiencia)}
                        </td>
                        <td
                          className={`p-2 border border-slate-200 text-center font-bold ${estiloCeldaSemaforo(
                            row.efectividad
                          )}`}
                        >
                          {etiquetaCMU(row.efectividad)}
                        </td>
                        <td className="p-2 border border-slate-200 text-center font-bold tabular-nums">
                          {row.cumplen}
                        </td>
                        <td className="p-2 border border-slate-200 text-center font-bold tabular-nums">
                          {row.pct}
                        </td>
                        <td
                          className={`p-2 border border-slate-200 text-center font-bold ${estiloCeldaSemaforo(
                            row.estadoProc
                          )}`}
                        >
                          {etiquetaCMU(row.estadoProc)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-3 py-1.5 text-[11px] italic text-slate-600 bg-slate-50 border-t border-slate-200">
                Regla: el procedimiento queda en rojo si al menos una dimensión no cumple; en
                amarillo si ninguna está en rojo pero alguna está en riesgo; en verde si todas las
                dimensiones con datos cumplen.
              </div>
            </div>

            {/* RESULTADOS POR DIMENSIÓN + CRITERIOS DEL SEMÁFORO */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <div className="xl:col-span-7 border border-slate-300 overflow-hidden">
                <div className="bg-[#1f4e78] text-white font-extrabold text-xs px-3 py-1.5 uppercase">
                  RESULTADOS POR DIMENSIÓN
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-600 text-white">
                      <tr>
                        <th className="p-2 border border-slate-300">Dimensión</th>
                        <th className="p-2 border border-slate-300">¿Qué mide?</th>
                        <th className="p-2 border border-slate-300 text-center">Total</th>
                        <th className="p-2 border border-slate-300 text-center">Cumple</th>
                        <th className="p-2 border border-slate-300 text-center">En riesgo</th>
                        <th className="p-2 border border-slate-300 text-center">No cumple</th>
                        <th className="p-2 border border-slate-300 text-center">Sin datos</th>
                        <th className="p-2 border border-slate-300 text-center">% cump.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dimensionesResumen.map((d) => (
                        <tr key={d.dim}>
                          <td className="p-2 border border-slate-200 font-bold">{d.dim}</td>
                          <td className="p-2 border border-slate-200 text-slate-600">{d.mide}</td>
                          <td className="p-2 border border-slate-200 text-center tabular-nums">
                            {d.total}
                          </td>
                          <td className="p-2 border border-slate-200 text-center tabular-nums text-emerald-700 font-bold">
                            {d.cumple}
                          </td>
                          <td className="p-2 border border-slate-200 text-center tabular-nums text-amber-700 font-bold">
                            {d.riesgo}
                          </td>
                          <td className="p-2 border border-slate-200 text-center tabular-nums text-rose-700 font-bold">
                            {d.noCumple}
                          </td>
                          <td className="p-2 border border-slate-200 text-center tabular-nums">
                            {d.sinDatos}
                          </td>
                          <td className="p-2 border border-slate-200 text-center font-bold tabular-nums">
                            {d.pct}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-slate-100 font-extrabold">
                        <td className="p-2 border border-slate-200" colSpan={2}>
                          TOTAL
                        </td>
                        <td className="p-2 border border-slate-200 text-center tabular-nums">
                          {totalInd}
                        </td>
                        <td className="p-2 border border-slate-200 text-center tabular-nums text-emerald-700">
                          {cumplenCount}
                        </td>
                        <td className="p-2 border border-slate-200 text-center tabular-nums text-amber-700">
                          {riesgoCount}
                        </td>
                        <td className="p-2 border border-slate-200 text-center tabular-nums text-rose-700">
                          {noCumplenCount}
                        </td>
                        <td className="p-2 border border-slate-200 text-center tabular-nums">
                          {sinDatosCount}
                        </td>
                        <td className="p-2 border border-slate-200 text-center tabular-nums">
                          {cumplimientoGlobal}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="xl:col-span-5 border border-slate-300 overflow-hidden">
                <div className="bg-[#1f4e78] text-white font-extrabold text-xs px-3 py-1.5 uppercase">
                  CRITERIOS DEL SEMÁFORO
                </div>
                <table className="w-full text-xs border-collapse">
                  <tbody>
                    <tr>
                      <td className="p-2.5 border border-slate-200 bg-emerald-100 text-emerald-800 font-extrabold text-center w-28">
                        Cumple
                      </td>
                      <td className="p-2.5 border border-slate-200 text-slate-700">
                        Verde: el resultado alcanza la meta.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 border border-slate-200 bg-amber-100 text-amber-800 font-extrabold text-center">
                        En riesgo
                      </td>
                      <td className="p-2.5 border border-slate-200 text-slate-700">
                        Amarillo: no alcanza la meta, pero está dentro del margen de alerta (
                        {margenLocal} % sobre la meta). Vigilar.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 border border-slate-200 bg-rose-100 text-rose-800 font-extrabold text-center">
                        No cumple
                      </td>
                      <td className="p-2.5 border border-slate-200 text-slate-700">
                        Rojo: el resultado queda por fuera del margen de alerta. Requiere plan de
                        acción.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 border border-slate-200 bg-slate-200 text-slate-700 font-extrabold text-center">
                        Sin datos
                      </td>
                      <td className="p-2.5 border border-slate-200 text-slate-700">
                        Gris: falta registrar el numerador y el denominador en la hoja Registro de
                        indicadores.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* PAGE 2: ESTADO DE LOS INDICADORES POR PROCEDIMIENTO (Gráfica horizontal apilada) */}
            <div className="border border-slate-300 overflow-hidden">
              <div className="bg-[#1f4e78] text-white font-extrabold text-xs px-3 py-1.5 uppercase">
                ESTADO DE LOS INDICADORES POR PROCEDIMIENTO
              </div>
              <div className="p-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={procedimientosLista}
                    layout="vertical"
                    margin={{ top: 5, right: 24, left: 30, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" domain={[0, 3]} ticks={[0, 1, 2, 3]} tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="shortProc"
                      width={150}
                      tick={{ fontSize: 10.5 }}
                    />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="chartCumple" name="Cumple" stackId="a" fill="#16a34a" />
                    <Bar dataKey="chartRiesgo" name="En riesgo" stackId="a" fill="#eab308" />
                    <Bar dataKey="chartNoCumple" name="No cumple" stackId="a" fill="#dc2626" />
                    <Bar dataKey="chartSinDatos" name="Sin datos" stackId="a" fill="#9ca3af" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* PAGE 3: DETALLE DE INDICADORES (100% EDITABLE DIRECTAMENTE EN EL CUADRO DE MANDO) */}
            <div className="border border-slate-300 overflow-hidden">
              <div className="bg-[#1f4e78] text-white font-extrabold text-xs px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span>DETALLE Y REGISTRO DIRECTO DE INDICADORES (EDITABLE)</span>
                  <span className="ml-2 text-[10px] font-normal text-amber-200">
                    Diligencia las celdas amarillas (Numerador / Denominador) y ajusta Meta o
                    Perspectiva en tiempo real
                  </span>
                </div>
                <div className="flex items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() => {
                      const hoy = new Date().toISOString().slice(0, 10);
                      onSaveDocument({
                        nombre: `Cuadro de Mando ${codigoDinamico} (${periodoEvaluado || hoy})`,
                        categoria: 'Cuadro de mando',
                        fecha: hoy,
                        contenido: `Total: ${totalInd} | Cumplen: ${cumplenCount} | En riesgo: ${riesgoCount} | No cumplen: ${noCumplenCount} | Sin datos: ${sinDatosCount}`,
                      });
                      setAviso('Datos del Cuadro de Mando guardados en Mis documentos.');
                      setTimeout(() => setAviso(''), 3000);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-teal-500 text-white font-bold text-[11px] hover:bg-teal-600 cursor-pointer"
                  >
                    <Save className="w-3 h-3" /> Guardar
                  </button>
                  <button
                    type="button"
                    onClick={onResetIndicadores}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/15 text-white font-bold text-[11px] hover:bg-white/25 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Limpiar
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-[#1f4e78] text-white">
                    <tr>
                      <th className="p-2 border border-slate-400">Código</th>
                      <th className="p-2 border border-slate-400">Perspectiva CMI</th>
                      <th className="p-2 border border-slate-400">Procedimiento</th>
                      <th className="p-2 border border-slate-400">Indicador</th>
                      <th className="p-2 border border-slate-400">Dim.</th>
                      <th className="p-2 border border-slate-400 text-center">Meta / Sent. / Unid.</th>
                      <th className="p-2 border border-slate-400 text-center bg-amber-600">
                        Numerador
                      </th>
                      <th className="p-2 border border-slate-400 text-center bg-amber-600">
                        Denominador
                      </th>
                      <th className="p-2 border border-slate-400 text-center">Resultado</th>
                      <th className="p-2 border border-slate-400 text-center">Estado</th>
                      <th className="p-2 border border-slate-400">Frecuencia</th>
                      <th className="p-2 border border-slate-400">Responsable</th>
                      <th className="p-2 border border-slate-400">Acciones / notas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtradosPorPerspectiva.map((ind) => (
                      <tr key={ind.id} className="hover:bg-sky-50/40 align-top">
                        <td className="p-2 border border-slate-200 font-bold whitespace-nowrap">
                          {ind.codigo}
                        </td>
                        <td className="p-1.5 border border-slate-200">
                          <select
                            value={ind.perspectiva}
                            onChange={(e) =>
                              actualizarCampoIndicador(ind, 'perspectiva', e.target.value)
                            }
                            className={`px-1.5 py-1 rounded border text-[10px] font-bold cursor-pointer ${badgePerspectiva(
                              ind.perspectiva
                            )}`}
                          >
                            {PERSPECTIVAS.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2 border border-slate-200 font-semibold text-slate-700 min-w-[155px]">
                          {ind.procedimiento}
                        </td>
                        <td className="p-2 border border-slate-200 text-slate-800 min-w-[180px]">
                          <div>{ind.nombre}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{ind.formula}</div>
                        </td>
                        <td className="p-2 border border-slate-200 whitespace-nowrap">
                          {ind.dimension}
                        </td>
                        <td className="p-1.5 border border-slate-200 whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <select
                              value={ind.sentido}
                              onChange={(e) =>
                                actualizarCampoIndicador(ind, 'sentido', e.target.value)
                              }
                              aria-label={`Sentido ${ind.codigo}`}
                              className="px-1 py-1 border border-sky-200 rounded font-bold text-blue-700 bg-white text-[11px]"
                            >
                              <option value="mayor">≥</option>
                              <option value="menor">≤</option>
                              <option value="igual">=</option>
                            </select>
                            <input
                              type="number"
                              step="any"
                              value={ind.meta}
                              onChange={(e) =>
                                actualizarCampoIndicador(ind, 'meta', e.target.value)
                              }
                              aria-label={`Meta ${ind.codigo}`}
                              className="w-14 px-1 py-1 border border-sky-200 rounded text-center font-bold text-blue-700 tabular-nums text-[11px]"
                            />
                            <input
                              type="text"
                              value={ind.unidad}
                              onChange={(e) =>
                                actualizarCampoIndicador(ind, 'unidad', e.target.value)
                              }
                              aria-label={`Unidad ${ind.codigo}`}
                              className="w-14 px-1 py-1 border border-sky-200 rounded text-center font-bold text-blue-700 text-[11px]"
                            />
                          </div>
                        </td>
                        <td className="p-1.5 border border-slate-200 bg-amber-100/80 text-center">
                          <input
                            type="number"
                            step="any"
                            placeholder={ind.numeradorLabel}
                            title={ind.numeradorLabel}
                            value={ind.numerador}
                            onChange={(e) =>
                              actualizarCampoIndicador(ind, 'numerador', e.target.value)
                            }
                            onBlur={() => verificarAlertaRojo(ind)}
                            aria-label={`Numerador ${ind.codigo}`}
                            className="w-20 px-2 py-1 bg-amber-50 border border-amber-300 rounded text-center font-bold tabular-nums text-slate-900"
                          />
                        </td>
                        <td className="p-1.5 border border-slate-200 bg-amber-100/80 text-center">
                          <input
                            type="number"
                            step="any"
                            placeholder={ind.denominadorLabel}
                            title={ind.denominadorLabel}
                            value={ind.denominador}
                            onChange={(e) =>
                              actualizarCampoIndicador(ind, 'denominador', e.target.value)
                            }
                            onBlur={() => verificarAlertaRojo(ind)}
                            aria-label={`Denominador ${ind.codigo}`}
                            className="w-20 px-2 py-1 bg-amber-50 border border-amber-300 rounded text-center font-bold tabular-nums text-slate-900"
                          />
                        </td>
                        <td className="p-2 border border-slate-200 text-center font-bold tabular-nums whitespace-nowrap text-[#1f4e78]">
                          {ind.evaluacion.resultado !== null
                            ? formatearResultado(ind.evaluacion.resultado, ind.unidad)
                            : 'Sin datos'}
                        </td>
                        <td
                          className={`p-2 border border-slate-200 text-center font-bold whitespace-nowrap ${estiloCeldaSemaforo(
                            ind.evaluacion.estado
                          )}`}
                        >
                          {ind.evaluacion.estado === 'No cumple' ? (
                            <button
                              type="button"
                              onClick={() =>
                                setAlertaRojoModal({
                                  indicadorId: ind.id,
                                  codigo: ind.codigo,
                                  nombre: ind.nombre,
                                  observacion: ind.observacion,
                                  accion: ind.accion,
                                  responsable: ind.responsable,
                                  fechaSeguimiento:
                                    ind.fechaSeguimiento || new Date().toISOString().slice(0, 10),
                                })
                              }
                              className="underline cursor-pointer"
                              title="Registrar plan de acción en rojo"
                            >
                              {etiquetaCMU(ind.evaluacion.estado)}
                            </button>
                          ) : (
                            etiquetaCMU(ind.evaluacion.estado)
                          )}
                        </td>
                        <td className="p-1.5 border border-slate-200 whitespace-nowrap">
                          <input
                            type="text"
                            value={ind.frecuencia}
                            onChange={(e) =>
                              actualizarCampoIndicador(ind, 'frecuencia', e.target.value)
                            }
                            className="w-24 px-1.5 py-1 border border-slate-200 rounded text-[11px]"
                          />
                        </td>
                        <td className="p-1.5 border border-slate-200">
                          <input
                            type="text"
                            value={ind.responsable}
                            onChange={(e) =>
                              actualizarCampoIndicador(ind, 'responsable', e.target.value)
                            }
                            className="w-36 px-1.5 py-1 border border-slate-200 rounded text-[11px]"
                          />
                        </td>
                        <td className="p-1.5 border border-slate-200">
                          <input
                            type="text"
                            placeholder="Notas / plan..."
                            value={ind.observacion}
                            onChange={(e) =>
                              actualizarCampoIndicador(ind, 'observacion', e.target.value)
                            }
                            className="w-36 px-1.5 py-1 border border-slate-200 rounded text-[11px]"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: REGISTRO DE INDICADORES (EDICIÓN EN PÁGINA - PÁGS 4 Y 5) ==================== */}
        {hojaActiva === 'registro' && (
          <div className="p-4 lg:p-6 pt-2 space-y-4">
            <div className="border border-slate-300">
              <div className="bg-[#1f4e78] text-white text-center font-extrabold text-sm py-1.5">
                REGISTRO DE INDICADORES DE TALENTO HUMANO
              </div>
              <div className="bg-amber-50/80 px-3 py-1.5 text-[11px] italic text-slate-700 border-b border-slate-200">
                Diligencie solo las celdas amarillas (Numerador y Denominador). El Resultado y el
                Estado se calculan solos. Meta, sentido, unidad y perspectiva (texto azul) son
                ajustables.
              </div>
              <div className="p-2.5 flex flex-wrap items-center justify-between gap-3 text-xs bg-white">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#1f4e78]">Margen de alerta (amarillo):</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={margenLocal}
                    onChange={(e) => setMargenLocal(Number(e.target.value) || 0)}
                    className="w-16 px-2 py-1 bg-amber-100 border border-amber-300 text-center font-bold text-[#1f4e78] tabular-nums"
                  />
                  <span className="font-bold text-[#1f4e78]">%</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() => {
                      const hoy = new Date().toISOString().slice(0, 10);
                      onSaveDocument({
                        nombre: `Cuadro de Mando ${codigoDinamico} (${periodoEvaluado || hoy})`,
                        categoria: 'Cuadro de mando',
                        fecha: hoy,
                        contenido: `Total: ${totalInd} | Cumplen: ${cumplenCount} | En riesgo: ${riesgoCount} | No cumplen: ${noCumplenCount} | Sin datos: ${sinDatosCount}`,
                      });
                      setAviso('Registro del Cuadro de Mando guardado en Mis documentos.');
                      setTimeout(() => setAviso(''), 3000);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Guardar en Mis documentos
                  </button>
                  <button
                    type="button"
                    onClick={onResetIndicadores}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Limpiar numeradores
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-300">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-[#1f4e78] text-white">
                  <tr>
                    <th className="p-2 border border-slate-400">Código</th>
                    <th className="p-2 border border-slate-400">Perspectiva CMI</th>
                    <th className="p-2 border border-slate-400">Procedimiento</th>
                    <th className="p-2 border border-slate-400">Dimensión</th>
                    <th className="p-2 border border-slate-400">Indicador</th>
                    <th className="p-2 border border-slate-400">Fórmula (Num ÷ Den)</th>
                    <th className="p-2 border border-slate-400 text-center">Meta</th>
                    <th className="p-2 border border-slate-400 text-center">Sentido</th>
                    <th className="p-2 border border-slate-400 text-center">Unidad</th>
                    <th className="p-2 border border-slate-400">Frec.</th>
                    <th className="p-2 border border-slate-400">Responsable</th>
                    <th className="p-2 border border-slate-400">PHVA</th>
                    <th className="p-2 border border-slate-400 text-center bg-amber-600">
                      Numerador
                    </th>
                    <th className="p-2 border border-slate-400 text-center bg-amber-600">
                      Denominador
                    </th>
                    <th className="p-2 border border-slate-400 text-center">Resultado</th>
                    <th className="p-2 border border-slate-400 text-center">Estado</th>
                    <th className="p-2 border border-slate-400">Acciones / notas</th>
                  </tr>
                </thead>
                <tbody>
                  {filtradosPorPerspectiva.map((ind) => (
                    <tr key={ind.id} className="hover:bg-sky-50/30 align-top">
                      <td className="p-2 border border-slate-200 font-bold whitespace-nowrap">
                        {ind.codigo}
                      </td>
                      <td className="p-1.5 border border-slate-200">
                        <select
                          value={ind.perspectiva}
                          onChange={(e) =>
                            actualizarCampoIndicador(ind, 'perspectiva', e.target.value)
                          }
                          className="px-1.5 py-1 rounded border border-sky-200 text-blue-700 font-bold text-[11px] bg-white"
                        >
                          {PERSPECTIVAS.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2 border border-slate-200 font-semibold text-slate-700 min-w-[160px]">
                        {ind.procedimiento}
                      </td>
                      <td className="p-2 border border-slate-200">{ind.dimension}</td>
                      <td className="p-2 border border-slate-200 min-w-[180px]">{ind.nombre}</td>
                      <td className="p-2 border border-slate-200 text-slate-600 min-w-[190px]">
                        {ind.formula}
                      </td>
                      <td className="p-1.5 border border-slate-200 text-center">
                        <input
                          type="number"
                          step="any"
                          value={ind.meta}
                          onChange={(e) => actualizarCampoIndicador(ind, 'meta', e.target.value)}
                          className="w-16 px-1.5 py-1 border border-sky-200 rounded text-center font-bold text-blue-700 tabular-nums"
                        />
                      </td>
                      <td className="p-1.5 border border-slate-200 text-center">
                        <select
                          value={ind.sentido}
                          onChange={(e) => actualizarCampoIndicador(ind, 'sentido', e.target.value)}
                          className="px-1 py-1 border border-sky-200 rounded font-bold text-blue-700 bg-white"
                        >
                          <option value="mayor">≥</option>
                          <option value="menor">≤</option>
                          <option value="igual">=</option>
                        </select>
                      </td>
                      <td className="p-1.5 border border-slate-200 text-center">
                        <input
                          type="text"
                          value={ind.unidad}
                          onChange={(e) => actualizarCampoIndicador(ind, 'unidad', e.target.value)}
                          className="w-16 px-1.5 py-1 border border-sky-200 rounded text-center font-bold text-blue-700"
                        />
                      </td>
                      <td className="p-2 border border-slate-200 whitespace-nowrap">
                        {ind.frecuencia}
                      </td>
                      <td className="p-2 border border-slate-200 min-w-[130px]">
                        {ind.responsable}
                      </td>
                      <td className="p-2 border border-slate-200 text-center">{ind.fasePhva}</td>
                      <td className="p-1.5 border border-slate-200 bg-amber-100/90">
                        <input
                          type="number"
                          step="any"
                          placeholder={ind.numeradorLabel}
                          title={ind.numeradorLabel}
                          value={ind.numerador}
                          onChange={(e) =>
                            actualizarCampoIndicador(ind, 'numerador', e.target.value)
                          }
                          onBlur={() => verificarAlertaRojo(ind)}
                          className="w-20 px-2 py-1 bg-amber-50 border border-amber-300 rounded text-center font-bold tabular-nums text-slate-900"
                        />
                      </td>
                      <td className="p-1.5 border border-slate-200 bg-amber-100/90">
                        <input
                          type="number"
                          step="any"
                          placeholder={ind.denominadorLabel}
                          title={ind.denominadorLabel}
                          value={ind.denominador}
                          onChange={(e) =>
                            actualizarCampoIndicador(ind, 'denominador', e.target.value)
                          }
                          onBlur={() => verificarAlertaRojo(ind)}
                          className="w-20 px-2 py-1 bg-amber-50 border border-amber-300 rounded text-center font-bold tabular-nums text-slate-900"
                        />
                      </td>
                      <td className="p-2 border border-slate-200 text-center font-extrabold text-[#1f4e78] whitespace-nowrap tabular-nums">
                        {ind.evaluacion.resultado !== null
                          ? formatearResultado(ind.evaluacion.resultado, ind.unidad)
                          : 'Sin datos'}
                      </td>
                      <td
                        className={`p-2 border border-slate-200 text-center font-bold whitespace-nowrap ${estiloCeldaSemaforo(
                          ind.evaluacion.estado
                        )}`}
                      >
                        {etiquetaCMU(ind.evaluacion.estado)}
                      </td>
                      <td className="p-1.5 border border-slate-200 min-w-[160px]">
                        <input
                          type="text"
                          placeholder="Acciones / notas..."
                          value={ind.observacion}
                          onChange={(e) =>
                            actualizarCampoIndicador(ind, 'observacion', e.target.value)
                          }
                          className="w-full px-2 py-1 border border-slate-200 rounded text-[11px]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: VISTA ORGANIZADA POR PERSPECTIVAS CMI ==================== */}
        {hojaActiva === 'perspectivas' && (
          <div className="p-4 lg:p-6 pt-2 space-y-5">
            {resumenPorPerspectiva.map((grupo) => (
              <div key={grupo.perspectiva} className="border border-slate-300 overflow-hidden">
                <div className="bg-[#1f4e78] text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span>
                    PERSPECTIVA: {grupo.perspectiva.toUpperCase()} ({grupo.total} indicadores)
                  </span>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-emerald-300">Cumplen: {grupo.cumple}</span>
                    <span className="text-amber-300">En riesgo: {grupo.riesgo}</span>
                    <span className="text-rose-300">No cumplen: {grupo.noCumple}</span>
                    <span className="text-sky-200">Sin datos: {grupo.sinDatos}</span>
                    <span className="px-2 py-0.5 rounded bg-white/15">% Logro: {grupo.pct}</span>
                  </div>
                </div>
                {grupo.indicadores.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500">
                    No hay indicadores asignados a esta perspectiva en el tablero actual.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-600 text-white">
                        <tr>
                          <th className="p-2 border border-slate-300">Código</th>
                          <th className="p-2 border border-slate-300">Procedimiento</th>
                          <th className="p-2 border border-slate-300">Dimensión</th>
                          <th className="p-2 border border-slate-300">Indicador</th>
                          <th className="p-2 border border-slate-300 text-center">Meta</th>
                          <th className="p-2 border border-slate-300 text-center bg-amber-600">
                            Numerador
                          </th>
                          <th className="p-2 border border-slate-300 text-center bg-amber-600">
                            Denominador
                          </th>
                          <th className="p-2 border border-slate-300 text-center">Resultado</th>
                          <th className="p-2 border border-slate-300 text-center">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {grupo.indicadores.map((ind) => (
                          <tr key={ind.id} className="hover:bg-sky-50/40">
                            <td className="p-2 border border-slate-200 font-bold">{ind.codigo}</td>
                            <td className="p-2 border border-slate-200 font-semibold">
                              {ind.procedimiento}
                            </td>
                            <td className="p-2 border border-slate-200">{ind.dimension}</td>
                            <td className="p-2 border border-slate-200">{ind.nombre}</td>
                            <td className="p-2 border border-slate-200 text-center whitespace-nowrap tabular-nums">
                              {ind.sentido === 'mayor' ? '≥' : ind.sentido === 'menor' ? '≤' : '='}{' '}
                              {ind.meta} {ind.unidad}
                            </td>
                            <td className="p-1.5 border border-slate-200 bg-amber-100/80 text-center">
                              <input
                                type="number"
                                step="any"
                                value={ind.numerador}
                                onChange={(e) =>
                                  actualizarCampoIndicador(ind, 'numerador', e.target.value)
                                }
                                className="w-20 px-2 py-1 bg-amber-50 border border-amber-300 rounded text-center font-bold tabular-nums"
                              />
                            </td>
                            <td className="p-1.5 border border-slate-200 bg-amber-100/80 text-center">
                              <input
                                type="number"
                                step="any"
                                value={ind.denominador}
                                onChange={(e) =>
                                  actualizarCampoIndicador(ind, 'denominador', e.target.value)
                                }
                                className="w-20 px-2 py-1 bg-amber-50 border border-amber-300 rounded text-center font-bold tabular-nums"
                              />
                            </td>
                            <td className="p-2 border border-slate-200 text-center font-bold tabular-nums whitespace-nowrap">
                              {ind.evaluacion.resultado !== null
                                ? formatearResultado(ind.evaluacion.resultado, ind.unidad)
                                : 'Sin datos'}
                            </td>
                            <td
                              className={`p-2 border border-slate-200 text-center font-bold whitespace-nowrap ${estiloCeldaSemaforo(
                                ind.evaluacion.estado
                              )}`}
                            >
                              {etiquetaCMU(ind.evaluacion.estado)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ==================== TAB 4: CÓMO USAR (PÁGINA 6 EXACTA) ==================== */}
        {hojaActiva === 'como_usar' && (
          <div className="p-4 lg:p-6 pt-2 space-y-4">
            <div className="border border-slate-300 overflow-hidden">
              <div className="bg-[#1f4e78] text-white text-center font-extrabold text-sm py-1.5">
                CÓMO USAR EL CUADRO DE MANDO DE TALENTO HUMANO
              </div>
              <table className="w-full text-xs border-collapse">
                <tbody>
                  <tr className="bg-[#2f5f8f] text-white font-bold">
                    <td className="p-2 border border-slate-300" colSpan={2}>
                      PASOS
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-slate-200 font-bold text-[#1f4e78] w-44">
                      1. Registrar
                    </td>
                    <td className="p-2.5 border border-slate-200">
                      En la pestaña «Registro de indicadores» escriba, para cada indicador, el
                      Numerador y el Denominador del periodo (celdas amarillas). La fórmula de cada
                      indicador explica qué contar.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-slate-200 font-bold text-[#1f4e78]">
                      2. Revisar
                    </td>
                    <td className="p-2.5 border border-slate-200">
                      El Resultado y el Estado se calculan solos como semáforo: Cumple (verde), En
                      riesgo (amarillo), No cumple (rojo) o Sin datos (gris).
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-slate-200 font-bold text-[#1f4e78]">
                      3. Consultar
                    </td>
                    <td className="p-2.5 border border-slate-200">
                      El «Cuadro de mando» se actualiza sin intervención: resumen general,
                      perspectivas CMI, semáforo por procedimiento, resultados por dimensión,
                      gráfica y detalle de los 24 indicadores.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-slate-200 font-bold text-[#1f4e78]">
                      4. Actuar
                    </td>
                    <td className="p-2.5 border border-slate-200">
                      En «Acciones / notas» anote qué se debe corregir o mejorar, sobre todo en los
                      indicadores en amarillo o rojo.
                    </td>
                  </tr>

                  <tr className="bg-[#2f5f8f] text-white font-bold">
                    <td className="p-2 border border-slate-300" colSpan={2}>
                      DIMENSIONES Y PROCEDIMIENTOS
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-slate-200 font-bold text-[#1f4e78]">
                      Eficacia / Eficiencia / Efectividad
                    </td>
                    <td className="p-2.5 border border-slate-200">
                      Eficacia: ¿Se logró lo planeado? · Eficiencia: ¿Se usaron bien los recursos? ·
                      Efectividad: ¿Generó el impacto esperado?
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-slate-200 font-bold text-[#1f4e78]">
                      8 Procedimientos incluidos
                    </td>
                    <td className="p-2.5 border border-slate-200">
                      1. Preselección, selección y vinculación · 2. Inducción · 3. Capacitación · 4.
                      Bienestar social laboral · 5. Evaluación del desempeño · 6. Seguridad y salud en
                      el trabajo (SST: Decreto 1072/2015 y Res. 0312/2019) · 7. Servicio al cliente ·
                      8. Nómina y gestión financiera.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-slate-200 font-bold text-[#1f4e78]">
                      Convenciones
                    </td>
                    <td className="p-2.5 border border-slate-200 bg-amber-50">
                      <strong>Celda amarilla</strong> = dato que usted escribe ·{' '}
                      <strong className="text-blue-700">Texto azul</strong> = valor ajustable (Meta,
                      sentido, unidad, perspectiva) · <strong>Texto negro</strong> = cálculo
                      automático.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-end no-print">
              <button
                type="button"
                onClick={() =>
                  exportarCsv(
                    `Registro_Indicadores_${codigoDinamico}.csv`,
                    ['Código', 'Perspectiva', 'Procedimiento', 'Dimensión', 'Indicador', 'Meta', 'Numerador', 'Denominador', 'Resultado', 'Estado'],
                    evaluados.map((i) => [
                      i.codigo,
                      i.perspectiva,
                      i.procedimiento,
                      i.dimension,
                      i.nombre,
                      `${i.sentido === 'mayor' ? '≥' : '≤'} ${i.meta} ${i.unidad}`,
                      i.numerador,
                      i.denominador,
                      i.evaluacion.resultado !== null
                        ? formatearResultado(i.evaluacion.resultado, i.unidad)
                        : 'Sin datos',
                      etiquetaCMU(i.evaluacion.estado),
                    ])
                  )
                }
                className="px-4 py-2 rounded-xl border border-sky-200 text-xs font-bold text-[#073b70] hover:bg-sky-50 cursor-pointer"
              >
                Exportar tabla CSV
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal automático al entrar un indicador en Rojo */}
      {alertaRojoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={guardarModalRojo}
            className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-rose-200 overflow-hidden"
          >
            <div className="p-5 bg-rose-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5" />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider opacity-90">
                    Indicador en Rojo · No cumple la meta
                  </div>
                  <h4 className="font-bold text-base">
                    {alertaRojoModal.codigo} · {alertaRojoModal.nombre}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAlertaRojoModal(null)}
                aria-label="Cerrar alerta"
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-600 leading-relaxed">
                El resultado quedó por fuera del margen de alerta ({margenLocal} %). Documenta la
                observación y el plan de acción requerido.
              </p>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Observación / Causa de desviación *
                </label>
                <textarea
                  rows={2}
                  required
                  value={alertaRojoModal.observacion}
                  onChange={(e) =>
                    setAlertaRojoModal({ ...alertaRojoModal, observacion: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-sky-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Acción de mejora / plan correctivo *
                </label>
                <textarea
                  rows={2}
                  required
                  value={alertaRojoModal.accion}
                  onChange={(e) =>
                    setAlertaRojoModal({ ...alertaRojoModal, accion: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-sky-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Responsable</label>
                  <input
                    type="text"
                    required
                    value={alertaRojoModal.responsable}
                    onChange={(e) =>
                      setAlertaRojoModal({ ...alertaRojoModal, responsable: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-sky-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Fecha de seguimiento
                  </label>
                  <input
                    type="date"
                    required
                    value={alertaRojoModal.fechaSeguimiento}
                    onChange={(e) =>
                      setAlertaRojoModal({ ...alertaRojoModal, fechaSeguimiento: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-sky-200"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAlertaRojoModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Omitir por ahora
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 cursor-pointer"
                >
                  Guardar seguimiento y crear plan
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
