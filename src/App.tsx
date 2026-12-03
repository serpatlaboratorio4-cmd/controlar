import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CalendarCheck2,
  CheckSquare,
  ClipboardList,
  Compass,
  FileText,
  FolderOpen,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Home,
  Link2,
  Menu,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Search,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ChecklistItem,
  ConfiguracionSerpat,
  CronogramaActividad,
  DocumentoGuardado,
  EvaluacionAuditorRecord,
  HallazgoItem,
  IndicadorItem,
  InformeAuditoriaRecord,
  ManualTopicId,
  PlanAuditoriaItem,
  PlanMejoramientoItem,
  SectionId,
} from './types/serpat';
import {
  CHECKLIST_BASE_FOCA02,
  CONFIG_INICIAL,
  CRONOGRAMA_INICIAL,
  EVALUACION_AUDITOR_VACIA,
  INDICADORES_AUDITORIA_INICIALES,
  INDICADORES_TALENTO_HUMANO_INICIALES,
  INFORME_AUDITORIA_VACIO,
  MANUAL_METADATA,
  MENSAJE_BIENVENIDA_SERPAT,
  PLANES_INICIALES,
} from './data/serpatData';
import { storageAdapter } from './services/storageAdapter';
import {
  detenerVoz,
  hablarTexto,
  pausarVoz,
  reanudarVoz,
} from './utils/calculations';
import { Assistant3D, getPoseForSection } from './components/Assistant3D';
import {
  ConoceSerpatView,
  PresentacionManualView,
} from './components/InstitutionalModules';
import { ManualSection } from './components/ManualSection';
import {
  CronogramaView,
  PlanificacionView,
} from './components/PlanningScheduleModules';
import {
  EjecucionChecklistView,
  EvaluacionAuditorView,
  HallazgosView,
  InformesAuditoriaView,
  PlanesMejoramientoView,
} from './components/ExecutionEvalReportModules';
import { CuadroDeMandoView } from './components/CuadroDeMandoView';
import {
  CapacitacionView,
  MisDocumentosView,
  RelacionManualesView,
} from './components/TrainingGameInstrumentsDocs';

const MENU_ITEMS: Array<{
  id: SectionId;
  icono: React.ComponentType<{ className?: string }>;
  ayuda: string;
}> = [
  {
    id: 'Inicio',
    icono: Home,
    ayuda: 'Portada principal de bienvenida con asistente virtual 3D y controles de voz.',
  },
  {
    id: 'Conoce SERPAT',
    icono: Building2,
    ayuda: 'Explora quién es SERPAT, sus roles oficiales, procesos y el juego Descubre SERPAT.',
  },
  {
    id: 'Presentación del manual',
    icono: Presentation,
    ayuda: 'Presentación ejecutiva interactiva sobre qué es el Manual SSP-MN-01 y para qué sirve.',
  },
  {
    id: 'Conoce el manual de auditorías',
    icono: BookOpen,
    ayuda: 'Recorre los 19 apartados oficiales del manual con explicación sencilla y ejemplos en SERPAT.',
  },
  {
    id: 'Planificación de auditorías',
    icono: Calendar,
    ayuda: 'Programa auditorías (FO-CA-01), visualiza el calendario mensual y la línea de tiempo Gantt.',
  },
  {
    id: 'Cronograma de auditorías',
    icono: CalendarCheck2,
    ayuda: 'Gestiona actividades en tabla o calendario, cambia estados y exporta el cronograma a Excel.',
  },
  {
    id: 'Ejecución de auditorías',
    icono: ClipboardList,
    ayuda: 'Registra el proceso auditado, auditor, fecha, criterios, evidencias y observaciones de campo.',
  },
  {
    id: 'Lista de verificación',
    icono: CheckSquare,
    ayuda: 'Diligencia el anexo FO-CA-02 punto a punto y envía los incumplimientos a Hallazgos.',
  },
  {
    id: 'Hallazgos y no conformidades',
    icono: ShieldAlert,
    ayuda: 'Clasifica hallazgos según los 6 tipos oficiales del manual y crea planes de mejora.',
  },
  {
    id: 'Evaluación del auditor',
    icono: UserCheck,
    ayuda: 'Diligencia la evaluación del auditor (formato SGC 2025: 40 % auditado, 60 % auditor líder).',
  },
  {
    id: 'Informes de auditoría',
    icono: FileText,
    ayuda: 'Genera el informe oficial FO-CA-03 con vista previa, firmas, exportación PDF/Excel e IA.',
  },
  {
    id: 'Planes de mejoramiento',
    icono: TrendingUp,
    ayuda: 'Controla acciones correctivas con responsable, barra de % avance, evidencias y alertas.',
  },
  {
    id: 'Cuadro de mando integral',
    icono: BarChart3,
    ayuda: 'Monitorea los 39 indicadores oficiales, 6 gráficas interactivas, Modo Presentación y alertas en rojo.',
  },
  {
    id: 'Capacitación interactiva',
    icono: GraduationCap,
    ayuda: 'Aprende con módulos guiados, casos prácticos y el juego de cartas Descubre SERPAT.',
  },
  {
    id: 'Relación con otros manuales',
    icono: Link2,
    ayuda: 'Diagrama conectado entre Auditorías, Valoración Salarial, Bienestar y SG-SST.',
  },
  {
    id: 'Mis documentos',
    icono: FolderOpen,
    ayuda: 'Biblioteca unificada con informes, evaluaciones, cronogramas, soportes cargados y PDFs oficiales.',
  },
];

export default function App() {
  const [seccion, setSeccion] = useState<SectionId>('Inicio');
  const [historial, setHistorial] = useState<SectionId[]>(['Inicio']);
  const [manualTopic, setManualTopic] = useState<ManualTopicId>('Presentación');
  const [capacitacionTabInicial, setCapacitacionTabInicial] = useState<'modulos' | 'juego'>(
    'modulos'
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Assistant & Voice state
  const [config, setConfig] = useState<ConfiguracionSerpat>(() =>
    storageAdapter.getItem('config', CONFIG_INICIAL)
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [helpDrawerOpen, setHelpDrawerOpen] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  // Persistent Enterprise State
  const [planes, setPlanes] = useState<PlanAuditoriaItem[]>(() =>
    storageAdapter.getItem('planes', PLANES_INICIALES)
  );
  const [cronograma, setCronograma] = useState<CronogramaActividad[]>(() =>
    storageAdapter.getItem('cronograma', CRONOGRAMA_INICIAL)
  );
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() =>
    storageAdapter.getItem('checklist', CHECKLIST_BASE_FOCA02)
  );
  const [hallazgos, setHallazgos] = useState<HallazgoItem[]>(() =>
    storageAdapter.getItem('hallazgos', [])
  );
  const [evaluacionAuditor, setEvaluacionAuditor] = useState<EvaluacionAuditorRecord>(() =>
    storageAdapter.getItem('evaluacion_auditor', EVALUACION_AUDITOR_VACIA)
  );
  const [informe, setInforme] = useState<InformeAuditoriaRecord>(() =>
    storageAdapter.getItem('informe', INFORME_AUDITORIA_VACIO)
  );
  const [planesMejora, setPlanesMejora] = useState<PlanMejoramientoItem[]>(() =>
    storageAdapter.getItem('planes_mejora', [])
  );
  const [indicadores, setIndicadores] = useState<IndicadorItem[]>(() =>
    storageAdapter.getItem('indicadores', [
      ...INDICADORES_AUDITORIA_INICIALES,
      ...INDICADORES_TALENTO_HUMANO_INICIALES,
    ])
  );
  const [documentos, setDocumentos] = useState<DocumentoGuardado[]>(() =>
    storageAdapter.getItem('documentos', [])
  );

  // Persist changes to storageAdapter
  useEffect(() => storageAdapter.setItem('config', config), [config]);
  useEffect(() => storageAdapter.setItem('planes', planes), [planes]);
  useEffect(() => storageAdapter.setItem('cronograma', cronograma), [cronograma]);
  useEffect(() => storageAdapter.setItem('checklist', checklist), [checklist]);
  useEffect(() => storageAdapter.setItem('hallazgos', hallazgos), [hallazgos]);
  useEffect(() => storageAdapter.setItem('evaluacion_auditor', evaluacionAuditor), [
    evaluacionAuditor,
  ]);
  useEffect(() => storageAdapter.setItem('informe', informe), [informe]);
  useEffect(() => storageAdapter.setItem('planes_mejora', planesMejora), [planesMejora]);
  useEffect(() => storageAdapter.setItem('indicadores', indicadores), [indicadores]);
  useEffect(() => storageAdapter.setItem('documentos', documentos), [documentos]);

  const navegarA = (destino: SectionId) => {
    setSeccion(destino);
    setHistorial((prev) => (prev[prev.length - 1] === destino ? prev : [...prev, destino]));
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const volverAtras = () => {
    if (historial.length > 1) {
      const nuevoHist = historial.slice(0, -1);
      setHistorial(nuevoHist);
      setSeccion(nuevoHist[nuevoHist.length - 1]);
    } else {
      navegarA('Inicio');
    }
  };

  const avanzarSiguiente = () => {
    const idx = MENU_ITEMS.findIndex((m) => m.id === seccion);
    const nextIdx = (idx + 1) % MENU_ITEMS.length;
    navegarA(MENU_ITEMS[nextIdx].id);
  };

  const toggleVoz = () => {
    const next = !config.vozActiva;
    setConfig((prev) => ({ ...prev, vozActiva: next }));
    if (!next) {
      detenerVoz();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const reproducirBienvenida = () => {
    const activoConfig = { ...config, vozActiva: true };
    if (!config.vozActiva) {
      setConfig(activoConfig);
    }
    setIsPaused(false);
    hablarTexto(
      MENSAJE_BIENVENIDA_SERPAT,
      activoConfig,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        setIsPaused(false);
      }
    );
  };

  const pausarOReanudar = () => {
    if (!isSpeaking) return;
    if (isPaused) {
      reanudarVoz();
      setIsPaused(false);
    } else {
      pausarVoz();
      setIsPaused(true);
    }
  };

  const handleSyncPlanToCronograma = (plan: PlanAuditoriaItem) => {
    setCronograma((prev) => {
      const exists = prev.some((c) => c.codigo === plan.codigo);
      if (exists) {
        return prev.map((c) =>
          c.codigo === plan.codigo
            ? {
                ...c,
                actividad: `Auditoría: ${plan.proceso}`,
                proceso: plan.proceso,
                responsable: plan.auditor || plan.responsable,
                fechaInicio: plan.fechaInicio,
                fechaFin: plan.fechaFin,
                estado: plan.estado,
                observaciones: plan.observaciones,
              }
            : c
        );
      }
      return [
        {
          id: `cron-${Date.now()}`,
          codigo: plan.codigo,
          actividad: `Auditoría: ${plan.proceso}`,
          proceso: plan.proceso,
          responsable: plan.auditor || plan.responsable,
          fechaInicio: plan.fechaInicio,
          fechaFin: plan.fechaFin,
          estado: plan.estado,
          observaciones: plan.observaciones,
        },
        ...prev,
      ];
    });
  };

  const handleSendChecklistToHallazgo = (item: ChecklistItem) => {
    setHallazgos((prev) => [
      {
        id: `hal-${Date.now()}`,
        codigo: `HAL-${String(prev.length + 1).padStart(2, '0')}`,
        proceso: item.proceso || 'Proceso auditado',
        fecha: item.fecha || new Date().toISOString().slice(0, 10),
        descripcion: `Incumplimiento en punto #${item.numero}: ${item.requisito}`,
        evidencia: item.evidencia || item.observaciones || 'Registrado en FO-CA-02',
        tipo: 'No conformidad menor',
        prioridad: 'Media',
        responsable: '',
        accionCorrectiva: '',
        fechaCompromiso: new Date().toISOString().slice(0, 10),
        estado: 'Abierto',
        criterio: item.criterio,
      },
      ...prev,
    ]);
  };

  const handleCreatePlanFromHallazgo = (h: HallazgoItem) => {
    setPlanesMejora((prev) => [
      {
        id: `pm-${Date.now()}`,
        hallazgoRelacionado: `${h.codigo} · ${h.proceso}`,
        accionMejora: h.accionCorrectiva || `Atender hallazgo ${h.codigo}: ${h.descripcion}`,
        responsable: h.responsable,
        fechaInicio: h.fecha,
        fechaLimite: h.fechaCompromiso,
        evidencia: h.evidencia,
        estado: 'Pendiente',
        porcentajeAvance: 0,
        fechaCierre: '',
      },
      ...prev,
    ]);
  };

  const handleSaveDocument = (doc: Omit<DocumentoGuardado, 'id'>) => {
    setDocumentos((prev) => [{ id: `doc-${Date.now()}`, ...doc }, ...prev]);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = busqueda.trim().toLowerCase();
    if (!q) return;
    if (q === 'serpat' || q.includes('ayuda') || q.includes('asistente')) {
      setHelpDrawerOpen(true);
      hablarTexto(
        `Estás en el módulo ${seccion}. ${moduloActualInfo.ayuda}`,
        config,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
      return;
    }
    const found = MENU_ITEMS.find(
      (m) => m.id.toLowerCase().includes(q) || m.ayuda.toLowerCase().includes(q)
    );
    if (found) {
      navegarA(found.id);
      setBusqueda('');
    } else {
      setHelpDrawerOpen(true);
    }
  };

  const moduloActualInfo = useMemo(
    () => MENU_ITEMS.find((m) => m.id === seccion) || MENU_ITEMS[0],
    [seccion]
  );

  const seccionIndex = MENU_ITEMS.findIndex((m) => m.id === seccion);

  return (
    <div className="min-h-screen flex bg-[#f4f9fd] text-[#103254]">
      {/* Fixed Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-gradient-to-b from-[#073b70] via-[#074d91] to-[#06325e] text-white shrink-0 transition-all duration-300 no-print ${
          sidebarOpen ? 'w-72' : 'w-20'
        }`}
      >
        <div className="p-4 border-b border-white/15 flex items-center justify-between gap-2">
          {sidebarOpen && (
            <button
              type="button"
              onClick={() => navegarA('Inicio')}
              className="bg-white rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <img
                src="/assets/aistudio/image_6289e83e.png"
                alt="Logo SERPAT"
                className="h-7 w-auto object-contain"
              />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            aria-label="Contraer o expandir menú"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icono;
            const active = seccion === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'Capacitación interactiva') setCapacitacionTabInicial('modulos');
                  navegarA(item.id);
                }}
                title={item.id}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#38bdf8] to-[#0878ce] text-white shadow-md font-bold'
                    : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {sidebarOpen && <span className="truncate text-left">{item.id}</span>}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="p-3 border-t border-white/15">
            <button
              type="button"
              onClick={() => setHelpDrawerOpen(true)}
              className="w-full p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-left flex items-center gap-3 transition cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-teal-400/20 border border-teal-300/40 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5 text-teal-200" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-teal-200 uppercase">
                  Asistente Virtual
                </div>
                <div className="text-xs font-bold text-white truncate">Ayuda SERPAT aquí</div>
              </div>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/50 lg:hidden flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-72 bg-[#073b70] text-white h-full flex flex-col p-4 overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/15">
                <span className="font-extrabold text-sm">Menú SERPAT (16 módulos)</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1 pt-3">
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icono;
                  const active = seccion === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navegarA(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold ${
                        active ? 'bg-[#0878ce] text-white' : 'text-sky-100 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.id}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Back / Home / Forward / Breadcrumb / Search "SERPAT" */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-100 px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden p-2 rounded-xl border border-sky-200 text-[#073b70]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={volverAtras}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-sky-200 bg-white text-xs font-bold text-[#073b70] hover:bg-sky-50 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Volver
            </button>
            <button
              type="button"
              onClick={() => navegarA('Inicio')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-sky-200 bg-white text-xs font-bold text-[#073b70] hover:bg-sky-50 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" /> Inicio
            </button>
            <button
              type="button"
              onClick={avanzarSiguiente}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-[#0878ce] hover:bg-sky-100 cursor-pointer"
            >
              Avanzar <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="hidden md:flex items-center gap-1.5 pl-3 text-xs text-slate-500">
              <Compass className="w-3.5 h-3.5 text-[#0878ce]" />
              <span>SERPAT</span>
              <span>/</span>
              <span className="font-extrabold text-[#073b70]">{seccion}</span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                ({seccionIndex + 1}/{MENU_ITEMS.length})
              </span>
            </div>
          </div>

          {/* Search bar with SERPAT assistant keyword trigger + Voice Toggle */}
          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => {
                  const val = e.target.value;
                  setBusqueda(val);
                  if (val.trim().toUpperCase() === 'SERPAT') {
                    setHelpDrawerOpen(true);
                  }
                }}
                placeholder='Buscar módulo o escribe "SERPAT"...'
                className="w-full pl-9 pr-3 py-1.5 rounded-full border border-sky-200 bg-sky-50/40 text-xs focus:outline-none focus:ring-2 focus:ring-sky-300"
              />
            </form>

            <button
              type="button"
              onClick={toggleVoz}
              title={config.vozActiva ? 'Desactivar voz del asistente' : 'Activar voz del asistente'}
              className={`p-2 rounded-full border cursor-pointer ${
                config.vozActiva
                  ? 'bg-sky-50 border-sky-200 text-[#0878ce]'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
            >
              {config.vozActiva ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main className={`flex-1 ${seccion === 'Inicio' ? 'bg-white' : 'p-4 lg:p-8'}`}>
          {seccion === 'Inicio' && (
            /* PORTADA PRINCIPAL — Fondo completamente blanco */
            <div className="bg-white min-h-[calc(100vh-64px)] px-6 lg:px-14 py-8 flex flex-col justify-between">
              {/* Top Brand Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-100 pb-5">
                <div className="flex items-center gap-4">
                  <img
                    src="/assets/aistudio/image_6289e83e.png"
                    alt="Logo original SerPAT Servicios de Patología"
                    className="h-14 w-auto object-contain"
                  />
                  <div>
                    <h1 className="text-base lg:text-lg font-extrabold text-[#073b70]">
                      {MANUAL_METADATA.entidad}
                    </h1>
                    <p className="text-xs font-extrabold tracking-wider text-[#0878ce] uppercase">
                      {MANUAL_METADATA.tituloCentro}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCapacitacionTabInicial('juego');
                      navegarA('Capacitación interactiva');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold hover:bg-teal-100 transition cursor-pointer whitespace-nowrap"
                  >
                    <Gamepad2 className="w-4 h-4" /> Juego: Descubre SERPAT
                  </button>
                  <button
                    type="button"
                    onClick={() => navegarA('Conoce SERPAT')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-[#073b70] text-xs font-bold hover:bg-sky-100 transition cursor-pointer whitespace-nowrap"
                  >
                    <Building2 className="w-4 h-4" /> Conoce SERPAT
                  </button>
                </div>
              </div>

              {/* Center Hero Composition */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6 max-w-7xl mx-auto w-full">
                <div className="lg:col-span-7 space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="space-y-3"
                  >
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0878ce] text-xs font-extrabold uppercase tracking-wider">
                      Manual {MANUAL_METADATA.codigo} · Cuadro de Mando {MANUAL_METADATA.cuadroTalentoCodigo}
                    </span>
                    <h2 className="text-4xl lg:text-6xl font-extrabold text-[#073b70] tracking-tight leading-none">
                      Bienvenido a SERPAT
                    </h2>
                    <p className="text-xl lg:text-2xl font-bold text-[#0878ce]">
                      Conoce, aprende, audita y mejora
                    </p>
                  </motion.div>

                  {/* Assistant Spoken Welcome Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="rounded-3xl bg-sky-50/60 border border-sky-200 p-5 space-y-4 shadow-xs"
                  >
                    <p className="text-sm text-slate-700 leading-relaxed">
                      &ldquo;{MENSAJE_BIENVENIDA_SERPAT}&rdquo;
                    </p>

                    {/* Speech Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleVoz}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                          config.vozActiva
                            ? 'bg-white border-sky-200 text-[#073b70]'
                            : 'bg-slate-100 border-slate-200 text-slate-600'
                        }`}
                      >
                        {config.vozActiva ? (
                          <>
                            <Volume2 className="w-3.5 h-3.5 text-[#0878ce]" /> Voz activa
                          </>
                        ) : (
                          <>
                            <VolumeX className="w-3.5 h-3.5" /> Activar voz
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={reproducirBienvenida}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs font-bold text-[#073b70] hover:bg-sky-50 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#0878ce]" />{' '}
                        {isSpeaking ? 'Repetir mensaje' : 'Escuchar bienvenida'}
                      </button>

                      {isSpeaking && (
                        <button
                          type="button"
                          onClick={pausarOReanudar}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 cursor-pointer"
                        >
                          {isPaused ? (
                            <>
                              <Play className="w-3.5 h-3.5" /> Reanudar explicación
                            </>
                          ) : (
                            <>
                              <Pause className="w-3.5 h-3.5" /> Pausar explicación
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </motion.div>

                  {/* Primary Action CTA */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        reproducirBienvenida();
                        navegarA('Conoce SERPAT');
                      }}
                      className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#073b70] to-[#0878ce] text-white font-extrabold text-sm tracking-wide shadow-lg hover:shadow-xl hover:scale-[1.01] transition cursor-pointer whitespace-nowrap shrink-0"
                    >
                      INICIAR RECORRIDO <ArrowRight className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navegarA('Cuadro de mando integral')}
                      className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl border border-sky-200 bg-white text-[#073b70] font-bold text-sm hover:bg-sky-50 transition cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BarChart3 className="w-4 h-4 text-[#0878ce]" /> Ir al Cuadro de Mando
                    </button>
                  </div>
                </div>

                {/* Animated 3D Male Assistant in Blue Lab Coat */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <Assistant3D
                    pose="saludar"
                    isSpeaking={isSpeaking && !isPaused}
                    model3DUrl={config.modelo3DUrl}
                  />
                  <span className="mt-2 px-4 py-1.5 rounded-full bg-sky-50 border border-sky-100 text-xs font-bold text-[#073b70]">
                    Asistente Virtual 3D SERPAT
                  </span>
                </div>
              </div>

              {/* Bottom Quick Modules Strip */}
              <div className="border-t border-sky-100 pt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-6xl mx-auto w-full">
                {[
                  {
                    sec: 'Conoce el manual de auditorías' as SectionId,
                    label: '19 Apartados del Manual',
                    sub: 'SSP-MN-01 completo',
                  },
                  {
                    sec: 'Planificación de auditorías' as SectionId,
                    label: 'Planificación y Gantt',
                    sub: 'Calendario y FO-CA-01',
                  },
                  {
                    sec: 'Informes de auditoría' as SectionId,
                    label: 'Informes FO-CA-03',
                    sub: 'PDF, Excel y firmas',
                  },
                  {
                    sec: 'Relación con otros manuales' as SectionId,
                    label: 'Otros Instrumentos',
                    sub: 'Salarios, Bienestar, SG-SST',
                  },
                ].map((item) => (
                  <button
                    key={item.sec}
                    type="button"
                    onClick={() => navegarA(item.sec)}
                    className="p-3.5 rounded-2xl border border-sky-100 bg-sky-50/40 hover:bg-sky-50 hover:border-sky-300 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-extrabold text-[#073b70]">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {seccion === 'Conoce SERPAT' && (
            <ConoceSerpatView
              config={config}
              onNavigate={navegarA}
              onOpenGame={() => {
                setCapacitacionTabInicial('juego');
                navegarA('Capacitación interactiva');
              }}
              isSpeaking={isSpeaking}
              setIsSpeaking={setIsSpeaking}
            />
          )}

          {seccion === 'Presentación del manual' && (
            <PresentacionManualView
              config={config}
              onNavigate={navegarA}
              isSpeaking={isSpeaking}
              setIsSpeaking={setIsSpeaking}
            />
          )}

          {seccion === 'Conoce el manual de auditorías' && (
            <ManualSection
              topic={manualTopic}
              onSelectTopic={setManualTopic}
              onNavigate={navegarA}
              config={config}
              isSpeaking={isSpeaking}
              setIsSpeaking={setIsSpeaking}
            />
          )}

          {seccion === 'Planificación de auditorías' && (
            <PlanificacionView
              planes={planes}
              setPlanes={setPlanes}
              onSyncToCronograma={handleSyncPlanToCronograma}
            />
          )}

          {seccion === 'Cronograma de auditorías' && (
            <CronogramaView
              actividades={cronograma}
              setActividades={setCronograma}
              onSaveDocument={handleSaveDocument}
            />
          )}

          {seccion === 'Ejecución de auditorías' && (
            <EjecucionChecklistView
              modo="ejecucion"
              checklist={checklist}
              setChecklist={setChecklist}
              onSendToHallazgos={handleSendChecklistToHallazgo}
              onSaveDocument={handleSaveDocument}
            />
          )}

          {seccion === 'Lista de verificación' && (
            <EjecucionChecklistView
              modo="lista"
              checklist={checklist}
              setChecklist={setChecklist}
              onSendToHallazgos={handleSendChecklistToHallazgo}
              onSaveDocument={handleSaveDocument}
            />
          )}

          {seccion === 'Hallazgos y no conformidades' && (
            <HallazgosView
              hallazgos={hallazgos}
              setHallazgos={setHallazgos}
              onCreatePlanMejora={handleCreatePlanFromHallazgo}
            />
          )}

          {seccion === 'Evaluación del auditor' && (
            <EvaluacionAuditorView
              evaluacion={evaluacionAuditor}
              setEvaluacion={setEvaluacionAuditor}
              onSaveDocument={handleSaveDocument}
            />
          )}

          {seccion === 'Informes de auditoría' && (
            <InformesAuditoriaView
              informe={informe}
              setInforme={setInforme}
              hallazgos={hallazgos}
              checklist={checklist}
              indicadores={indicadores}
              planesMejora={planesMejora}
              config={config}
              onSaveDocument={handleSaveDocument}
            />
          )}

          {seccion === 'Planes de mejoramiento' && (
            <PlanesMejoramientoView
              planes={planesMejora}
              setPlanes={setPlanesMejora}
              hallazgos={hallazgos}
              onSaveDocument={handleSaveDocument}
            />
          )}

          {seccion === 'Cuadro de mando integral' && (
            <CuadroDeMandoView
              indicadores={indicadores}
              setIndicadores={setIndicadores}
              planesMejora={planesMejora}
              setPlanesMejora={setPlanesMejora}
              config={config}
              onSaveDocument={handleSaveDocument}
              onResetIndicadores={() =>
                setIndicadores([
                  ...INDICADORES_AUDITORIA_INICIALES,
                  ...INDICADORES_TALENTO_HUMANO_INICIALES,
                ])
              }
            />
          )}

          {seccion === 'Capacitación interactiva' && (
            <CapacitacionView
              config={config}
              initialTab={capacitacionTabInicial}
              isSpeaking={isSpeaking}
              setIsSpeaking={setIsSpeaking}
            />
          )}

          {seccion === 'Relación con otros manuales' && <RelacionManualesView />}

          {seccion === 'Mis documentos' && (
            <MisDocumentosView documentos={documentos} setDocumentos={setDocumentos} />
          )}
        </main>
      </div>

      {/* Floating Virtual Assistant Button on All Non-Inicio Views */}
      {seccion !== 'Inicio' && (
        <button
          type="button"
          onClick={() => setHelpDrawerOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#073b70] to-[#0878ce] text-white text-xs font-bold shadow-xl hover:scale-105 transition cursor-pointer no-print"
        >
          <HelpCircle className="w-4 h-4 text-teal-300" />
          <span>Asistente SERPAT</span>
        </button>
      )}

      {/* Contextual Virtual Assistant Help Drawer ("SERPAT" keyword or floating button) */}
      <AnimatePresence>
        {helpDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end"
            onClick={() => setHelpDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: 360 }}
              animate={{ x: 0 }}
              exit={{ x: 360 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white h-full shadow-2xl border-l border-sky-100 p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-sky-100 pb-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0878ce]">
                      Asistente Virtual Contextual
                    </span>
                    <h3 className="text-lg font-extrabold text-[#073b70]">
                      Guía rápida · {seccion}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHelpDrawerOpen(false)}
                    aria-label="Cerrar asistente"
                    className="p-2 rounded-xl hover:bg-sky-50 text-slate-500 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex justify-center bg-sky-50/50 rounded-3xl p-4 border border-sky-100">
                  <Assistant3D
                    pose={getPoseForSection(seccion)}
                    isSpeaking={isSpeaking}
                    compact
                    model3DUrl={config.modelo3DUrl}
                  />
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 space-y-2 text-sm text-slate-700">
                  <div className="text-xs font-extrabold uppercase text-[#073b70]">
                    ¿Cómo usar este apartado?
                  </div>
                  <p className="leading-relaxed">{moduloActualInfo.ayuda}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      hablarTexto(
                        `Estás en el módulo ${seccion}. ${moduloActualInfo.ayuda}`,
                        { ...config, vozActiva: true },
                        () => setIsSpeaking(true),
                        () => setIsSpeaking(false)
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" /> Escuchar explicación
                  </button>
                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={() => {
                        detenerVoz();
                        setIsSpeaking(false);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                    >
                      Detener voz
                    </button>
                  )}
                </div>

                {/* Optional 3D GLB Model URL setting */}
                <div className="pt-4 border-t border-sky-100 space-y-2 text-xs">
                  <label className="block font-bold text-slate-600">
                    URL de modelo 3D externo (.glb / .gltf opcional):
                  </label>
                  <input
                    type="url"
                    value={config.modelo3DUrl}
                    onChange={(e) => setConfig({ ...config, modelo3DUrl: e.target.value })}
                    placeholder="https://.../asistente-serpat.glb"
                    className="w-full px-3 py-2 rounded-xl border border-sky-200"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setHelpDrawerOpen(false)}
                className="w-full mt-6 py-3 rounded-xl bg-sky-50 text-[#073b70] font-bold text-xs hover:bg-sky-100 cursor-pointer"
              >
                Cerrar ayuda
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
