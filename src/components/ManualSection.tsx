import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Volume2,
  Square,
  Lightbulb,
  FileCheck,
  Building2,
  Search,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { ConfiguracionSerpat, ManualTopicId, SectionId } from '../types/serpat';
import {
  INDICADORES_AUDITORIA_INICIALES,
  MANUAL_APARTADOS_DETALLE,
  MANUAL_METADATA,
  MANUAL_TOPICS_LIST,
  MATRIZ_DETALLADA,
  NORMATIVIDAD_APLICABLE,
  TERMINOS_DEFINICIONES,
} from '../data/serpatData';
import { Assistant3D, AssistantPose } from './Assistant3D';
import { hablarTexto, detenerVoz } from '../utils/calculations';

interface ManualSectionProps {
  topic: ManualTopicId;
  onSelectTopic: (topic: ManualTopicId) => void;
  onNavigate: (section: SectionId) => void;
  config: ConfiguracionSerpat;
  isSpeaking: boolean;
  setIsSpeaking: (v: boolean) => void;
}

const PRINCIPALES_FASES_FLUJO = [
  '1. Elaborar Programa de Auditoría',
  '2. Contacto inicial con el auditado',
  '3. Revisar documentación previa',
  '4. Elaborar Plan de Auditoría (FO-CA-01)',
  '5. Preparar documentos (FO-CA-02)',
  '6. Reunión de apertura',
  '7. Realizar auditoría en campo',
  '8. Reunión de cierre',
  '9. Elaborar Informe (FO-CA-03)',
  '10. Acciones correctivas / mejora',
  '11. Seguimiento del programa',
  '12. Evaluación de auditores',
];

export const ManualSection: React.FC<ManualSectionProps> = ({
  topic,
  onSelectTopic,
  onNavigate,
  config,
  isSpeaking,
  setIsSpeaking,
}) => {
  const [filtroNormas, setFiltroNormas] = useState('');
  const [filtroTerminos, setFiltroTerminos] = useState('');

  const currentIndex = MANUAL_TOPICS_LIST.indexOf(topic);
  const detalle = MANUAL_APARTADOS_DETALLE[topic] || MANUAL_APARTADOS_DETALLE['Presentación'];

  const poseTopic: AssistantPose =
    topic === 'Flujograma' || topic === 'Planificación'
      ? 'cronograma'
      : topic === 'Hallazgos'
        ? 'hallazgos'
        : topic === 'Informes'
          ? 'informe'
          : topic === 'Indicadores de gestión'
            ? 'graficas'
            : 'explicar';

  const escucharApartado = () => {
    const textoCompleto = `${detalle.id}. ${detalle.explicacionSencilla}. Ejemplo en SERPAT: ${detalle.ejemploSerpat}`;
    hablarTexto(
      textoCompleto,
      config,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const renderBloqueVisualComplementario = () => {
    if (topic === 'Normatividad aplicable') {
      const filtradas = NORMATIVIDAD_APLICABLE.filter(
        (n) =>
          n.descripcion.toLowerCase().includes(filtroNormas.toLowerCase()) ||
          n.tipo.toLowerCase().includes(filtroNormas.toLowerCase()) ||
          n.anio.includes(filtroNormas)
      );
      return (
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#073b70]">
              Matriz Normativa Oficial ({filtradas.length} registros)
            </h4>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={filtroNormas}
                onChange={(e) => setFiltroNormas(e.target.value)}
                placeholder="Filtrar ley, ISO o año..."
                className="pl-9 pr-3 py-1.5 rounded-xl border border-sky-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-300"
              />
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-sky-100">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#073b70] text-white">
                <tr>
                  <th className="p-3">Tipo</th>
                  <th className="p-3">Año</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Descripción oficial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {filtradas.map((norma, i) => (
                  <tr key={i} className="hover:bg-sky-50/60">
                    <td className="p-3 font-semibold text-[#073b70] whitespace-nowrap">
                      {norma.tipo}
                    </td>
                    <td className="p-3 tabular-nums whitespace-nowrap">{norma.anio}</td>
                    <td className="p-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          norma.vigencia === 'Vigente'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {norma.vigencia}
                      </span>
                    </td>
                    <td className="p-3 text-slate-700">{norma.descripcion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (topic === 'Términos y definiciones') {
      const filtrados = TERMINOS_DEFINICIONES.filter(
        (t) =>
          t.termino.toLowerCase().includes(filtroTerminos.toLowerCase()) ||
          t.definicion.toLowerCase().includes(filtroTerminos.toLowerCase())
      );
      return (
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#073b70]">
              Glosario Oficial ({filtrados.length} términos)
            </h4>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={filtroTerminos}
                onChange={(e) => setFiltroTerminos(e.target.value)}
                placeholder="Buscar término..."
                className="pl-9 pr-3 py-1.5 rounded-xl border border-sky-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-300"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtrados.map((item) => (
              <div
                key={item.termino}
                className="p-4 rounded-2xl bg-sky-50/50 border border-sky-100 space-y-1"
              >
                <h5 className="font-bold text-sm text-[#073b70]">{item.termino}</h5>
                <p className="text-xs text-slate-600 leading-relaxed">{item.definicion}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (topic === 'Flujograma') {
      return (
        <div className="space-y-3 pt-2">
          <h4 className="text-sm font-bold text-[#073b70]">
            Diagrama Visual de Secuencia Oficial (Pág. 11 · SSP-MN-01)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {PRINCIPALES_FASES_FLUJO.map((paso) => (
              <div
                key={paso}
                className="p-3 rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-200 text-xs font-semibold text-[#073b70] flex items-center gap-2 shadow-xs"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#0878ce] shrink-0" />
                <span>{paso}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (topic === 'Etapas del proceso de auditoría') {
      return (
        <div className="space-y-3 pt-2">
          <h4 className="text-sm font-bold text-[#073b70]">
            Matriz Detallada del Procedimiento (Pág. 12-13 · SSP-MN-01)
          </h4>
          <div className="overflow-x-auto rounded-2xl border border-sky-100">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#073b70] text-white">
                <tr>
                  <th className="p-3">Paso</th>
                  <th className="p-3">Actividad / Procedimiento</th>
                  <th className="p-3">Descripción</th>
                  <th className="p-3">Responsable</th>
                  <th className="p-3">Documento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {MATRIZ_DETALLADA.map((row) => (
                  <tr key={row.paso} className="hover:bg-sky-50/50">
                    <td className="p-3 font-bold text-[#0878ce] tabular-nums">{row.paso}</td>
                    <td className="p-3 font-semibold text-[#073b70]">{row.procedimiento}</td>
                    <td className="p-3 text-slate-600">{row.descripcion}</td>
                    <td className="p-3 text-slate-700 whitespace-nowrap">{row.responsable}</td>
                    <td className="p-3 text-teal-700 font-medium whitespace-nowrap">
                      {row.documento}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (topic === 'Indicadores de gestión') {
      return (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-sm font-bold text-[#073b70]">
              Los 15 Indicadores Oficiales del Manual (IG-01 a IG-15)
            </h4>
            <button
              type="button"
              onClick={() => onNavigate('Cuadro de mando integral')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0878ce] text-white text-xs font-bold hover:bg-[#073b70] cursor-pointer"
            >
              Abrir Cuadro de Mando Automatizado <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-sky-100">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#073b70] text-white">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Dimensión</th>
                  <th className="p-3">Indicador</th>
                  <th className="p-3">Fórmula</th>
                  <th className="p-3">Meta</th>
                  <th className="p-3">Frecuencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {INDICADORES_AUDITORIA_INICIALES.map((ind) => (
                  <tr key={ind.id} className="hover:bg-sky-50/50">
                    <td className="p-3 font-bold text-[#073b70] tabular-nums">{ind.codigo}</td>
                    <td className="p-3">{ind.dimension}</td>
                    <td className="p-3 font-semibold text-slate-800">{ind.nombre}</td>
                    <td className="p-3 text-slate-600">{ind.formula}</td>
                    <td className="p-3 font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                      {ind.sentido === 'mayor' ? '≥' : '≤'} {ind.meta} {ind.unidad}
                    </td>
                    <td className="p-3 whitespace-nowrap">{ind.frecuencia}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (topic === 'Hallazgos') {
      return (
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700">
              <p className="font-bold text-[#073b70]">¿Quieres registrar hallazgos reales ahora?</p>
              <p>
                Ve al módulo operativo de Hallazgos y no conformidades para documentar evidencias,
                prioridades y acciones correctivas.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('Hallazgos y no conformidades')}
            className="px-4 py-2 rounded-xl bg-[#0878ce] text-white text-xs font-bold hover:bg-[#073b70] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ir a Hallazgos
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Secondary Menu with all 19 apartados */}
      <aside className="lg:col-span-4 xl:col-span-3 bg-white rounded-3xl border border-sky-100 shadow-sm p-4 space-y-2 lg:sticky lg:top-20">
        <div className="px-2 pb-2 border-b border-sky-100">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0878ce]">
            {MANUAL_METADATA.codigo} · Versión {MANUAL_METADATA.version}
          </span>
          <h3 className="text-sm font-bold text-[#073b70]">Apartados del Manual (19)</h3>
        </div>
        <div className="max-h-[62vh] overflow-y-auto space-y-1 pr-1">
          {MANUAL_TOPICS_LIST.map((item, idx) => {
            const active = item === topic;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onSelectTopic(item)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#073b70] to-[#0878ce] text-white shadow-sm'
                    : 'text-slate-700 hover:bg-sky-50'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-extrabold shrink-0 tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-sky-100 text-[#073b70]'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="truncate">{item}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Content View for Selected Apartado */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-5">
        <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 lg:p-8 space-y-6">
          {/* Header + Audio */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sky-100 pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#0878ce]">
                <BookOpen className="w-4 h-4" />
                <span>
                  Apartado {currentIndex + 1} de {MANUAL_TOPICS_LIST.length}
                </span>
                <span>·</span>
                <span className="text-slate-500">{detalle.paginaPdf}</span>
              </div>
              <h2 className="text-2xl lg:text-3xl font-extrabold text-[#073b70] mt-1">
                {detalle.id}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={() => {
                    detenerVoz();
                    setIsSpeaking(false);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer whitespace-nowrap"
                >
                  <Square className="w-3.5 h-3.5 fill-current" /> Detener audio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={escucharApartado}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#073b70] text-white text-xs font-bold hover:bg-[#0878ce] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" /> Escuchar explicación
                </button>
              )}
            </div>
          </div>

          {/* 3 structured blocks + Assistant 3D */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-9 space-y-5">
              {/* 1. Contenido original */}
              <div className="rounded-2xl border border-sky-100 bg-slate-50/70 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#073b70]">
                  <FileCheck className="w-4 h-4 text-[#0878ce]" /> Contenido original del manual
                  SERPAT
                </div>
                {detalle.contenidoOriginal.map((parrafo, idx) => (
                  <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                    {parrafo}
                  </p>
                ))}
              </div>

              {/* 2. Explicación sencilla */}
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0878ce]">
                  <Lightbulb className="w-4 h-4" /> Explicación sencilla
                </div>
                <p className="text-sm text-[#073b70] leading-relaxed font-medium">
                  {detalle.explicacionSencilla}
                </p>
              </div>

              {/* 3. Ejemplo aplicado a SERPAT */}
              <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                  <Building2 className="w-4 h-4" /> Ejemplo aplicado a SERPAT
                </div>
                <p className="text-sm text-teal-950 leading-relaxed">{detalle.ejemploSerpat}</p>
              </div>
            </div>

            {/* 3D Assistant visual */}
            <div className="xl:col-span-3 flex flex-col items-center bg-sky-50/40 border border-sky-100 rounded-2xl p-4">
              <Assistant3D
                pose={poseTopic}
                isSpeaking={isSpeaking}
                compact
                model3DUrl={config.modelo3DUrl}
              />
              <p className="text-[11px] text-center text-slate-600 mt-2 font-medium">
                Asistente SERPAT explicando: <strong className="text-[#073b70]">{detalle.id}</strong>
              </p>
            </div>
          </div>

          {renderBloqueVisualComplementario()}

          {/* Prev / Next Topic Buttons */}
          <div className="pt-4 border-t border-sky-100 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() => onSelectTopic(MANUAL_TOPICS_LIST[currentIndex - 1])}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-700 text-xs font-bold hover:bg-sky-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Apartado anterior
            </button>
            <button
              type="button"
              disabled={currentIndex >= MANUAL_TOPICS_LIST.length - 1}
              onClick={() => onSelectTopic(MANUAL_TOPICS_LIST[currentIndex + 1])}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0878ce] text-white text-xs font-bold hover:bg-[#073b70] disabled:opacity-40 cursor-pointer"
            >
              Apartado siguiente <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
