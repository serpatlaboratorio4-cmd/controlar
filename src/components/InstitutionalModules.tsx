import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Building2,
  ShieldCheck,
  Microscope,
  Users,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  X,
  Gamepad2,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { ConfiguracionSerpat, SectionId } from '../types/serpat';
import { Assistant3D } from './Assistant3D';
import { hablarTexto, detenerVoz } from '../utils/calculations';
import { MANUAL_METADATA } from '../data/serpatData';

interface ConoceSerpatProps {
  config: ConfiguracionSerpat;
  onNavigate: (section: SectionId) => void;
  onOpenGame: () => void;
  isSpeaking: boolean;
  setIsSpeaking: (v: boolean) => void;
}

interface TarjetaConoce {
  id: string;
  titulo: string;
  resumen: string;
  icono: React.ComponentType<{ className?: string }>;
  color: string;
  detalle: string[];
  rolesOProcesos: string[];
  audio: string;
}

const TARJETAS_SERPAT: TarjetaConoce[] = [
  {
    id: 'identidad',
    titulo: '¿Quién es SERPAT?',
    resumen: 'Servicios de patología y diagnóstico clínico basados en calidad y seguridad.',
    icono: Microscope,
    color: 'from-[#073b70] to-[#0878ce]',
    detalle: [
      'SERPAT Servicios de Patología S.A.S. es una organización dedicada a prestar servicios de patología y diagnóstico.',
      'De acuerdo con el Manual SSP-MN-01, la confiabilidad de los resultados diagnósticos, la trazabilidad integral de las muestras y la satisfacción de los clientes constituyen pilares fundamentales del servicio.',
    ],
    rolesOProcesos: [
      'Trazabilidad de muestras de patología (meta 100 % en IG-05)',
      'Entrega oportuna y confiable de resultados diagnósticos',
      'Seguridad y bioseguridad en el laboratorio (SG-SST)',
    ],
    audio:
      'SERPAT Servicios de Patología S.A.S. presta servicios de patología y diagnóstico clínico, donde la trazabilidad completa de las muestras y la confiabilidad de los resultados son esenciales.',
  },
  {
    id: 'roles',
    titulo: 'Estructura de Responsables',
    resumen: 'Roles definidos en el Manual SSP-MN-01 para garantizar gobierno y control.',
    icono: Users,
    color: 'from-[#0878ce] to-[#0ea5e9]',
    detalle: [
      'El Manual de Auditoría y Cuadro de Mando (pág. 6) define claramente la participación de toda la organización en la gestión de calidad y mejora continua.',
    ],
    rolesOProcesos: [
      'Gerente general: aprueba el manual y toma decisiones estratégicas.',
      'Auditor interno / Responsable de calidad: verifica el cumplimiento de procedimientos.',
      'Líderes de área: supervisan los procesos y proponen mejoras.',
      'Analista de gestión: actualiza y evalúa los indicadores del Cuadro de Mando.',
      'Colaboradores: cumplen los procedimientos y participan en el mejoramiento continuo.',
    ],
    audio:
      'En SERPAT cada rol aporta a la calidad: el gerente general aprueba y decide; el auditor interno verifica; los líderes supervisan y proponen mejoras; el analista de gestión evalúa indicadores y los colaboradores cumplen los procedimientos.',
  },
  {
    id: 'procesos',
    titulo: 'Procesos Auditables y Talento Humano',
    resumen: 'Cadena de valor documentada en SSP-MN-01 y SSP-CMU-01.',
    icono: Building2,
    color: 'from-[#0284c7] to-[#14b8a6]',
    detalle: [
      'Las auditorías internas y el Cuadro de Mando cubren tanto los procesos operativos de patología y calidad como los 8 procedimientos oficiales del proceso de Talento Humano (SSP-CMU-01):',
    ],
    rolesOProcesos: [
      '1. Preselección y selección · 2. Inducción y reinducción',
      '3. Capacitación y entrenamiento · 4. Bienestar social laboral',
      '5. Evaluación del desempeño · 6. Seguridad y Salud en el Trabajo (SG-SST)',
      '7. Servicio al cliente · 8. Nómina y gestión financiera',
    ],
    audio:
      'Nuestros sistemas cubren los procesos de patología, calidad, gestión documental y los ocho procedimientos de Talento Humano definidos en el cuadro de mando oficial.',
  },
  {
    id: 'cultura',
    titulo: 'Cultura de Auditoría y Mejora',
    resumen: 'Ciclo PHVA, enfoque en evidencia y toma de decisiones con semáforos.',
    icono: ShieldCheck,
    color: 'from-[#0f766e] to-[#0878ce]',
    detalle: [
      'SERPAT fundamenta sus auditorías en la norma ISO 19011:2018, el ciclo PHVA (Planificar, Hacer, Verificar, Actuar) y la independencia del equipo auditor.',
      'Ningún auditor evalúa su propio trabajo y todo hallazgo se respalda en evidencia objetiva verificable.',
    ],
    rolesOProcesos: [
      'Planificar: Programa y Plan de Auditoría (FO-CA-01)',
      'Hacer: Lista de Chequeo (FO-CA-02) y entrevistas en campo',
      'Verificar: Informe de Auditoría (FO-CA-03) e Indicadores',
      'Actuar: Planes de mejoramiento y verificación de eficacia',
    ],
    audio:
      'La cultura de SERPAT aplica el ciclo PHVA: planificar con criterios claros, verificar con evidencias objetivas y actuar con planes de mejora eficaces.',
  },
];

export const ConoceSerpatView: React.FC<ConoceSerpatProps> = ({
  config,
  onNavigate,
  onOpenGame,
  isSpeaking,
  setIsSpeaking,
}) => {
  const [selectedCard, setSelectedCard] = useState<TarjetaConoce | null>(null);
  const [pasoTour, setPasoTour] = useState(0);

  const tourProcesos = [
    {
      fase: '1. Planificar (FO-CA-01)',
      desc: 'Definimos qué procesos requieren revisión según riesgos, quejas, auditorías previas y metas.',
    },
    {
      fase: '2. Hacer (FO-CA-02)',
      desc: 'Ejecutamos la auditoría en laboratorio y áreas administrativas recopilando evidencias verificables.',
    },
    {
      fase: '3. Verificar (FO-CA-03 & CMI)',
      desc: 'Emitimos el informe oficial y evaluamos el cumplimiento de indicadores mediante semáforos.',
    },
    {
      fase: '4. Actuar (Mejora Continua)',
      desc: 'Implementamos acciones correctivas sobre causas raíz y validamos que no haya reincidencia.',
    },
  ];

  const hablarExplicacion = (texto: string) => {
    hablarTexto(
      texto,
      config,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner Intro */}
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 lg:p-8 flex flex-col lg:flex-row items-center gap-6">
        <div className="flex-1 space-y-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-[#0878ce] text-xs font-bold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" /> Conoce nuestra organización
          </span>
          <h2 className="text-2xl lg:text-3xl font-extrabold text-[#073b70]">
            {MANUAL_METADATA.entidad}
          </h2>
          <p className="text-sm lg:text-base text-slate-600 leading-relaxed max-w-2xl">
            Explora cómo funciona SERPAT, quiénes integran la estructura de calidad y cómo el
            sistema de auditorías internas y el Cuadro de Mando garantizan diagnósticos de patología
            seguros, trazables y orientados al cliente.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                hablarExplicacion(
                  'En el módulo Conoce SERPAT puedes explorar nuestras tarjetas interactivas en 3D sobre identidad, responsables, procesos y cultura de mejora continua.'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#073b70] text-white text-sm font-semibold hover:bg-[#0878ce] transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" /> Escuchar guía
            </button>
            <button
              type="button"
              onClick={onOpenGame}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gamepad2 className="w-4 h-4" /> Jugar: Descubre SERPAT
            </button>
            <button
              type="button"
              onClick={() => onNavigate('Presentación del manual')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50/70 text-[#073b70] text-sm font-semibold hover:bg-sky-100 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ir a Presentación del manual <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="w-44 lg:w-52 shrink-0 flex flex-col items-center">
          <Assistant3D pose="explicar" isSpeaking={isSpeaking} compact model3DUrl={config.modelo3DUrl} />
        </div>
      </div>

      {/* 3D Interactive Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {TARJETAS_SERPAT.map((card) => {
          const Icon = card.icono;
          return (
            <motion.button
              key={card.id}
              type="button"
              whileHover={{ y: -5, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                setSelectedCard(card);
                hablarExplicacion(card.audio);
              }}
              className="text-left bg-white rounded-3xl border border-sky-100 shadow-sm hover:shadow-xl hover:border-sky-300 transition-all p-6 flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center shadow-md shrink-0`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-[#0878ce] bg-sky-50 px-3 py-1 rounded-full group-hover:bg-[#0878ce] group-hover:text-white transition">
                  Ver detalle interactivo
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#073b70]">{card.titulo}</h3>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{card.resumen}</p>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#0878ce]">
                <span>{card.rolesOProcesos.length} elementos documentados</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Visual Process Tour */}
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#073b70] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#0878ce]" /> Recorrido visual por el ciclo PHVA de
              SERPAT
            </h3>
            <p className="text-sm text-slate-500">
              Selecciona cada etapa para visualizar cómo opera el control interno en la empresa.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 tabular-nums">
            Etapa {pasoTour + 1} de {tourProcesos.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {tourProcesos.map((item, idx) => {
            const active = pasoTour === idx;
            return (
              <button
                key={item.fase}
                type="button"
                onClick={() => setPasoTour(idx)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-[#073b70] to-[#0878ce] text-white border-[#073b70] shadow-md'
                    : 'bg-sky-50/50 border-sky-100 text-slate-700 hover:bg-sky-50'
                }`}
              >
                <div className="text-xs font-extrabold uppercase tracking-wider opacity-80">
                  Paso {idx + 1}
                </div>
                <div className="font-bold text-sm mt-1">{item.fase}</div>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-sky-50/70 border border-sky-100 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-bold text-[#073b70]">{tourProcesos[pasoTour].fase}</h4>
            <p className="text-sm text-slate-700">{tourProcesos[pasoTour].desc}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={pasoTour === 0}
              onClick={() => setPasoTour((p) => Math.max(0, p - 1))}
              className="px-3 py-2 rounded-xl border border-sky-200 bg-white text-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={pasoTour === tourProcesos.length - 1}
              onClick={() => setPasoTour((p) => Math.min(tourProcesos.length - 1, p + 1))}
              className="px-3 py-2 rounded-xl bg-[#0878ce] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* Popup Detail Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => {
              detenerVoz();
              setIsSpeaking(false);
              setSelectedCard(null);
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-sky-100 overflow-hidden"
            >
              <div
                className={`p-6 bg-gradient-to-r ${selectedCard.color} text-white flex items-center justify-between`}
              >
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold opacity-85">
                    Información oficial SERPAT
                  </span>
                  <h3 className="text-xl font-bold mt-0.5">{selectedCard.titulo}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    detenerVoz();
                    setIsSpeaking(false);
                    setSelectedCard(null);
                  }}
                  aria-label="Cerrar ventana"
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                {selectedCard.detalle.map((p, idx) => (
                  <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                    {p}
                  </p>
                ))}
                <div className="bg-sky-50/70 rounded-2xl p-4 border border-sky-100 space-y-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#073b70]">
                    Puntos clave del manual
                  </h4>
                  <ul className="space-y-2">
                    {selectedCard.rolesOProcesos.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => hablarExplicacion(selectedCard.audio)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50 text-[#073b70] text-xs font-bold hover:bg-sky-100 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" /> Repetir explicación
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      detenerVoz();
                      setIsSpeaking(false);
                      setSelectedCard(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface PresentacionManualProps {
  config: ConfiguracionSerpat;
  onNavigate: (section: SectionId) => void;
  isSpeaking: boolean;
  setIsSpeaking: (v: boolean) => void;
}

const DIAPOSITIVAS_PRESENTACION = [
  {
    titulo: '1. ¿Qué es el Manual de Auditorías (SSP-MN-01)?',
    subtitulo: 'Propósito institucional en SERPAT Servicios de Patología S.A.S.',
    puntos: [
      'Establece los lineamientos oficiales para planificar, ejecutar, hacer seguimiento y evaluar los procesos de SERPAT.',
      'Permite verificar el cumplimiento de requisitos legales, normativos e internos aplicables.',
      'Integra el sistema de auditorías internas (ISO 19011) con el Cuadro de Mando Integral y sus indicadores.',
    ],
    notaAsistente:
      'El Manual de Auditorías SSP-MN-01 es la guía práctica oficial de SERPAT para asegurar que todos nuestros procesos se evalúen con objetividad, evidencias y enfoque en la mejora continua.',
  },
  {
    titulo: '2. ¿Para qué sirve dentro de SERPAT?',
    subtitulo: 'Beneficios directos en patología, diagnóstico y gestión',
    puntos: [
      'Fortalece la trazabilidad de las muestras biológicas (indicador IG-05, meta 100 %) y la confiabilidad diagnóstica.',
      'Reduce la improvisación mediante formatos estandarizados: Plan (FO-CA-01), Lista de chequeo (FO-CA-02) e Informe (FO-CA-03).',
      'Convierte los hallazgos en planes de mejoramiento con análisis de causa raíz y verificación de eficacia.',
    ],
    notaAsistente:
      'Más allá de cumplir normas, el manual sirve para prevenir errores, proteger la seguridad de las muestras y ayudar a la gerencia a tomar decisiones oportunas basadas en datos.',
  },
  {
    titulo: '3. ¿Cómo se articula con el Cuadro de Mando?',
    subtitulo: 'Medición por semáforos y dimensiones del desempeño',
    puntos: [
      'Evalúa 15 indicadores de auditoría (IG-01 a IG-15) y 24 indicadores de Talento Humano (TH-01 a TH-24).',
      'Mide tres dimensiones: Eficacia (cumplir lo planeado), Eficiencia (uso de recursos) y Efectividad (impacto real).',
      'Semáforo oficial: Verde cumple la meta; Amarillo está en margen de alerta del 10 %; Rojo exige plan de acción.',
    ],
    notaAsistente:
      'Cuando ejecutamos una auditoría y actualizamos el Cuadro de Mando, todo indicador en rojo dispara automáticamente una acción de mejora con responsable y fecha de seguimiento.',
  },
  {
    titulo: '4. Tu ruta dentro del Centro Interactivo',
    subtitulo: 'Del conocimiento a la práctica empresarial',
    puntos: [
      '1. Conoce los 19 apartados originales del manual con explicaciones sencillas y ejemplos.',
      '2. Planifica y programa auditorías con calendario visual, lista FO-CA-02 y registro de hallazgos.',
      '3. Evalúa al auditor (formato SGC 2025), genera informes FO-CA-03 y controla el Cuadro de Mando en Excel/PDF.',
    ],
    notaAsistente:
      'Ya estás listo para recorrer cada módulo. Puedes pasar directamente a Conoce el Manual de Auditorías o empezar a planificar una auditoría en la plataforma.',
  },
];

export const PresentacionManualView: React.FC<PresentacionManualProps> = ({
  config,
  onNavigate,
  isSpeaking,
  setIsSpeaking,
}) => {
  const [iniciada, setIniciada] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const slideActual = DIAPOSITIVAS_PRESENTACION[slideIdx];

  const hablarSlide = (idx: number) => {
    const s = DIAPOSITIVAS_PRESENTACION[idx];
    hablarTexto(
      `${s.titulo}. ${s.notaAsistente}`,
      config,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  return (
    <div className="space-y-6">
      {!iniciada ? (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-lg p-8 lg:p-12 flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-1 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 text-[#0878ce] text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" /> Presentación Ejecutiva · {MANUAL_METADATA.codigo}
            </span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-[#073b70] leading-tight">
              ¿QUÉ ES EL MANUAL DE AUDITORÍAS Y PARA QUÉ SIRVE?
            </h2>
            <p className="text-slate-600 text-base leading-relaxed max-w-2xl">
              Descubre en una presentación interactiva de 4 pasos guiada por nuestro asistente
              virtual cómo SERPAT Servicios de Patología S.A.S. estructura sus auditorías internas,
              asegura la trazabilidad de las muestras y controla su gestión con el Cuadro de Mando.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIniciada(true);
                  setSlideIdx(0);
                  hablarSlide(0);
                }}
                className="inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#073b70] to-[#0878ce] text-white font-bold text-sm shadow-lg hover:shadow-xl transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-5 h-5 fill-current" /> INICIAR PRESENTACIÓN
              </button>
              <button
                type="button"
                onClick={() => onNavigate('Conoce el manual de auditorías')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl border border-sky-200 bg-sky-50/70 text-[#073b70] font-bold text-sm hover:bg-sky-100 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" /> Ver 19 apartados del manual
              </button>
            </div>
          </div>
          <div className="w-60 lg:w-72 shrink-0 flex justify-center">
            <Assistant3D pose="explicar" isSpeaking={isSpeaking} model3DUrl={config.modelo3DUrl} />
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-sky-100 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-[#073b70] via-[#0859a3] to-[#0878ce] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-sky-200">
                Presentación Interactiva SERPAT · Diapositiva {slideIdx + 1} de{' '}
                {DIAPOSITIVAS_PRESENTACION.length}
              </span>
              <h3 className="text-lg font-bold">{slideActual.titulo}</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => hablarSlide(slideIdx)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" /> Narrar
              </button>
              <button
                type="button"
                onClick={() => {
                  detenerVoz();
                  setIsSpeaking(false);
                  setIniciada(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
              >
                Salir
              </button>
            </div>
          </div>

          <div className="p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#0878ce]">
                  {slideActual.subtitulo}
                </p>
                <h2 className="text-2xl lg:text-3xl font-extrabold text-[#073b70] mt-1">
                  {slideActual.titulo}
                </h2>
              </div>

              <div className="space-y-3">
                {slideActual.puntos.map((punto, idx) => (
                  <motion.div
                    key={`${slideIdx}-${idx}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-sky-50/70 border border-sky-100"
                  >
                    <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                    <p className="text-sm lg:text-base text-slate-700 leading-relaxed">{punto}</p>
                  </motion.div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-[#073b70]/5 border border-[#073b70]/15 text-sm text-[#073b70]">
                <strong className="font-bold">Explicación del Asistente SERPAT: </strong>
                {slideActual.notaAsistente}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              <Assistant3D
                pose={slideIdx === 2 ? 'graficas' : 'explicar'}
                isSpeaking={isSpeaking}
                model3DUrl={config.modelo3DUrl}
              />
            </div>
          </div>

          {/* Slide Navigation Footer */}
          <div className="px-6 py-4 bg-slate-50 border-t border-sky-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {DIAPOSITIVAS_PRESENTACION.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Ir a diapositiva ${i + 1}`}
                  onClick={() => {
                    setSlideIdx(i);
                    hablarSlide(i);
                  }}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    i === slideIdx ? 'w-8 bg-[#0878ce]' : 'w-2.5 bg-sky-200 hover:bg-sky-300'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={slideIdx === 0}
                onClick={() => {
                  const prev = Math.max(0, slideIdx - 1);
                  setSlideIdx(prev);
                  hablarSlide(prev);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-sky-200 bg-white text-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Anterior
              </button>
              {slideIdx < DIAPOSITIVAS_PRESENTACION.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    const next = slideIdx + 1;
                    setSlideIdx(next);
                    hablarSlide(next);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0878ce] text-white text-xs font-bold hover:bg-[#073b70] cursor-pointer"
                >
                  Siguiente <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('Conoce el manual de auditorías')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 cursor-pointer"
                >
                  Explorar el Manual Completo <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
