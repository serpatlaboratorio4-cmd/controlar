export type SectionId =
  | 'Inicio'
  | 'Conoce SERPAT'
  | 'Presentación del manual'
  | 'Conoce el manual de auditorías'
  | 'Planificación de auditorías'
  | 'Cronograma de auditorías'
  | 'Ejecución de auditorías'
  | 'Lista de verificación'
  | 'Hallazgos y no conformidades'
  | 'Evaluación del auditor'
  | 'Informes de auditoría'
  | 'Planes de mejoramiento'
  | 'Cuadro de mando integral'
  | 'Capacitación interactiva'
  | 'Relación con otros manuales'
  | 'Mis documentos';

export type ManualTopicId =
  | 'Presentación'
  | 'Introducción'
  | 'Objetivo'
  | 'Alcance'
  | 'Responsables'
  | 'Normatividad aplicable'
  | 'Términos y definiciones'
  | 'Principios de auditoría'
  | 'Tipos de auditoría'
  | 'Gestión del programa de auditoría'
  | 'Flujograma'
  | 'Etapas del proceso de auditoría'
  | 'Planificación'
  | 'Ejecución'
  | 'Hallazgos'
  | 'Informes'
  | 'Seguimiento'
  | 'Indicadores de gestión'
  | 'Conclusión';

export type PerspectivaCMI =
  | 'Financiera'
  | 'Clientes'
  | 'Procesos internos'
  | 'Aprendizaje y crecimiento';

export type Dimension = 'Eficacia' | 'Eficiencia' | 'Efectividad';
export type Sentido = 'mayor' | 'menor' | 'igual';
export type EstadoSemaforo = 'Cumple' | 'Alerta' | 'No cumple' | 'Pendiente de diligenciar';

export interface IndicadorItem {
  id: string;
  codigo: string;
  tablero: 'auditoria' | 'talento_humano';
  perspectiva: PerspectivaCMI;
  procedimiento: string;
  dimension: Dimension;
  nombre: string;
  objetivo: string;
  formula: string;
  numeradorLabel: string;
  denominadorLabel: string;
  esPorcentaje: boolean;
  meta: number;
  sentido: Sentido;
  unidad: string;
  frecuencia: string;
  responsable: string;
  fasePhva: string;
  periodo: string;
  numerador: string;
  denominador: string;
  observacion: string;
  accion: string;
  fechaSeguimiento: string;
  rangosPendientesAprobacion?: boolean;
}

export interface EvaluacionIndicador {
  resultado: number | null;
  porcentajeCumplimiento: number | null;
  estado: EstadoSemaforo;
}

export type EstadoAuditoria = 'Programada' | 'En proceso' | 'Finalizada' | 'Vencida';

export interface PlanAuditoriaItem {
  id: string;
  codigo: string;
  proceso: string;
  objetivo: string;
  alcance: string;
  responsable: string;
  auditor: string;
  fechaInicio: string;
  fechaFin: string;
  criterios: string;
  observaciones: string;
  estado: EstadoAuditoria;
  independenciaVerificada: boolean;
}

export interface CronogramaActividad {
  id: string;
  codigo: string;
  actividad: string;
  proceso: string;
  responsable: string;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoAuditoria;
  observaciones: string;
}

export type RespuestaChecklist = 'Cumple' | 'No cumple' | 'No aplica' | 'Pendiente';

export interface ChecklistItem {
  id: string;
  bloque: string;
  numero: number;
  proceso: string;
  auditor: string;
  fecha: string;
  criterio: string;
  requisito: string;
  evidencia: string;
  resultado: RespuestaChecklist;
  observaciones: string;
}

export type TipoHallazgo =
  | 'Conformidad'
  | 'No conformidad mayor'
  | 'No conformidad menor'
  | 'Observación'
  | 'Oportunidad de mejora'
  | 'Buena práctica';

export type PrioridadHallazgo = 'Alta' | 'Media' | 'Baja';
export type EstadoHallazgo = 'Abierto' | 'En proceso' | 'Cerrado' | 'Vencido';

export interface HallazgoItem {
  id: string;
  codigo: string;
  proceso: string;
  fecha: string;
  descripcion: string;
  evidencia: string;
  tipo: TipoHallazgo;
  prioridad: PrioridadHallazgo;
  responsable: string;
  accionCorrectiva: string;
  fechaCompromiso: string;
  estado: EstadoHallazgo;
  criterio?: string;
  causaRaiz?: string;
}

export interface EvaluacionAuditorAspecto {
  id: string;
  evaluador: 'Auditado' | 'Auditor líder';
  aspecto: string;
  calificacion: 'Bueno' | 'Aceptable' | 'Por mejorar' | '';
  puntaje: number;
}

export interface EvaluacionAuditorRecord {
  id: string;
  fecha: string;
  procesoAuditado: string;
  auditorEvaluado: string;
  nombreAuditado: string;
  nombreAuditorLider: string;
  aspectos: EvaluacionAuditorAspecto[];
  comentarios: string;
  puntosMejora: string;
}

export interface InformeAuditoriaRecord {
  id: string;
  codigoDocumental: string;
  version: string;
  fecha: string;
  procesoAuditado: string;
  objetivo: string;
  alcance: string;
  auditor: string;
  responsables: string;
  criterios: string;
  actividadesRealizadas: string;
  evidencias: string;
  hallazgosResumen: string;
  conclusiones: string;
  recomendaciones: string;
  accionesMejora: string;
  firmaAuditor: string;
  firmaLiderProceso: string;
  firmaAuditado: string;
  firmaCoordinadorCalidad: string;
}

export interface PlanMejoramientoItem {
  id: string;
  hallazgoRelacionado: string;
  accionMejora: string;
  responsable: string;
  fechaInicio: string;
  fechaLimite: string;
  evidencia: string;
  estado: 'Pendiente' | 'En ejecución' | 'Cerrado' | 'Vencido';
  porcentajeAvance: number;
  fechaCierre: string;
}

export interface DocumentoGuardado {
  id: string;
  nombre: string;
  categoria:
    | 'Informe de auditoría'
    | 'Evaluación de auditor'
    | 'Cronograma'
    | 'Lista de verificación'
    | 'Plan de mejoramiento'
    | 'Cuadro de mando'
    | 'Documento oficial';
  fecha: string;
  contenido: string;
  fileDataUrl?: string;
  url?: string;
}

export interface ConfiguracionSerpat {
  sede: string;
  responsableCalidad: string;
  auditorDefecto: string;
  periodoDefecto: string;
  margenAlertaPorcentaje: number;
  vozActiva: boolean;
  velocidadVoz: number;
  modelo3DUrl: string;
}
