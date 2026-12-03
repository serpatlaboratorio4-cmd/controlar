import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Link2,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { ConfiguracionSerpat, DocumentoGuardado } from '../types/serpat';
import {
  DOCUMENTOS_OFICIALES_PDF,
  INSTRUMENTOS_RELACIONADOS,
  JUEGO_DESCUBRE_SERPAT,
} from '../data/serpatData';
import { Assistant3D } from './Assistant3D';
import { hablarTexto } from '../utils/calculations';

interface CapacitacionProps {
  config: ConfiguracionSerpat;
  initialTab?: 'modulos' | 'juego';
  isSpeaking: boolean;
  setIsSpeaking: (v: boolean) => void;
}

interface ModuloCapacitacion {
  id: string;
  titulo: string;
  resumen: string;
  explicacionAsistente: string;
  ejemploSerpat: string;
  casoPractico: string;
  pregunta: string;
  opciones: string[];
  correcta: number;
  retroalimentacion: string;
}

const MODULOS_CAPACITACION: ModuloCapacitacion[] = [
  {
    id: 'cap-1',
    titulo: '1. Fundamentos y Principios de Auditoría (SSP-MN-01)',
    resumen: 'Objetivo del manual, alcance, ciclo PHVA y los 7 principios rectores de ISO 19011.',
    explicacionAsistente:
      'En este módulo aprendes por qué SERPAT realiza auditorías internas: verificar el cumplimiento legal y normativo, mantener la independencia del auditor y sustentar cada hallazgo en evidencia objetiva.',
    ejemploSerpat:
      'El principio de Independencia exige que ningún colaborador ni líder audite su propio proceso en el laboratorio o en administración.',
    casoPractico:
      'Caso: El coordinador de un área solicita auditar él mismo su procedimiento porque conoce mejor los registros. ¿Qué decisión corresponde?',
    pregunta: 'Según el Manual SSP-MN-01, ¿qué se debe hacer ante esa solicitud?',
    opciones: [
      'Designar un auditor independiente que no pertenezca ni ejecute el proceso evaluado.',
      'Permitir la autoauditoría para ahorrar tiempo en el cronograma.',
      'Omitir el principio de independencia si no hay hallazgos previos.',
    ],
    correcta: 0,
    retroalimentacion:
      '¡Correcto! La matriz detallada (Paso 4) y el principio de Independencia prohíben que un auditor evalúe su propio trabajo.',
  },
  {
    id: 'cap-2',
    titulo: '2. Planificación, Cronograma y Lista de Verificación (FO-CA-01 / FO-CA-02)',
    resumen: 'Cómo programar auditorías basadas en riesgos y aplicar la lista de chequeo en campo.',
    explicacionAsistente:
      'Antes de ir a campo, preparamos el Plan de Auditoría FO-CA-01 con objetivo, alcance y criterios, y organizamos la Lista de Verificación FO-CA-02 para recoger evidencias reales.',
    ejemploSerpat:
      'Al auditar trazabilidad de muestras (IG-05), se verifican códigos de muestra, cadena de custodia y registros del listado maestro documental.',
    casoPractico:
      'Caso: Durante la verificación del punto #4 (listado maestro), el área no presenta evidencia de versión ni ubicación de dos formatos.',
    pregunta: '¿Cómo debe registrarse este punto en la lista FO-CA-02?',
    opciones: [
      'Marcar "No cumple", documentar la evidencia faltante y reportar el hallazgo.',
      'Marcar "Cumple" verbalmente si prometen actualizarlo después.',
      'Dejar el formato en blanco sin observaciones.',
    ],
    correcta: 0,
    retroalimentacion:
      '¡Excelente! Toda auditoría se basa en evidencia verificable; si no existe soporte completo, se registra como No cumple con evidencia objetiva.',
  },
  {
    id: 'cap-3',
    titulo: '3. Hallazgos, Evaluación del Auditor e Informe (FO-CA-03)',
    resumen: 'Clasificación de 6 tipos de hallazgos, evaluación 40/60 del auditor e informe final.',
    explicacionAsistente:
      'Los hallazgos pueden ser Conformidad, No conformidad mayor, No conformidad menor, Observación, Oportunidad de mejora o Buena práctica. Al cierre entregamos el Informe FO-CA-03 y evaluamos al auditor.',
    ejemploSerpat:
      'El Líder Auditor entrega el informe FO-CA-03 en máximo 15 días hábiles desde la reunión de apertura (indicador IG-09).',
    casoPractico:
      'Caso: Un laboratorio cumple con la trazabilidad exigida e implementa un doble control visual innovador que agiliza la entrega segura.',
    pregunta: '¿En qué categoría del manual se puede destacar esa iniciativa positiva?',
    opciones: [
      'Buena práctica (y Conformidad respecto al requisito).',
      'No conformidad menor.',
      'Hallazgo vencido.',
    ],
    correcta: 0,
    retroalimentacion:
      '¡Muy bien! El manual define explícitamente "Buena práctica" para reconocer estrategias que generan resultados positivos.',
  },
  {
    id: 'cap-4',
    titulo: '4. Cuadro de Mando Integral y Planes de Mejoramiento',
    resumen: 'Dimensiones Eficacia, Eficiencia y Efectividad, reglas del semáforo y análisis de causa.',
    explicacionAsistente:
      'El Cuadro de Mando traduce los datos en decisiones: Verde cumple la meta, Amarillo alerta dentro del 10 % y Rojo obliga a documentar la causa y crear un plan de acción verificable.',
    ejemploSerpat:
      'Si TH-16 (Plan anual SG-SST, meta ≥ 90 %) cae al 75 %, entra en Rojo y genera plan de acción con responsable y fecha de seguimiento.',
    casoPractico:
      'Caso: Un indicador de auditoría cierra en color Rojo durante el seguimiento trimestral.',
    pregunta: '¿Qué paso es obligatorio según la página 23 del Manual SSP-MN-01?',
    opciones: [
      'Registrar la observación de causa raíz y formular un plan de acción con fecha de cierre.',
      'Esperar al siguiente año sin documentar observaciones.',
      'Modificar manualmente la meta para que aparezca en verde.',
    ],
    correcta: 0,
    retroalimentacion:
      '¡Exacto! Las metas oficiales no se alteran arbitrariamente; los indicadores en rojo requieren observación y plan de acción formal.',
  },
];

export const JuegoDescubreSerpat: React.FC<{
  config: ConfiguracionSerpat;
  isSpeaking: boolean;
  setIsSpeaking: (v: boolean) => void;
}> = ({ config, isSpeaking, setIsSpeaking }) => {
  const [indice, setIndice] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mostrarPista, setMostrarPista] = useState(false);
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [completadas, setCompletadas] = useState<number[]>([]);

  const pregunta = JUEGO_DESCUBRE_SERPAT[indice];
  const terminado = completadas.length === JUEGO_DESCUBRE_SERPAT.length && seleccion !== null;

  const responder = (opIdx: number) => {
    if (seleccion !== null) return;
    setSeleccion(opIdx);
    const esCorrecta = opIdx === pregunta.correcta;
    if (esCorrecta && !completadas.includes(pregunta.id)) {
      setAciertos((a) => a + 1);
    }
    if (!completadas.includes(pregunta.id)) {
      setCompletadas((prev) => [...prev, pregunta.id]);
    }
    hablarTexto(
      pregunta.explicacionAsistente,
      config,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const siguiente = () => {
    setFlipped(false);
    setMostrarPista(false);
    setSeleccion(null);
    setIndice((prev) => (prev + 1) % JUEGO_DESCUBRE_SERPAT.length);
  };

  const reiniciar = () => {
    setIndice(0);
    setFlipped(false);
    setMostrarPista(false);
    setSeleccion(null);
    setAciertos(0);
    setCompletadas([]);
  };

  return (
    <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700">
            <Gamepad2 className="w-4 h-4" /> Juego Inicial Interactivo
          </span>
          <h3 className="text-2xl font-extrabold text-[#073b70]">DESCUBRE SERPAT</h3>
          <p className="text-xs text-slate-600">
            Gira la tarjeta del reto, consulta la pista si la necesitas y valida tu conocimiento con
            explicación del asistente virtual.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-[#073b70] tabular-nums">
            Aciertos: {aciertos} / {JUEGO_DESCUBRE_SERPAT.length}
          </div>
          <button
            type="button"
            onClick={reiniciar}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 text-xs font-bold text-[#073b70] hover:bg-sky-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
          </button>
        </div>
      </div>

      {/* Card Progress Dots */}
      <div className="flex flex-wrap items-center gap-2">
        {JUEGO_DESCUBRE_SERPAT.map((q, i) => (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setIndice(i);
              setFlipped(false);
              setMostrarPista(false);
              setSeleccion(null);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              i === indice
                ? 'bg-[#073b70] text-white'
                : completadas.includes(q.id)
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-sky-50 text-slate-600'
            }`}
          >
            Reto {i + 1}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* 3D Flip Card */}
        <div className="lg:col-span-8">
          <motion.div
            key={pregunta.id}
            initial={{ rotateY: 8, opacity: 0.9 }}
            animate={{ rotateY: 0, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl border-2 border-sky-200 bg-gradient-to-br from-white via-sky-50/30 to-teal-50/30 p-6 shadow-md space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#0878ce] text-white text-xs font-bold">
                Tema: {pregunta.tema}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMostrarPista((p) => !p)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> {mostrarPista ? 'Ocultar pista' : 'Ver pista'}
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="px-3 py-1 rounded-xl bg-sky-100 text-[#073b70] text-xs font-bold cursor-pointer"
                >
                  {flipped ? 'Ver opciones' : 'Girar ficha'}
                </button>
              </div>
            </div>

            <h4 className="text-lg font-extrabold text-[#073b70] leading-snug">
              {pregunta.pregunta}
            </h4>

            {mostrarPista && (
              <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900">
                <strong>Pista del asistente:</strong> {pregunta.pista}
              </div>
            )}

            {flipped ? (
              <div className="p-5 rounded-2xl bg-[#073b70] text-white space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Ficha de respaldo oficial SERPAT
                </div>
                <p className="text-sm leading-relaxed">{pregunta.explicacionAsistente}</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pregunta.opciones.map((op, i) => {
                  const elegida = seleccion === i;
                  const correcta = i === pregunta.correcta;
                  let estilo =
                    'bg-white border-sky-200 text-slate-700 hover:border-[#0878ce] hover:bg-sky-50/50';
                  if (seleccion !== null) {
                    if (correcta) {
                      estilo = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                    } else if (elegida) {
                      estilo = 'bg-rose-50 border-rose-500 text-rose-900';
                    } else {
                      estilo = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => responder(i)}
                      className={`w-full text-left p-4 rounded-2xl border text-sm transition flex items-start gap-3 cursor-pointer ${estilo}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-sky-100 text-[#073b70] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1">{op}</span>
                      {seleccion !== null && correcta && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {seleccion !== null && elegida && !correcta && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {seleccion !== null && (
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-xs text-teal-950 space-y-2">
                <div className="font-extrabold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-teal-700" /> Explicación del Asistente SERPAT:
                </div>
                <p className="leading-relaxed">{pregunta.explicacionAsistente}</p>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={siguiente}
                    className="px-4 py-2 rounded-xl bg-[#073b70] text-white font-bold hover:bg-[#0878ce] cursor-pointer"
                  >
                    {indice < JUEGO_DESCUBRE_SERPAT.length - 1
                      ? 'Siguiente reto'
                      : 'Volver al reto 1'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Assistant Visual */}
        <div className="lg:col-span-4 flex flex-col items-center bg-sky-50/50 rounded-3xl border border-sky-100 p-5">
          <Assistant3D pose="preguntas" isSpeaking={isSpeaking} model3DUrl={config.modelo3DUrl} />
          {terminado && (
            <div className="mt-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-xs text-emerald-900 font-bold">
              <Award className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              ¡Completaste los {JUEGO_DESCUBRE_SERPAT.length} retos de Descubre SERPAT con{' '}
              {aciertos} aciertos!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const CapacitacionView: React.FC<CapacitacionProps> = ({
  config,
  initialTab = 'modulos',
  isSpeaking,
  setIsSpeaking,
}) => {
  const [tab, setTab] = useState<'modulos' | 'juego'>(initialTab);
  const [moduloIdx, setModuloIdx] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, number>>({});

  const modActual = MODULOS_CAPACITACION[moduloIdx];
  const respondidos = Object.keys(respuestas).length;
  const correctos = MODULOS_CAPACITACION.filter((m) => respuestas[m.id] === m.correcta).length;
  const progresoPct = Math.round((respondidos / MODULOS_CAPACITACION.length) * 100);

  return (
    <div className="space-y-6">
      {/* Submenu tabs */}
      <div className="bg-white rounded-2xl border border-sky-100 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('modulos')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'modulos' ? 'bg-[#073b70] text-white' : 'bg-sky-50 text-[#073b70]'
            }`}
          >
            <GraduationCap className="w-4 h-4" /> Módulos de Capacitación
          </button>
          <button
            type="button"
            onClick={() => setTab('juego')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === 'juego' ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-800'
            }`}
          >
            <Gamepad2 className="w-4 h-4" /> Juego Inicial: Descubre SERPAT
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold text-[#073b70]">
          <span>Progreso aprendizaje: {progresoPct} %</span>
          <div className="w-28 h-2.5 rounded-full bg-sky-100 overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all"
              style={{ width: `${progresoPct}%` }}
            />
          </div>
          <span className="tabular-nums text-emerald-700">
            ({correctos}/{MODULOS_CAPACITACION.length} aprobados)
          </span>
        </div>
      </div>

      {tab === 'juego' ? (
        <JuegoDescubreSerpat config={config} isSpeaking={isSpeaking} setIsSpeaking={setIsSpeaking} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white rounded-3xl border border-sky-100 p-4 space-y-2">
            <h3 className="text-sm font-extrabold text-[#073b70] px-2 pb-2 border-b border-sky-100">
              Ruta de Capacitación SERPAT
            </h3>
            {MODULOS_CAPACITACION.map((m, idx) => {
              const active = idx === moduloIdx;
              const ok = respuestas[m.id] === m.correcta;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModuloIdx(idx)}
                  className={`w-full text-left p-3 rounded-2xl text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#073b70] to-[#0878ce] text-white'
                      : 'bg-sky-50/50 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  <span>{m.titulo}</span>
                  {ok && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-[#073b70]">{modActual.titulo}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{modActual.resumen}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  hablarTexto(
                    `${modActual.titulo}. ${modActual.explicacionAsistente}. Ejemplo en SERPAT: ${modActual.ejemploSerpat}`,
                    config,
                    () => setIsSpeaking(true),
                    () => setIsSpeaking(false)
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" /> Escuchar lección
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 space-y-1">
                <div className="font-extrabold text-[#0878ce] uppercase">
                  Explicación del Asistente
                </div>
                <p className="text-slate-700 leading-relaxed">{modActual.explicacionAsistente}</p>
              </div>
              <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-100 space-y-1">
                <div className="font-extrabold text-teal-800 uppercase">Ejemplo en SERPAT</div>
                <p className="text-teal-950 leading-relaxed">{modActual.ejemploSerpat}</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-sky-200 bg-slate-50/70 space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#073b70]">
                Caso Práctico y Mini Evaluación
              </div>
              <p className="text-sm text-slate-700 italic">{modActual.casoPractico}</p>
              <p className="text-sm font-bold text-[#073b70]">{modActual.pregunta}</p>

              <div className="space-y-2">
                {modActual.opciones.map((op, idx) => {
                  const yaRespondio = respuestas[modActual.id] !== undefined;
                  const elegida = respuestas[modActual.id] === idx;
                  const correcta = idx === modActual.correcta;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setRespuestas((prev) => ({ ...prev, [modActual.id]: idx }))}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition cursor-pointer flex items-center justify-between gap-2 ${
                        !yaRespondio
                          ? 'bg-white border-sky-200 hover:bg-sky-50'
                          : correcta
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                            : elegida
                              ? 'bg-rose-50 border-rose-500 text-rose-900'
                              : 'bg-white border-slate-200 text-slate-400'
                      }`}
                    >
                      <span>{op}</span>
                      {yaRespondio && correcta && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {respuestas[modActual.id] !== undefined && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                  {modActual.retroalimentacion}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const RelacionManualesView: React.FC = () => {
  const [seleccionado, setSeleccionado] = useState<(typeof INSTRUMENTOS_RELACIONADOS)[number] | null>(
    null
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 lg:p-8 space-y-6">
        <div className="max-w-3xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-[#0878ce] text-xs font-extrabold uppercase">
            <Link2 className="w-3.5 h-3.5" /> Arquitectura Documental Integrada
          </span>
          <h2 className="text-2xl lg:text-3xl font-extrabold text-[#073b70]">
            ¿CÓMO SE RELACIONA EL MANUAL DE AUDITORÍAS CON LOS DEMÁS INSTRUMENTOS DE SERPAT?
          </h2>
          <p className="text-sm text-slate-600">
            Haz clic en cualquiera de los instrumentos conectados en el diagrama para consultar qué
            es, para qué sirve, qué evalúa, su relación con las auditorías y su aporte a SERPAT.
          </p>
        </div>

        {/* Interactive Connected Diagram */}
        <div className="relative bg-gradient-to-br from-sky-50/70 via-white to-teal-50/50 rounded-3xl border border-sky-100 p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            {/* Left nodes B and C */}
            <div className="space-y-4">
              {INSTRUMENTOS_RELACIONADOS.filter((x) => x.id === 'B' || x.id === 'C').map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => setSeleccionado(inst)}
                  className="w-full text-left p-5 rounded-2xl bg-white border-2 border-sky-200 hover:border-[#0878ce] shadow-sm hover:shadow-lg transition cursor-pointer"
                >
                  <div className="text-[11px] font-extrabold text-[#0878ce]">{inst.codigo}</div>
                  <div className="text-base font-extrabold text-[#073b70] mt-0.5">
                    {inst.titulo}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{inst.subtitulo}</div>
                </button>
              ))}
            </div>

            {/* Central Axis A */}
            <div className="flex flex-col items-center justify-center gap-4">
              {INSTRUMENTOS_RELACIONADOS.filter((x) => x.id === 'A').map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => setSeleccionado(inst)}
                  className="w-full text-center p-6 rounded-3xl bg-gradient-to-br from-[#073b70] to-[#0878ce] text-white shadow-xl hover:scale-[1.02] transition cursor-pointer"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-200">
                    {inst.codigo} · Eje Integrador
                  </div>
                  <div className="text-lg font-extrabold mt-1">{inst.titulo}</div>
                  <div className="text-xs text-sky-100 mt-1">{inst.subtitulo}</div>
                  <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold">
                    Clic para explorar relación
                  </div>
                </button>
              ))}
            </div>

            {/* Right node D + summary */}
            <div className="space-y-4">
              {INSTRUMENTOS_RELACIONADOS.filter((x) => x.id === 'D').map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => setSeleccionado(inst)}
                  className="w-full text-left p-5 rounded-2xl bg-white border-2 border-teal-200 hover:border-teal-500 shadow-sm hover:shadow-lg transition cursor-pointer"
                >
                  <div className="text-[11px] font-extrabold text-teal-700">{inst.codigo}</div>
                  <div className="text-base font-extrabold text-[#073b70] mt-0.5">
                    {inst.titulo}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{inst.subtitulo}</div>
                </button>
              ))}
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 text-xs text-slate-700">
                <strong className="text-[#073b70]">Articulación en el Cuadro de Mando:</strong> Los
                instrumentos B, C y D alimentan directamente los indicadores TH-10 a TH-24 del
                Cuadro de Mando oficial SSP-CMU-01.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detail */}
      <AnimatePresence>
        {seleccionado && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSeleccionado(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-sky-100 overflow-hidden"
            >
              <div className="p-6 bg-gradient-to-r from-[#073b70] to-[#0878ce] text-white flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    {seleccionado.codigo}
                  </span>
                  <h3 className="text-xl font-extrabold">{seleccionado.titulo}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSeleccionado(null)}
                  aria-label="Cerrar detalle"
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-3 text-xs">
                {[
                  ['¿Qué es?', seleccionado.queEs],
                  ['¿Para qué sirve?', seleccionado.paraQueSirve],
                  ['¿Qué evalúa?', seleccionado.queEvalua],
                  ['Relación con las auditorías internas', seleccionado.relacionAuditorias],
                  ['¿Cómo aporta a SERPAT?', seleccionado.aporteSerpat],
                ].map(([label, text]) => (
                  <div
                    key={label}
                    className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-100 space-y-1"
                  >
                    <div className="font-extrabold text-[#073b70]">{label}</div>
                    <p className="text-slate-700 leading-relaxed">{text}</p>
                  </div>
                ))}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setSeleccionado(null)}
                    className="px-5 py-2 rounded-xl bg-[#073b70] text-white font-bold hover:bg-[#0878ce] cursor-pointer"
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

interface MisDocumentosProps {
  documentos: DocumentoGuardado[];
  setDocumentos: React.Dispatch<React.SetStateAction<DocumentoGuardado[]>>;
}

export const MisDocumentosView: React.FC<MisDocumentosProps> = ({
  documentos,
  setDocumentos,
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [vistaDoc, setVistaDoc] = useState<DocumentoGuardado | null>(null);

  const todosDocs = useMemo<DocumentoGuardado[]>(
    () => [...(DOCUMENTOS_OFICIALES_PDF as DocumentoGuardado[]), ...documentos],
    [documentos]
  );

  const categorias = [
    'Todas',
    'Documento oficial',
    'Informe de auditoría',
    'Evaluación de auditor',
    'Cronograma',
    'Lista de verificación',
    'Plan de mejoramiento',
    'Cuadro de mando',
  ];

  const filtrados = useMemo(
    () =>
      todosDocs.filter((d) => {
        if (categoriaFiltro !== 'Todas' && d.categoria !== categoriaFiltro) return false;
        if (
          busqueda.trim() &&
          !`${d.nombre} ${d.categoria} ${d.contenido}`
            .toLowerCase()
            .includes(busqueda.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [todosDocs, categoriaFiltro, busqueda]
  );

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const nuevo: DocumentoGuardado = {
        id: `doc-${Date.now()}`,
        nombre: file.name,
        categoria: 'Documento oficial',
        fecha: new Date().toISOString().slice(0, 10),
        contenido: `Archivo cargado (${Math.round(file.size / 1024)} KB)`,
        fileDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
      };
      setDocumentos((prev) => [nuevo, ...prev]);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0878ce]">
              Repositorio Unificado SERPAT
            </span>
            <h3 className="text-xl font-extrabold text-[#073b70] flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#0878ce]" /> Mis Documentos y Soportes Oficiales
            </h3>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer">
            <Upload className="w-4 h-4" /> Subir soporte (PDF/Imagen)
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar informes, evaluaciones, cronogramas, listas o PDFs oficiales..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-sky-200"
            />
          </div>
          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="px-3 py-2 rounded-xl border border-sky-200 font-semibold"
          >
            {categorias.map((c) => (
              <option key={c} value={c}>
                Categoría: {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Document Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((doc) => {
          const esOficial = DOCUMENTOS_OFICIALES_PDF.some((x) => x.id === doc.id);
          const href = doc.url || doc.fileDataUrl;
          return (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0878ce] text-[11px] font-bold">
                    {doc.categoria}
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">{doc.fecha}</span>
                </div>
                <h4 className="font-bold text-sm text-[#073b70] flex items-start gap-2">
                  <FileText className="w-4 h-4 text-[#0878ce] shrink-0 mt-0.5" />
                  <span>{doc.nombre}</span>
                </h4>
                <p className="text-xs text-slate-600 line-clamp-3">{doc.contenido}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setVistaDoc(doc)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 text-[#073b70] text-xs font-bold hover:bg-sky-100 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Ver
                </button>
                {href && (
                  <a
                    href={href}
                    download={doc.nombre}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    <Download className="w-3.5 h-3.5" /> Descargar
                  </a>
                )}
                {!esOficial && (
                  <button
                    type="button"
                    onClick={() =>
                      setDocumentos((prev) => prev.filter((item) => item.id !== doc.id))
                    }
                    aria-label="Eliminar documento"
                    className="p-1.5 rounded-xl hover:bg-rose-100 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Document Viewer Modal */}
      {vistaDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVistaDoc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-sky-100 overflow-hidden"
          >
            <div className="p-5 bg-[#073b70] text-white flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-sky-200 font-bold uppercase">
                  {vistaDoc.categoria} · {vistaDoc.fecha}
                </div>
                <h4 className="font-bold text-base">{vistaDoc.nombre}</h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir
                </button>
                <button
                  type="button"
                  onClick={() => setVistaDoc(null)}
                  aria-label="Cerrar visor"
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              {vistaDoc.url ? (
                <iframe
                  src={vistaDoc.url}
                  title={vistaDoc.nombre}
                  className="w-full h-[65vh] rounded-xl border border-sky-100"
                />
              ) : vistaDoc.fileDataUrl && vistaDoc.fileDataUrl.startsWith('data:image') ? (
                <img
                  src={vistaDoc.fileDataUrl}
                  alt={vistaDoc.nombre}
                  className="max-w-full mx-auto rounded-xl"
                />
              ) : (
                <pre className="whitespace-pre-wrap text-sm text-slate-700 font-sans leading-relaxed bg-sky-50/40 p-5 rounded-2xl border border-sky-100">
                  {vistaDoc.contenido}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
