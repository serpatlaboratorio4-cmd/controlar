import {
  ChecklistItem,
  ConfiguracionSerpat,
  CronogramaActividad,
  EvaluacionAuditorAspecto,
  EvaluacionAuditorRecord,
  IndicadorItem,
  InformeAuditoriaRecord,
  ManualTopicId,
  PlanAuditoriaItem,
} from '../types/serpat';

export const MANUAL_METADATA = {
  entidad: 'SERPAT SERVICIOS DE PATOLOGÍA S.A.S.',
  tituloCentro: 'CENTRO INTERACTIVO DE AUDITORÍAS Y CUADRO DE MANDO',
  documento: 'MANUAL DE AUDITORÍA Y CUADRO DE MANDO',
  codigo: 'SSP-MN-01',
  version: '01',
  fecha: '12/11/2026',
  cuadroTalentoCodigo: 'SSP-CMU-01',
  cuadroTalentoVersion: '02',
  cuadroTalentoFecha: '30/11/2026',
};

export const MENSAJE_BIENVENIDA_SERPAT =
  '¡Hola! Te doy la bienvenida a SERPAT, Servicios de Patología S.A.S., una empresa dedicada a prestar servicios de patología y diagnóstico. En este espacio conocerás cómo funciona nuestra organización, cómo realizamos las auditorías internas y cómo utilizamos nuestros indicadores para evaluar los resultados y promover la mejora continua. Te acompañaré durante este recorrido para que aprendas a planificar una auditoría, ejecutarla, identificar hallazgos, elaborar informes y hacer seguimiento a las acciones de mejora. ¡Comencemos!';

export const MANUAL_TOPICS_LIST: ManualTopicId[] = [
  'Presentación',
  'Introducción',
  'Objetivo',
  'Alcance',
  'Responsables',
  'Normatividad aplicable',
  'Términos y definiciones',
  'Principios de auditoría',
  'Tipos de auditoría',
  'Gestión del programa de auditoría',
  'Flujograma',
  'Etapas del proceso de auditoría',
  'Planificación',
  'Ejecución',
  'Hallazgos',
  'Informes',
  'Seguimiento',
  'Indicadores de gestión',
  'Conclusión',
];

export interface ApartadoManualDetalle {
  id: ManualTopicId;
  paginaPdf: string;
  contenidoOriginal: string[];
  explicacionSencilla: string;
  ejemploSerpat: string;
}

export const MANUAL_APARTADOS_DETALLE: Record<ManualTopicId, ApartadoManualDetalle> = {
  Presentación: {
    id: 'Presentación',
    paginaPdf: 'Pág. 3 · SSP-MN-01',
    contenidoOriginal: [
      'El presente Manual de Auditoría y Cuadro de Mando establece los lineamientos generales para la planificación, ejecución, seguimiento y evaluación de los procesos de SERPAT Servicios de Patología S.A.S., con el propósito de verificar el cumplimiento de los requisitos legales, normativos e internos aplicables, evaluar el desempeño organizacional y fortalecer la toma de decisiones.',
      'Este documento constituye una guía para el desarrollo de las auditorías internas, la identificación de hallazgos, la definición de acciones correctivas y oportunidades de mejora, así como para el establecimiento y seguimiento de indicadores de gestión. Su implementación permite fortalecer los mecanismos de control, medir el cumplimiento de los objetivos organizacionales, identificar desviaciones, optimizar los procesos y promover la mejora continua, contribuyendo al cumplimiento de las metas y al fortalecimiento de la gestión institucional de SERPAT.',
    ],
    explicacionSencilla:
      'Es la carta de navegación oficial de SERPAT que explica las reglas claras para revisar cómo trabajan nuestras áreas, detectar fallas a tiempo y tomar decisiones basadas en datos.',
    ejemploSerpat:
      'Cuando se revisa si todas las biopsias y citologías ingresadas al laboratorio cumplen el protocolo de trazabilidad de muestras, se aplican exactamente los lineamientos de este manual.',
  },
  Introducción: {
    id: 'Introducción',
    paginaPdf: 'Pág. 4 · SSP-MN-01',
    contenidoOriginal: [
      'El presente Manual de Auditoría y Cuadros de Mando tiene como finalidad establecer los lineamientos y procedimientos necesarios para verificar, evaluar y controlar el cumplimiento de los objetivos organizacionales, mediante el seguimiento de los procesos, la medición de resultados y la identificación de oportunidades de mejora continua.',
      'Este manual se fundamenta en la relación entre las necesidades de la organización, las capacidades con las que cuenta para desarrollar sus actividades y las expectativas de los clientes. Para ello, se consideran aspectos como la tecnología de producción, el impulso de las ventas, la ampliación del mercado, la calidad del producto, los plazos de entrega y los precios, con el propósito de responder a las exigencias del mercado y garantizar la satisfacción del cliente.',
    ],
    explicacionSencilla:
      'Conecta lo que SERPAT necesita internamente con lo que esperan los médicos y pacientes: diagnósticos de patología oportunos, precisos, con tecnología adecuada y precios justos.',
    ejemploSerpat:
      'Evaluar los tiempos de entrega de reportes diagnósticos frente a la capacidad del equipo técnico y las expectativas de clínicas y pacientes.',
  },
  Objetivo: {
    id: 'Objetivo',
    paginaPdf: 'Pág. 3-4 · SSP-MN-01',
    contenidoOriginal: [
      'Verificar el cumplimiento de los requisitos legales, normativos e internos aplicables en SERPAT Servicios de Patología S.A.S., evaluar el desempeño organizacional mediante auditorías internas y cuadros de mando, y fortalecer la toma de decisiones orientada a la mejora continua y la satisfacción del cliente.',
    ],
    explicacionSencilla:
      'Asegurar que cada proceso haga bien su trabajo, cumpla la ley y las normas técnicas, y mejore continuamente con evidencias medibles.',
    ejemploSerpat:
      'Confirmar antes de cada cierre semestral que los procesos de Patología, Calidad y Talento Humano cumplen las metas establecidas y cierran sus hallazgos.',
  },
  Alcance: {
    id: 'Alcance',
    paginaPdf: 'Pág. 4-5 · SSP-MN-01',
    contenidoOriginal: [
      'El presente manual aplica a los procesos, actividades y áreas de la organización que requieren seguimiento, evaluación y control para garantizar el cumplimiento de los objetivos institucionales y las expectativas de los clientes.',
      'Su alcance comprende la planificación y ejecución de auditorías internas, la revisión de procedimientos, la verificación del cumplimiento de los criterios de calidad, el análisis de resultados y la elaboración de informes que permitan identificar fortalezas, hallazgos y oportunidades de mejora.',
      'De igual manera, contempla el diseño, la implementación y el seguimiento de cuadros de mando mediante indicadores de gestión relacionados con la calidad de los productos o servicios, los tiempos de entrega, los costos, el desempeño de los procesos, el crecimiento de las ventas y la satisfacción del cliente.',
    ],
    explicacionSencilla:
      'Cubre todas las áreas y procesos clave de SERPAT, tanto en la realización de auditorías internas como en la medición de resultados mediante el Cuadro de Mando.',
    ejemploSerpat:
      'Abarca desde el proceso técnico de trazabilidad de muestras de patología hasta la gestión de Talento Humano, Seguridad y Salud en el Trabajo (SG-SST), Servicio al Cliente y Nómina.',
  },
  Responsables: {
    id: 'Responsables',
    paginaPdf: 'Pág. 6 · SSP-MN-01',
    contenidoOriginal: [
      'Los responsables del Manual de Auditoría y Cuadros de Mando son el gerente general, encargado de aprobar el manual y tomar decisiones; el auditor interno o responsable de calidad, quien verifica el cumplimiento de los procedimientos; los líderes de área, responsables de supervisar los procesos y proponer mejoras; el analista de gestión, encargado de actualizar y evaluar los indicadores; y los colaboradores, quienes deben cumplir los procedimientos y participar en las actividades de mejoramiento continuo, contribuyendo a la calidad y satisfacción del cliente.',
    ],
    explicacionSencilla:
      'Cada persona en SERPAT tiene un rol claro: la Gerencia aprueba y decide; Calidad/Auditoría verifica; los Líderes supervisan y mejoran; el Analista mide indicadores; y todos los colaboradores cumplen y aportan mejoras.',
    ejemploSerpat:
      'El Analista de gestión consolida mensualmente los datos del Cuadro de Mando, el Auditor Interno los valida y el Gerente General los analiza en la revisión por la dirección.',
  },
  'Normatividad aplicable': {
    id: 'Normatividad aplicable',
    paginaPdf: 'Pág. 7-8 · SSP-MN-01',
    contenidoOriginal: [
      'El marco normativo aplicable de SERPAT consolida 20 referentes entre normas internacionales (NOGAI - IIA 2024, COSO ICIF 2013, COSO ERM 2017, COBIT 2019), normas técnicas (ISO 19011:2018, ISO 31000:2018, ISO 9001:2015, NIA 315/330, ISO/IEC 27001:2022, ISO 37001/37301), leyes colombianas (Ley 87/1993, Ley 1314/2009, Ley 43/1990, Ley 1581/2012 Habeas Data, Ley 2195/2022 y 1474/2011, Ley 1712/2014), decretos (Decreto 1083/2015, DUR 2420/2015) y circulares externas (Circular 007/2018 SFC y Circular Básica Jurídica Supersociedades Cap. X y XIII), además del Decreto 1072 de 2015 y Resolución 0312 de 2019 en SG-SST.',
    ],
    explicacionSencilla:
      'Reúne todas las leyes colombianas y estándares internacionales que respaldan nuestras auditorías, la protección de datos clínicos y el control del riesgo.',
    ejemploSerpat:
      'Al auditar la custodia de datos clínicos e historias de patología se aplica la Ley 1581 de 2012 (Habeas Data) y los controles de ISO/IEC 27001:2022.',
  },
  'Términos y definiciones': {
    id: 'Términos y definiciones',
    paginaPdf: 'Pág. 9-10 · SSP-MN-01',
    contenidoOriginal: [
      'Define los 13 términos oficiales utilizados en SERPAT: Auditoría, Auditoría interna, Plan Anual de Auditoría (PAA), Alcance de la auditoría, Evidencia de auditoría, Procedimientos de auditoría, Principios de auditoría, Cuadro de Mando Integral (CMI) / Balanced Scorecard, Cuadro de mando / Dashboard, Indicador / Métrica, KPI (Key Performance Indicator), Perspectivas del CMI (financiera, cliente, procesos internos y aprendizaje y crecimiento) y Meta / Umbral / Semáforo.',
    ],
    explicacionSencilla:
      'Es el diccionario común de SERPAT para que auditores, líderes y colaboradores entiendan exactamente lo mismo cuando hablan de evidencias, criterios, KPIs o semáforos.',
    ejemploSerpat:
      'Una "Evidencia de auditoría" en SERPAT nunca es una suposición: debe ser un registro verificable como el registro de cadena de custodia de muestras o un acta firmada.',
  },
  'Principios de auditoría': {
    id: 'Principios de auditoría',
    paginaPdf: 'Pág. 14-15 · SSP-MN-01',
    contenidoOriginal: [
      '1. Integridad: desempeñar el trabajo con ética, honestidad, responsabilidad y competencia.',
      '2. Presentación imparcial: reflejar con veracidad y exactitud las actividades, obstáculos y opiniones divergentes.',
      '3. Debido cuidado profesional: aplicar diligencia y juicio razonado en todo momento.',
      '4. Confidencialidad: manejo seguro y discreto de información sensible evitando fugas.',
      '5. Independencia: base para la imparcialidad; ningún auditor evalúa su propio trabajo.',
      '6. Enfoque basado en la evidencia: método racional y verificable basado en muestras disponibles.',
      '7. Enfoque basado en riesgos: orientar los recursos hacia los asuntos más críticos para los objetivos.',
    ],
    explicacionSencilla:
      'Son los 7 valores irrenunciables que garantizan que una auditoría en SERPAT sea justa, confidencial, objetiva y centrada en lo más importante.',
    ejemploSerpat:
      'Por el principio de Independencia, el Coordinador de Talento Humano no puede auditar su propio procedimiento de selección; debe hacerlo un auditor independiente.',
  },
  'Tipos de auditoría': {
    id: 'Tipos de auditoría',
    paginaPdf: 'Pág. 15-16 · SSP-MN-01',
    contenidoOriginal: [
      'Auditoría interna (Primera parte): La ejecuta personal de la propia empresa o profesionales contratados para evaluar los procesos, el control interno y la gestión de riesgos.',
      'Auditoría externa (Segunda y tercera parte): Segunda parte solicitada por clientes, proveedores o partes interesadas para evaluar a un socio comercial o proveedor. Tercera parte realizada por un organismo independiente y certificado (como entidades ISO) para otorgar validez legal o certificaciones.',
      'Auditoría de certificación: Evaluación externa realizada por un organismo acreditado e independiente para verificar que una organización cumple los requisitos de una norma (como ISO) y otorgarle un certificado oficial.',
      'Auditoría combinada: Evaluación que se realiza al mismo tiempo sobre dos o más sistemas de gestión distintos (por ejemplo, calidad y medio ambiente) dentro de una misma organización.',
    ],
    explicacionSencilla:
      'Distingue quién hace la revisión y con qué propósito: si somos nosotros mismos (interna), un cliente/socio (segunda parte), un ente certificador (tercera parte) o varios sistemas a la vez (combinada).',
    ejemploSerpat:
      'Cuando auditamos simultáneamente Calidad (ISO 9001) y Seguridad y Salud en el Trabajo (SG-SST) en el laboratorio, realizamos una auditoría interna combinada.',
  },
  'Gestión del programa de auditoría': {
    id: 'Gestión del programa de auditoría',
    paginaPdf: 'Pág. 16-20 · SSP-MN-01',
    contenidoOriginal: [
      'La aplicación del ciclo PHVA (Planificar, Hacer, Verificar, Actuar) bajo la norma ISO 19011:2018 estructura la auditoría interna en dos niveles que se retroalimentan entre sí: el Programa de Auditoría (nivel estratégico o anual) y el Proceso de Auditoría (nivel operativo por cada ejercicio).',
      'A nivel de Programa: Planificar (establecer objetivos, identificar riesgos/oportunidades, definir alcance y cronograma, asignar recursos) -> Hacer (difusión y coordinación, gestión de competencias, control de registros) -> Verificar (seguimiento al cumplimiento, evaluación del equipo auditor, análisis de tendencias) -> Actuar (revisión por la dirección, ajuste del programa).',
    ],
    explicacionSencilla:
      'Es la visión anual y estratégica de todas las auditorías de SERPAT durante el año, priorizando los procesos con mayor riesgo.',
    ejemploSerpat:
      'Definir al inicio del año cuántas auditorías se harán al laboratorio de patología (alto riesgo) frente a procesos administrativos.',
  },
  Flujograma: {
    id: 'Flujograma',
    paginaPdf: 'Pág. 11 · SSP-MN-01',
    contenidoOriginal: [
      'Secuencia oficial de actividades del procedimiento de auditoría interna en SERPAT: INICIO -> 1. Elaborar Programa de Auditoría -> 2. Establecer contacto inicial con el auditado -> 3. Revisar documentación para preparación -> 4. Elaborar Plan de Auditoría -> 5. Preparar documentos de trabajo -> 6. Realizar reunión de apertura -> 7. Realizar la auditoría -> 8. Realizar reunión de cierre -> 9. Elaborar informe de auditoría -> 10. Implementar acciones correctivas, preventivas o de mejora -> 11. Realizar seguimiento, revisión y mejora del programa -> 12. Realizar evaluación, mantenimiento y mejora de competencia de auditores -> FIN.',
    ],
    explicacionSencilla:
      'Muestra el paso a paso ordenado desde que nace la auditoría hasta que se verifican las mejoras y se evalúa al auditor.',
    ejemploSerpat:
      'Antes de ir al área de patología a revisar registros (Paso 7), siempre debe existir un Plan de Auditoría aprobado (Paso 4), lista de verificación (Paso 5) y acta de apertura (Paso 6).',
  },
  'Etapas del proceso de auditoría': {
    id: 'Etapas del proceso de auditoría',
    paginaPdf: 'Pág. 12-13 y 16-20 · SSP-MN-01',
    contenidoOriginal: [
      'Cada ejercicio operativo de auditoría sigue el ciclo PHVA: Planificar (inicio y viabilidad, revisión documental previa, plan de auditoría y papeles de trabajo) -> Hacer (reunión de apertura, recolección y verificación de evidencias, generación de hallazgos, reunión de cierre) -> Verificar (elaboración y distribución del informe, revisión de planes de acción) -> Actuar (verificación de eficacia, cierre y estandarización).',
    ],
    explicacionSencilla:
      'Es la guía detallada de lo que ocurre en una auditoría específica, indicando quién es el responsable y qué documento se genera en cada etapa.',
    ejemploSerpat:
      'Durante la etapa Hacer, el equipo auditor realiza entrevistas, observa el proceso en campo y registra la evidencia en la lista de verificación FO-CA-02.',
  },
  Planificación: {
    id: 'Planificación',
    paginaPdf: 'Pág. 12, 17-18 y 24 · SSP-MN-01',
    contenidoOriginal: [
      'Comprende la elaboración del Programa de Auditorías, el contacto inicial con el auditado, la revisión documental previa y la elaboración del Plan de Auditoría Interna (Anexo 1 · Código FO-CA-01), definiendo objetivo, alcance, criterios, fechas, horarios, lugares, actividades y designación de equipo auditor independiente.',
    ],
    explicacionSencilla:
      'Preparar la auditoría con anticipación para evitar improvisaciones y asegurar que el auditado conozca qué se revisará y cuándo.',
    ejemploSerpat:
      'Diligenciar el formato FO-CA-01 asignando horario de revisión de muestras, equipo auditor independiente y enviándolo con anticipación al líder de laboratorio.',
  },
  Ejecución: {
    id: 'Ejecución',
    paginaPdf: 'Pág. 13, 18-19 y 24 · SSP-MN-01',
    contenidoOriginal: [
      'Inicia con la reunión de apertura y el registro de asistencia; continúa con la recolección de evidencia objetiva mediante entrevistas, observación directa y revisión de documentos y registros con base en la Lista de Chequeo de Auditoría (Anexo 2 · Código FO-CA-02), comparando la evidencia contra los criterios y realizando la reunión de cierre.',
    ],
    explicacionSencilla:
      'Es el trabajo de campo: conversar con el personal, revisar registros reales, marcar qué cumple o no cumple en la lista de verificación y comunicar los resultados al cierre.',
    ejemploSerpat:
      'Aplicar la lista FO-CA-02 verificando si el listado maestro documental está completo y si las muestras auditadas tienen trazabilidad al 100 %.',
  },
  Hallazgos: {
    id: 'Hallazgos',
    paginaPdf: 'Pág. 19 y 23 · SSP-MN-01',
    contenidoOriginal: [
      'Contrastan la evidencia objetiva contra los criterios de auditoría. El manual establece 6 tipos oficiales de hallazgos:',
      '1. Conformidad: Cumplimiento satisfactorio de requisitos, normas y procedimientos.',
      '2. No conformidad mayor: Incumplimiento significativo que afecta la eficacia o resultados de un proceso.',
      '3. No conformidad menor: Incumplimiento puntual o aislado que no compromete de manera significativa el funcionamiento general.',
      '4. Observación: Situación que podría generar un incumplimiento o riesgo si no se toman medidas preventivas.',
      '5. Oportunidad de mejora: Aspecto identificado que permite optimizar procesos y fortalecer controles.',
      '6. Buena práctica: Actividad, estrategia o procedimiento que genera resultados positivos y contribuye a los objetivos.',
    ],
    explicacionSencilla:
      'No todos los hallazgos son fallas: también registramos lo que funciona muy bien (Conformidades y Buenas prácticas) y lo que puede prevenir problemas futuros.',
    ejemploSerpat:
      'Un listado maestro documental incompleto es una No conformidad menor, mientras que la ausencia total de medición de indicadores en un proceso crítico constituye una No conformidad mayor.',
  },
  Informes: {
    id: 'Informes',
    paginaPdf: 'Pág. 13, 19 y 24 · SSP-MN-01',
    contenidoOriginal: [
      'El Líder Auditor elabora el Informe de Auditoría Interna (Anexo 3 · Código FO-CA-03), consolidando objetivo, alcance, criterios, equipo auditor, fechas, hallazgos con su evidencia, fortalezas, oportunidades de mejora y conclusiones, y lo entrega al auditado y al Coordinador del Sistema de Gestión en el plazo definido.',
    ],
    explicacionSencilla:
      'Es el documento formal que deja constancia escrita y objetiva de lo observado en la auditoría y sirve de base para aprobar los planes de mejora.',
    ejemploSerpat:
      'Al finalizar la auditoría, el Líder Auditor entrega el formato FO-CA-03 en máximo 15 días hábiles desde la reunión de apertura (indicador IG-09).',
  },
  Seguimiento: {
    id: 'Seguimiento',
    paginaPdf: 'Pág. 13, 20 y 23-24 · SSP-MN-01',
    contenidoOriginal: [
      'El Líder de Proceso analiza la causa raíz de cada no conformidad (por ejemplo, 5 porqués o diagrama de Ishikawa), formula el plan de acción con actividades, responsables y fechas, ejecuta las acciones y hace seguimiento hasta su cierre.',
      'Posteriormente, se comprueba en campo la verificación de eficacia para asegurar que el problema no volvió a ocurrir y se realiza seguimiento periódico en el Cuadro de Mando.',
    ],
    explicacionSencilla:
      'De nada sirve encontrar hallazgos si no se corrigen de raíz. En esta etapa se ejecutan las soluciones y se comprueba con hechos que el problema quedó resuelto.',
    ejemploSerpat:
      'Si un indicador aparece en rojo en el Cuadro de Mando, se registra la causa, se formula un plan de acción con fecha compromiso y luego se verifica su eficacia (IG-12).',
  },
  'Indicadores de gestión': {
    id: 'Indicadores de gestión',
    paginaPdf: 'Pág. 20-23 · SSP-MN-01',
    contenidoOriginal: [
      'Se definieron quince (15) indicadores en el Manual de Auditoría distribuidos en tres dimensiones del desempeño: Eficacia (IG-01 a IG-05: hacer lo que se planeó), Eficiencia (IG-06 a IG-10: mejor uso de los recursos) y Efectividad (IG-11 a IG-15: lograr el impacto buscado).',
      'Adicionalmente, el Cuadro de Mando de Talento Humano (SSP-CMU-01) evalúa 24 indicadores en 8 procedimientos × 3 dimensiones. Cada indicador cuenta con semáforo: Verde (alcanza o supera la meta), Amarillo (desvío dentro del margen de alerta del 10 %), Rojo (desvío superior al 10 %) y Gris (sin datos).',
    ],
    explicacionSencilla:
      'Son las métricas reales que convierten el trabajo diario en números claros para saber si vamos en Verde, Amarillo o Rojo.',
    ejemploSerpat:
      'Medir IG-05 (Conformidad en la trazabilidad de muestras, meta 100 %) o TH-04 (Nuevos ingresos con inducción en el plazo definido, meta ≥ 95 %).',
  },
  Conclusión: {
    id: 'Conclusión',
    paginaPdf: 'Pág. 25-26 · SSP-MN-01',
    contenidoOriginal: [
      'El Manual de Auditoría y Cuadro de Mando de SERPAT Servicios de Patología S.A.S. establece una forma ordenada de verificar, evaluar y controlar el desempeño de sus procesos. Esa estructura, junto con el ciclo PHVA, el flujograma, la matriz detallada y los quince indicadores de gestión, reduce la improvisación y fortalece la trazabilidad de las muestras, la confiabilidad de los resultados y la confianza de los clientes en un servicio de patología que debe ser seguro.',
      'Su valor depende de que se aplique de forma constante: que se mida con la frecuencia definida, que los resultados se analicen en la revisión por la dirección y que las metas y los indicadores se revisen y ajusten en cada ciclo.',
    ],
    explicacionSencilla:
      'El éxito del manual está en usarlo con disciplina en cada periodo para que la calidad y la seguridad del diagnóstico en SERPAT mejoren siempre.',
    ejemploSerpat:
      'Realizar revisiones trimestrales y semestrales del Cuadro de Mando junto a la Gerencia para ajustar metas y prevenir desviaciones.',
  },
};

export const NORMATIVIDAD_APLICABLE = [
  { tipo: 'Marco Internacional', anio: '2024', vigencia: 'Vigente', descripcion: 'Normas Globales de Auditoría Interna (NOGAI - IIA): Principios, dominios y estándares obligatorios para gobernanza, ética y aseguramiento de calidad.' },
  { tipo: 'Marco Internacional', anio: '2013', vigencia: 'Vigente', descripcion: 'COSO ICIF (Control Interno - Marco Integrado): 5 componentes y 17 principios para diseñar, implementar y evaluar el sistema de control interno.' },
  { tipo: 'Ley', anio: '1993', vigencia: 'Vigente', descripcion: 'Ley 87 de 1993: Normas para el ejercicio del control interno, definiendo roles y responsabilidades de las oficinas de auditoría interna.' },
  { tipo: 'Decreto', anio: '2015', vigencia: 'Vigente', descripcion: 'Decreto 1083 de 2015 (Decretos 648/2017 y 1499/2017): Reglamenta el MIPG, el MECI y el esquema de las Tres Líneas de Defensa.' },
  { tipo: 'Norma Técnica', anio: '2018', vigencia: 'Vigente', descripcion: 'ISO 19011:2018: Directrices para la auditoría de los sistemas de gestión, planificación del programa, muestreo, ejecución y competencias.' },
  { tipo: 'Norma Técnica', anio: '2018', vigencia: 'Vigente', descripcion: 'ISO 31000:2018: Gestión del Riesgo - Directrices para formular el Plan Anual de Auditoría Basado en Riesgos (PABR).' },
  { tipo: 'Marco Internacional', anio: '2017', vigencia: 'Vigente', descripcion: 'COSO ERM (Gestión del Riesgo Empresarial): Integración de gestión de riesgos con estrategia y desempeño organizacional.' },
  { tipo: 'Norma Técnica', anio: '2015', vigencia: 'Vigente', descripcion: 'ISO 9001:2015: Sistemas de Gestión de la Calidad - Requisitos para auditar enfoque basado en procesos, trazabilidad documental y mejora continua.' },
  { tipo: 'Ley', anio: '2009', vigencia: 'Vigente', descripcion: 'Ley 1314 de 2009: Principios y normas de contabilidad, información financiera y aseguramiento de información en Colombia (NIIF y NAI).' },
  { tipo: 'Decreto', anio: '2015', vigencia: 'Vigente', descripcion: 'Decreto Único Reglamentario 2420 de 2015: Compila NIIF y Normas Internacionales de Auditoría (NIA) aplicables.' },
  { tipo: 'Ley', anio: '1990', vigencia: 'Vigente', descripcion: 'Ley 43 de 1990: Código de Ética Profesional, exigiendo independencia, objetividad, confidencialidad y rigor en papeles de trabajo.' },
  { tipo: 'Norma Técnica', anio: '2019', vigencia: 'Vigente', descripcion: 'NIA 315 (Revisada) y NIA 330: Identificación y valoración de riesgos de incorrección material y diseño de pruebas sustantivas/de control.' },
  { tipo: 'Ley', anio: '2012', vigencia: 'Vigente', descripcion: 'Ley 1581 de 2012 y Decreto 1377 de 2013: Régimen General de Protección de Datos Personales (Habeas Data).' },
  { tipo: 'Norma Técnica', anio: '2022', vigencia: 'Vigente', descripcion: 'ISO/IEC 27001:2022: Seguridad de la información, ciberseguridad y protección de la privacidad (SGSI).' },
  { tipo: 'Circular Externa', anio: '2018', vigencia: 'Vigente', descripcion: 'Circular Externa 007 de 2018 / Circular Básica Jurídica (SFC): Requerimientos mínimos de seguridad, calidad y ciberseguridad.' },
  { tipo: 'Marco Internacional', anio: '2019', vigencia: 'Vigente', descripcion: 'COBIT 2019: Gobierno y gestión de información y tecnología empresarial para evaluar Controles Generales de TI.' },
  { tipo: 'Ley', anio: '2022', vigencia: 'Vigente', descripcion: 'Ley 2195 de 2022 y Ley 1474 de 2011: Estatuto Anticorrupción, transparencia y Programas de Transparencia y Ética Empresarial (PTEE).' },
  { tipo: 'Circular Externa', anio: '2023', vigencia: 'Vigente', descripcion: 'Circular Básica Jurídica Cap. X y Cap. XIII (Supersociedades): Regula SAGRILAFT y PTEE exigiendo evaluación anual de Auditoría Interna.' },
  { tipo: 'Norma Técnica', anio: '2021', vigencia: 'En Actualización', descripcion: 'ISO 37001:2016 e ISO 37301:2021: Sistemas de Gestión Antisoborno y Compliance.' },
  { tipo: 'Ley', anio: '2014', vigencia: 'Vigente', descripcion: 'Ley 1712 de 2014: Ley de Transparencia y del Derecho de Acceso a la Información Pública Nacional.' },
  { tipo: 'Decreto / Res.', anio: '2015 / 2019', vigencia: 'Vigente', descripcion: 'Decreto 1072 de 2015 y Resolución 0312 de 2019: Gestión y estándares mínimos del SG-SST exigidos en Colombia (referidos en SSP-CMU-01).' },
];

export const TERMINOS_DEFINICIONES = [
  { termino: 'Auditoría', definicion: 'Proceso sistemático, independiente y documentado para obtener evidencia y evaluarla de manera objetiva frente a criterios o requisitos establecidos.' },
  { termino: 'Auditoría interna', definicion: 'Actividad independiente y objetiva de aseguramiento y consulta orientada a agregar valor, mejorar operaciones y evaluar el control interno o sistemas de gestión.' },
  { termino: 'Plan Anual de Auditoría (PAA)', definicion: 'Programa que define las auditorías, evaluaciones y seguimientos previstos en un periodo según riesgos, normas y prioridades institucionales.' },
  { termino: 'Alcance de la auditoría', definicion: 'Límites, procesos, periodos y sedes cubiertos por una auditoría específica.' },
  { termino: 'Evidencia de auditoría', definicion: 'Registros, declaraciones de hechos o información verificable que respaldan los hallazgos y conclusiones del auditor.' },
  { termino: 'Procedimientos de auditoría', definicion: 'Acciones técnicas aplicadas para obtener evidencia, como inspección, observación, confirmación, análisis o pruebas de control y sustantivas.' },
  { termino: 'Principios de auditoría', definicion: 'Criterios base de conducta y rigor, como integridad, independencia, enfoque basado en evidencia y enfoque en el riesgo.' },
  { termino: 'Cuadro de Mando Integral (CMI) / Balanced Scorecard', definicion: 'Herramienta o sistema de gestión estratégica que traduce la visión y estrategia en objetivos medibles e indicadores interconectados para apoyar la toma de decisiones.' },
  { termino: 'Cuadro de mando / Dashboard', definicion: 'Tablero visual que consolida métricas e indicadores para monitorear y analizar el desempeño de un área, proceso o proyecto.' },
  { termino: 'Indicador / Métrica', definicion: 'Valor medible que muestra el estado o comportamiento de un proceso o variable en un periodo determinado.' },
  { termino: 'KPI (Key Performance Indicator)', definicion: 'Indicador clave de desempeño que mide el avance o eficacia frente a una meta u objetivo específico.' },
  { termino: 'Perspectivas del CMI', definicion: 'Dimensiones desde las cuales se agrupan los objetivos e indicadores —habitualmente financiera, cliente, procesos internos y aprendizaje y crecimiento— vinculadas por relaciones de causa y efecto.' },
  { termino: 'Meta / Umbral / Semáforo', definicion: 'Valor objetivo esperado, criterio de referencia o señal visual para identificar desvíos y activar acciones correctivas.' },
];

export const MATRIZ_DETALLADA = [
  { paso: 0, procedimiento: 'INICIO', descripcion: 'Inicio del procedimiento de auditoría interna.', responsable: 'Coordinador del Sistema de Gestión', documento: '—' },
  { paso: 1, procedimiento: 'Elaborar el Programa de Auditoría', descripcion: 'Definir objetivos, alcance, frecuencia, criterios y métodos. Priorizar procesos según riesgos, auditorías previas, quejas y requisitos legales. Estimar recursos y presentar a la Alta Dirección para aprobación.', responsable: 'Coordinador del Sistema de Gestión', documento: 'Programa de Auditorías' },
  { paso: 2, procedimiento: 'Establecer el contacto inicial con el auditado', descripcion: 'Comunicar objetivo, alcance y fecha propuesta. Confirmar disponibilidad de personal, acceso a información/instalaciones y acordar confidencialidad y logística.', responsable: 'Coordinador del Sistema de Gestión', documento: 'Comunicación inicial' },
  { paso: 3, procedimiento: 'Revisar la documentación para la preparación', descripcion: 'Revisar caracterización del proceso, procedimientos, indicadores, riesgos y registros del área. Consultar informes previos y acciones abiertas.', responsable: 'Coordinador del Sistema de Gestión', documento: 'Documentos del proceso' },
  { paso: 4, procedimiento: 'Elaborar el Plan de Auditoría', descripcion: 'Definir objetivo, alcance, criterios, fechas, horarios, lugares y actividades. Designar Líder Auditor y equipo verificando competencia e independencia (ningún auditor evalúa su propio trabajo).', responsable: 'Coordinador del Sistema de Gestión', documento: 'Plan de Auditoría (FO-CA-01)' },
  { paso: 5, procedimiento: 'Preparar los documentos de trabajo', descripcion: 'Elaborar listas de verificación con base en los criterios de auditoría, definir muestreo y distribuir temas entre el equipo auditor.', responsable: 'Equipo Auditor', documento: 'Lista de verificación (FO-CA-02)' },
  { paso: 6, procedimiento: 'Realizar la reunión de apertura', descripcion: 'Presentar equipo auditor y participantes, confirmar objetivo, alcance, agenda, clasificación de hallazgos y reglas de confidencialidad. Registrar asistencia.', responsable: 'Coordinador del Sistema de Gestión', documento: 'Acta de apertura' },
  { paso: 7, procedimiento: 'Realizar la auditoría en campo', descripcion: 'Recolectar evidencia objetiva mediante entrevistas, observación directa y revisión de documentos/registros. Clasificar hallazgos y consolidarlos.', responsable: 'Equipo Auditor', documento: 'Lista de verificación diligenciada' },
  { paso: 8, procedimiento: 'Realizar la reunión de cierre', descripcion: 'Presentar hallazgos y conclusiones al auditado, aclarar dudas, registrar opiniones divergentes y acordar plazos para planes de acción e informe.', responsable: 'Líder Auditor', documento: 'Acta de cierre' },
  { paso: 9, procedimiento: 'Elaborar informe de auditoría', descripcion: 'Consolidar objetivo, alcance, criterios, equipo, hallazgos con evidencia, fortalezas, oportunidades y conclusiones. Entregar en el plazo definido.', responsable: 'Líder Auditor', documento: 'Informe de Auditoría (FO-CA-03)' },
  { paso: 10, procedimiento: 'Implementar acciones correctivas, preventivas o de mejora', descripcion: 'Analizar causa raíz (5 porqués o diagrama de Ishikawa), formular plan de acción, ejecutarlo, hacer seguimiento y verificar eficacia.', responsable: 'Líder de Proceso', documento: 'Plan de mejoramiento' },
  { paso: 11, procedimiento: 'Evaluación, mantenimiento y mejora de competencia de auditores', descripcion: 'Medir cumplimiento del programa, evaluar desempeño de auditores y retroalimentación de auditados, y reportar a revisión por la dirección.', responsable: 'Coordinador del Sistema de Gestión', documento: 'Evaluación de desempeño de auditores' },
  { paso: 12, procedimiento: 'FIN', descripcion: 'Cierre del procedimiento y entrada al siguiente ciclo PHVA.', responsable: 'Coordinador del Sistema de Gestión', documento: '—' },
];

export const INDICADORES_AUDITORIA_INICIALES: IndicadorItem[] = [
  {
    id: 'IG-01', codigo: 'IG-01', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Programa de Auditorías', dimension: 'Eficacia',
    nombre: 'Cumplimiento del Programa de Auditorías',
    objetivo: 'Medir la ejecución real de auditorías internas frente a las programadas en el periodo.',
    formula: '(Auditorías ejecutadas / Auditorías programadas) × 100',
    numeradorLabel: 'Auditorías ejecutadas', denominadorLabel: 'Auditorías programadas',
    esPorcentaje: true, meta: 95, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Coordinador del Sistema de Gestión', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-02', codigo: 'IG-02', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Gestión del Riesgo en Auditoría', dimension: 'Eficacia',
    nombre: 'Cobertura de procesos de alto riesgo',
    objetivo: 'Garantizar la auditoría de todos los procesos priorizados como de alto riesgo.',
    formula: '(Procesos de alto riesgo auditados / Procesos de alto riesgo priorizados) × 100',
    numeradorLabel: 'Procesos alto riesgo auditados', denominadorLabel: 'Procesos alto riesgo priorizados',
    esPorcentaje: true, meta: 100, sentido: 'mayor', unidad: '%', frecuencia: 'Anual',
    responsable: 'Coordinador del Sistema de Gestión', fasePhva: 'Planificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-03', codigo: 'IG-03', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Seguimiento y Planes de Acción', dimension: 'Eficacia',
    nombre: 'Cierre oportuno de planes de acción',
    objetivo: 'Evaluar el cumplimiento en fecha de los planes de acción derivados de hallazgos.',
    formula: '(Planes de acción cerrados dentro del plazo acordado / Planes de acción acordados) × 100',
    numeradorLabel: 'Planes cerrados en plazo', denominadorLabel: 'Planes de acción acordados',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Mensual',
    responsable: 'Líder de proceso auditado', fasePhva: 'Actuar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-04', codigo: 'IG-04', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Informes de Auditoría', dimension: 'Eficacia',
    nombre: 'Entrega oportuna de informes de auditoría',
    objetivo: 'Controlar la puntualidad en la entrega de informes FO-CA-03.',
    formula: '(Informes entregados en la fecha acordada en el acta de cierre / Auditorías realizadas) × 100',
    numeradorLabel: 'Informes entregados a tiempo', denominadorLabel: 'Auditorías realizadas',
    esPorcentaje: true, meta: 95, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Líder Auditor', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-05', codigo: 'IG-05', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Trazabilidad de Patología', dimension: 'Eficacia',
    nombre: 'Conformidad en la trazabilidad de muestras',
    objetivo: 'Asegurar el 100 % de trazabilidad completa en las muestras de patología auditadas.',
    formula: '(Muestras auditadas con trazabilidad completa / Muestras auditadas) × 100',
    numeradorLabel: 'Muestras con trazabilidad completa', denominadorLabel: 'Muestras auditadas',
    esPorcentaje: true, meta: 100, sentido: 'mayor', unidad: '%', frecuencia: 'Mensual',
    responsable: 'Auditor interno / Responsable de calidad', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-06', codigo: 'IG-06', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Gestión del Tiempo de Auditoría', dimension: 'Eficiencia',
    nombre: 'Desviación del tiempo planificado por auditoría',
    objetivo: 'Controlar el uso eficiente de las horas planificadas por cada ejercicio de auditoría.',
    formula: '((Horas reales - Horas planificadas) / Horas planificadas) × 100',
    numeradorLabel: 'Horas reales - Horas planificadas', denominadorLabel: 'Horas planificadas',
    esPorcentaje: true, meta: 10, sentido: 'menor', unidad: '%', frecuencia: 'Por auditoría',
    responsable: 'Líder Auditor', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-07', codigo: 'IG-07', tablero: 'auditoria', perspectiva: 'Financiera',
    procedimiento: 'Gestión Presupuestal del Programa', dimension: 'Eficiencia',
    nombre: 'Ejecución del presupuesto del programa',
    objetivo: 'Mantener la ejecución presupuestal del programa de auditorías dentro del rango 90 % – 100 %.',
    formula: '(Presupuesto ejecutado / Presupuesto asignado) × 100',
    numeradorLabel: 'Presupuesto ejecutado', denominadorLabel: 'Presupuesto asignado',
    esPorcentaje: true, meta: 100, sentido: 'menor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Gerente general', fasePhva: 'Planificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-08', codigo: 'IG-08', tablero: 'auditoria', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Capacidad del Equipo Auditor', dimension: 'Eficiencia',
    nombre: 'Productividad del equipo auditor',
    objetivo: 'Medir el promedio de auditorías ejecutadas por auditor disponible según capacidad definida.',
    formula: 'Auditorías ejecutadas en el periodo / Número de auditores disponibles',
    numeradorLabel: 'Auditorías ejecutadas', denominadorLabel: 'Auditores disponibles',
    esPorcentaje: false, meta: 4, sentido: 'mayor', unidad: 'aud/auditor', frecuencia: 'Trimestral',
    responsable: 'Coordinador del Sistema de Gestión', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
    rangosPendientesAprobacion: true,
  },
  {
    id: 'IG-09', codigo: 'IG-09', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Ciclo de Auditoría', dimension: 'Eficiencia',
    nombre: 'Tiempo de ciclo de la auditoría',
    objetivo: 'Mantener el ciclo desde la reunión de apertura hasta la entrega del informe en ≤ 15 días hábiles.',
    formula: 'Días hábiles entre la reunión de apertura y la entrega del informe final (promedio)',
    numeradorLabel: 'Días hábiles acumulados', denominadorLabel: 'Auditorías evaluadas',
    esPorcentaje: false, meta: 15, sentido: 'menor', unidad: 'días hábiles', frecuencia: 'Trimestral',
    responsable: 'Líder Auditor', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-10', codigo: 'IG-10', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Estabilidad del Programa', dimension: 'Eficiencia',
    nombre: 'Reprogramación de auditorías',
    objetivo: 'Evitar retrasos o cambios manteniendo reprogramaciones ≤ 10 %.',
    formula: '(Auditorías reprogramadas / Auditorías programadas) × 100',
    numeradorLabel: 'Auditorías reprogramadas', denominadorLabel: 'Auditorías programadas',
    esPorcentaje: true, meta: 10, sentido: 'menor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Coordinador del Sistema de Gestión', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-11', codigo: 'IG-11', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Control de Hallazgos', dimension: 'Efectividad',
    nombre: 'Reincidencia de no conformidades',
    objetivo: 'Minimizar la repetición de hallazgos ya intervenidos a ≤ 5 %.',
    formula: '(No conformidades repetidas / Total de no conformidades del periodo) × 100',
    numeradorLabel: 'No conformidades repetidas', denominadorLabel: 'Total no conformidades',
    esPorcentaje: true, meta: 5, sentido: 'menor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Analista de gestión', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-12', codigo: 'IG-12', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Mejora Continua', dimension: 'Efectividad',
    nombre: 'Eficacia de las acciones correctivas',
    objetivo: 'Comprobar que las acciones correctivas eliminan la causa raíz en ≥ 90 % de los casos.',
    formula: '(Acciones correctivas verificadas como eficaces / Acciones correctivas verificadas) × 100',
    numeradorLabel: 'Acciones verificadas eficaces', denominadorLabel: 'Acciones verificadas',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Auditor interno / Responsable de calidad', fasePhva: 'Actuar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-13', codigo: 'IG-13', tablero: 'auditoria', perspectiva: 'Procesos internos',
    procedimiento: 'Madurez del Sistema', dimension: 'Efectividad',
    nombre: 'Reducción de no conformidades',
    objetivo: 'Reducir en al menos 10 % anual el número de no conformidades respecto al periodo anterior.',
    formula: '((No conformidades periodo anterior - No conformidades periodo actual) / No conformidades periodo anterior) × 100',
    numeradorLabel: 'NC anterior - NC actual', denominadorLabel: 'NC periodo anterior',
    esPorcentaje: true, meta: 10, sentido: 'mayor', unidad: '%', frecuencia: 'Anual',
    responsable: 'Analista de gestión', fasePhva: 'Actuar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-14', codigo: 'IG-14', tablero: 'auditoria', perspectiva: 'Clientes',
    procedimiento: 'Percepción del Proceso de Auditoría', dimension: 'Efectividad',
    nombre: 'Satisfacción del auditado con el proceso de auditoría',
    objetivo: 'Obtener una calificación promedio ≥ 4,0 sobre 5,0 en la encuesta a líderes auditados.',
    formula: 'Promedio de calificaciones de la encuesta aplicada a los líderes de proceso auditados',
    numeradorLabel: 'Suma calificaciones (1 a 5)', denominadorLabel: 'Líderes encuestados',
    esPorcentaje: false, meta: 4, sentido: 'mayor', unidad: 'puntos', frecuencia: 'Por auditoría',
    responsable: 'Coordinador del Sistema de Gestión', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'IG-15', codigo: 'IG-15', tablero: 'auditoria', perspectiva: 'Clientes',
    procedimiento: 'Servicio y Satisfacción', dimension: 'Efectividad',
    nombre: 'Satisfacción del cliente',
    objetivo: 'Alcanzar al menos 90 % de clientes que califican el servicio de patología como satisfactorio.',
    formula: '(Clientes que califican el servicio como satisfactorio / Clientes encuestados) × 100',
    numeradorLabel: 'Clientes satisfechos', denominadorLabel: 'Clientes encuestados',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Gerente general', fasePhva: 'Actuar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
];

export const INDICADORES_TALENTO_HUMANO_INICIALES: IndicadorItem[] = [
  {
    id: 'TH-01', codigo: 'TH-01', tablero: 'talento_humano', perspectiva: 'Procesos internos',
    procedimiento: 'Preselección, selección y vinculación (admisión y vinculación del personal)', dimension: 'Eficacia',
    nombre: 'Vacantes cubiertas con personal que cumple el perfil',
    objetivo: 'Asegurar idoneidad del talento vinculado frente al perfil del cargo.',
    formula: 'Vacantes cubiertas con personal idóneo ÷ Vacantes requeridas',
    numeradorLabel: 'Vacantes cubiertas idóneas', denominadorLabel: 'Vacantes requeridas',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-02', codigo: 'TH-02', tablero: 'talento_humano', perspectiva: 'Procesos internos',
    procedimiento: 'Preselección, selección y vinculación (admisión y vinculación del personal)', dimension: 'Eficiencia',
    nombre: 'Tiempo promedio de cobertura de vacantes',
    objetivo: 'Optimizar los días transcurridos entre apertura de vacante y firma de contrato.',
    formula: 'Días totales entre la apertura de la vacante y la firma del contrato ÷ Vacantes cubiertas',
    numeradorLabel: 'Días totales de cobertura', denominadorLabel: 'Vacantes cubiertas',
    esPorcentaje: false, meta: 30, sentido: 'menor', unidad: 'días', frecuencia: 'Trimestral',
    responsable: 'Analista de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-03', codigo: 'TH-03', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Preselección, selección y vinculación (admisión y vinculación del personal)', dimension: 'Efectividad',
    nombre: 'Personal vinculado que supera el período de prueba',
    objetivo: 'Medir la efectividad del proceso de selección mediante la permanencia tras el periodo de prueba.',
    formula: 'Colaboradores que superan el período de prueba ÷ Colaboradores vinculados',
    numeradorLabel: 'Superan período de prueba', denominadorLabel: 'Colaboradores vinculados',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-04', codigo: 'TH-04', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Inducción', dimension: 'Eficacia',
    nombre: 'Nuevos ingresos con inducción en el plazo definido',
    objetivo: 'Garantizar la inducción oportuna de al menos el 95 % de nuevos ingresos.',
    formula: 'Ingresos inducidos en el plazo ÷ Total de nuevos ingresos',
    numeradorLabel: 'Ingresos inducidos en plazo', denominadorLabel: 'Total nuevos ingresos',
    esPorcentaje: true, meta: 95, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-05', codigo: 'TH-05', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Inducción', dimension: 'Eficiencia',
    nombre: 'Tiempo para completar la inducción',
    objetivo: 'Completar la inducción institucional en un máximo de 5 días.',
    formula: 'Días totales de inducción ÷ Nuevos ingresos',
    numeradorLabel: 'Días totales de inducción', denominadorLabel: 'Nuevos ingresos',
    esPorcentaje: false, meta: 5, sentido: 'menor', unidad: 'días', frecuencia: 'Trimestral',
    responsable: 'Analista de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-06', codigo: 'TH-06', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Inducción', dimension: 'Efectividad',
    nombre: 'Nuevos ingresos que aprueban la evaluación de inducción',
    objetivo: 'Verificar la apropiación de conocimientos durante la inducción.',
    formula: 'Ingresos que aprueban la evaluación ÷ Ingresos evaluados',
    numeradorLabel: 'Ingresos que aprueban', denominadorLabel: 'Ingresos evaluados',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-07', codigo: 'TH-07', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Capacitación', dimension: 'Eficacia',
    nombre: 'Cumplimiento del plan de capacitación',
    objetivo: 'Ejecutar al menos el 90 % de las capacitaciones programadas.',
    formula: 'Capacitaciones ejecutadas ÷ Capacitaciones programadas',
    numeradorLabel: 'Capacitaciones ejecutadas', denominadorLabel: 'Capacitaciones programadas',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-08', codigo: 'TH-08', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Capacitación', dimension: 'Eficiencia',
    nombre: 'Aprovechamiento de los cupos de capacitación',
    objetivo: 'Lograr asistencia efectiva de al menos el 90 % de los cupos programados.',
    formula: 'Asistentes efectivos ÷ Cupos programados',
    numeradorLabel: 'Asistentes efectivos', denominadorLabel: 'Cupos programados',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Analista de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-09', codigo: 'TH-09', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Capacitación', dimension: 'Efectividad',
    nombre: 'Capacitados que aplican lo aprendido en su cargo',
    objetivo: 'Verificar transferencia efectiva al puesto de trabajo en ≥ 80 % de los evaluados.',
    formula: 'Capacitados con evaluación de transferencia satisfactoria ÷ Capacitados evaluados',
    numeradorLabel: 'Transferencia satisfactoria', denominadorLabel: 'Capacitados evaluados',
    esPorcentaje: true, meta: 80, sentido: 'mayor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Actuar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-10', codigo: 'TH-10', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Bienestar social laboral', dimension: 'Eficacia',
    nombre: 'Cumplimiento del plan de bienestar',
    objetivo: 'Ejecutar al menos el 90 % de las actividades de bienestar programadas.',
    formula: 'Actividades ejecutadas ÷ Actividades programadas',
    numeradorLabel: 'Actividades ejecutadas', denominadorLabel: 'Actividades programadas',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-11', codigo: 'TH-11', tablero: 'talento_humano', perspectiva: 'Financiera',
    procedimiento: 'Bienestar social laboral', dimension: 'Eficiencia',
    nombre: 'Ejecución del presupuesto de bienestar',
    objetivo: 'Mantener el presupuesto ejecutado de bienestar dentro del límite asignado (≤ 100 %).',
    formula: 'Presupuesto ejecutado ÷ Presupuesto asignado',
    numeradorLabel: 'Presupuesto ejecutado', denominadorLabel: 'Presupuesto asignado',
    esPorcentaje: true, meta: 100, sentido: 'menor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-12', codigo: 'TH-12', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Bienestar social laboral', dimension: 'Efectividad',
    nombre: 'Satisfacción con el clima laboral',
    objetivo: 'Alcanzar calificación promedio ≥ 4 puntos (escala 1 a 5) en clima laboral.',
    formula: 'Suma de calificaciones (escala 1 a 5) ÷ Número de encuestados',
    numeradorLabel: 'Suma calificaciones (1-5)', denominadorLabel: 'Número de encuestados',
    esPorcentaje: false, meta: 4, sentido: 'mayor', unidad: 'puntos', frecuencia: 'Anual',
    responsable: 'Gerente general', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-13', codigo: 'TH-13', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Evaluación del desempeño', dimension: 'Eficacia',
    nombre: 'Colaboradores evaluados en el periodo',
    objetivo: 'Evaluar al menos al 95 % de los colaboradores programados.',
    formula: 'Colaboradores evaluados ÷ Colaboradores a evaluar',
    numeradorLabel: 'Colaboradores evaluados', denominadorLabel: 'Colaboradores a evaluar',
    esPorcentaje: true, meta: 95, sentido: 'mayor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-14', codigo: 'TH-14', tablero: 'talento_humano', perspectiva: 'Procesos internos',
    procedimiento: 'Evaluación del desempeño', dimension: 'Eficiencia',
    nombre: 'Tiempo de entrega de resultados de la evaluación',
    objetivo: 'Entregar retroalimentación en ≤ 15 días tras el cierre de la evaluación.',
    formula: 'Días totales entre cierre y retroalimentación ÷ Colaboradores evaluados',
    numeradorLabel: 'Días a retroalimentación', denominadorLabel: 'Colaboradores evaluados',
    esPorcentaje: false, meta: 15, sentido: 'menor', unidad: 'días', frecuencia: 'Semestral',
    responsable: 'Analista de Talento Humano', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-15', codigo: 'TH-15', tablero: 'talento_humano', perspectiva: 'Aprendizaje y crecimiento',
    procedimiento: 'Evaluación del desempeño', dimension: 'Efectividad',
    nombre: 'Colaboradores con plan de mejora que elevan su desempeño',
    objetivo: 'Lograr que ≥ 70 % de quienes tienen plan de mejora eleven su calificación.',
    formula: 'Colaboradores que mejoran su calificación ÷ Colaboradores con plan de mejora',
    numeradorLabel: 'Mejoran calificación', denominadorLabel: 'Con plan de mejora',
    esPorcentaje: true, meta: 70, sentido: 'mayor', unidad: '%', frecuencia: 'Anual',
    responsable: 'Coordinador de Talento Humano', fasePhva: 'Actuar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-16', codigo: 'TH-16', tablero: 'talento_humano', perspectiva: 'Procesos internos',
    procedimiento: 'Seguridad y salud en el trabajo (SST)', dimension: 'Eficacia',
    nombre: 'Cumplimiento del plan anual de trabajo del SG-SST',
    objetivo: 'Cumplir al menos 90 % de las actividades del SG-SST (Decreto 1072/2015 y Res. 0312/2019).',
    formula: 'Actividades ejecutadas ÷ Actividades programadas',
    numeradorLabel: 'Actividades ejecutadas SST', denominadorLabel: 'Actividades programadas SST',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Responsable del SG-SST', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-17', codigo: 'TH-17', tablero: 'talento_humano', perspectiva: 'Procesos internos',
    procedimiento: 'Seguridad y salud en el trabajo (SST)', dimension: 'Eficiencia',
    nombre: 'Tiempo de investigación de accidentes de trabajo',
    objetivo: 'Investigar todo accidente laboral dentro de los ≤ 15 días reglamentarios.',
    formula: 'Días totales de investigación ÷ Accidentes investigados',
    numeradorLabel: 'Días totales investigación', denominadorLabel: 'Accidentes investigados',
    esPorcentaje: false, meta: 15, sentido: 'menor', unidad: 'días', frecuencia: 'Mensual',
    responsable: 'Responsable del SG-SST', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-18', codigo: 'TH-18', tablero: 'talento_humano', perspectiva: 'Procesos internos',
    procedimiento: 'Seguridad y salud en el trabajo (SST)', dimension: 'Efectividad',
    nombre: 'Accidentalidad laboral',
    objetivo: 'Mantener la tasa de accidentalidad laboral del periodo en ≤ 3 %.',
    formula: 'Accidentes de trabajo del periodo ÷ Total de trabajadores',
    numeradorLabel: 'Accidentes del periodo', denominadorLabel: 'Total de trabajadores',
    esPorcentaje: true, meta: 3, sentido: 'menor', unidad: '%', frecuencia: 'Trimestral',
    responsable: 'Responsable del SG-SST', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-19', codigo: 'TH-19', tablero: 'talento_humano', perspectiva: 'Clientes',
    procedimiento: 'Servicio al cliente', dimension: 'Eficacia',
    nombre: 'Solicitudes y PQRS atendidas dentro del plazo',
    objetivo: 'Atender oportunamente ≥ 95 % de las PQRS y solicitudes recibidas.',
    formula: 'Solicitudes atendidas en el plazo ÷ Solicitudes recibidas',
    numeradorLabel: 'Solicitudes en plazo', denominadorLabel: 'Solicitudes recibidas',
    esPorcentaje: true, meta: 95, sentido: 'mayor', unidad: '%', frecuencia: 'Mensual',
    responsable: 'Líder de servicio al cliente', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-20', codigo: 'TH-20', tablero: 'talento_humano', perspectiva: 'Clientes',
    procedimiento: 'Servicio al cliente', dimension: 'Eficiencia',
    nombre: 'Tiempo promedio de respuesta a solicitudes',
    objetivo: 'Responder solicitudes cerradas en promedio en ≤ 3 días.',
    formula: 'Días totales de respuesta ÷ Solicitudes cerradas',
    numeradorLabel: 'Días totales respuesta', denominadorLabel: 'Solicitudes cerradas',
    esPorcentaje: false, meta: 3, sentido: 'menor', unidad: 'días', frecuencia: 'Mensual',
    responsable: 'Líder de servicio al cliente', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-21', codigo: 'TH-21', tablero: 'talento_humano', perspectiva: 'Clientes',
    procedimiento: 'Servicio al cliente', dimension: 'Efectividad',
    nombre: 'Satisfacción del cliente',
    objetivo: 'Lograr ≥ 90 % de clientes satisfechos (calificación ≥ 4).',
    formula: 'Clientes satisfechos (calificación ≥ 4) ÷ Clientes encuestados',
    numeradorLabel: 'Clientes satisfechos (≥ 4)', denominadorLabel: 'Clientes encuestados',
    esPorcentaje: true, meta: 90, sentido: 'mayor', unidad: '%', frecuencia: 'Semestral',
    responsable: 'Gerente general', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-22', codigo: 'TH-22', tablero: 'talento_humano', perspectiva: 'Financiera',
    procedimiento: 'Nómina y gestión financiera', dimension: 'Eficacia',
    nombre: 'Nóminas liquidadas y pagadas en la fecha',
    objetivo: 'Cumplir al 100 % con la fecha de liquidación y pago de nómina.',
    formula: 'Nóminas pagadas en la fecha ÷ Nóminas programadas',
    numeradorLabel: 'Nóminas pagadas en fecha', denominadorLabel: 'Nóminas programadas',
    esPorcentaje: true, meta: 100, sentido: 'mayor', unidad: '%', frecuencia: 'Mensual',
    responsable: 'Analista de nómina', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-23', codigo: 'TH-23', tablero: 'talento_humano', perspectiva: 'Financiera',
    procedimiento: 'Nómina y gestión financiera', dimension: 'Eficiencia',
    nombre: 'Ejecución del presupuesto de nómina',
    objetivo: 'Mantener el pago total de nómina dentro del presupuesto asignado (≤ 100 %).',
    formula: 'Valor total de nómina pagada ÷ Presupuesto de nómina del periodo',
    numeradorLabel: 'Valor nómina pagada', denominadorLabel: 'Presupuesto del periodo',
    esPorcentaje: true, meta: 100, sentido: 'menor', unidad: '%', frecuencia: 'Mensual',
    responsable: 'Analista de nómina', fasePhva: 'Hacer',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
  {
    id: 'TH-24', codigo: 'TH-24', tablero: 'talento_humano', perspectiva: 'Financiera',
    procedimiento: 'Nómina y gestión financiera', dimension: 'Efectividad',
    nombre: 'Pagos de nómina con error o reclamación',
    objetivo: 'Mantener los errores o reclamaciones de nómina en ≤ 2 %.',
    formula: 'Pagos con error o reclamación ÷ Pagos emitidos',
    numeradorLabel: 'Pagos con error', denominadorLabel: 'Pagos emitidos',
    esPorcentaje: true, meta: 2, sentido: 'menor', unidad: '%', frecuencia: 'Mensual',
    responsable: 'Analista de nómina', fasePhva: 'Verificar',
    periodo: '', numerador: '', denominador: '', observacion: '', accion: '', fechaSeguimiento: '',
  },
];

export const ASPECTOS_EVALUACION_AUDITOR_ORIGINAL: EvaluacionAuditorAspecto[] = [
  { id: 'ev-1', evaluador: 'Auditado', aspecto: 'Desarrolló las actividades conforme al plan de auditoría', calificacion: '', puntaje: 0 },
  { id: 'ev-2', evaluador: 'Auditado', aspecto: 'Formuló preguntas objetivas, claras y precisas', calificacion: '', puntaje: 0 },
  { id: 'ev-3', evaluador: 'Auditado', aspecto: 'Fue diplomática(o), cuidadosa(o) y dio tiempo para responder', calificacion: '', puntaje: 0 },
  { id: 'ev-4', evaluador: 'Auditado', aspecto: 'Cumplió fechas y horarios acordados', calificacion: '', puntaje: 0 },
  { id: 'ev-5', evaluador: 'Auditado', aspecto: 'Revisó y verificó los documentos antes y durante la auditoría', calificacion: '', puntaje: 0 },
  { id: 'ev-6', evaluador: 'Auditor líder', aspecto: 'Apoyó la elaboración del plan de auditoría y la lista de verificación', calificacion: '', puntaje: 0 },
  { id: 'ev-7', evaluador: 'Auditor líder', aspecto: 'Apoyó la preparación y organización de los documentos', calificacion: '', puntaje: 0 },
  { id: 'ev-8', evaluador: 'Auditor líder', aspecto: 'Presentó al líder los hallazgos identificados', calificacion: '', puntaje: 0 },
  { id: 'ev-9', evaluador: 'Auditor líder', aspecto: 'Contribuyó a la preparación y elaboración del informe de auditoría', calificacion: '', puntaje: 0 },
];

export const EVALUACION_AUDITOR_VACIA: EvaluacionAuditorRecord = {
  id: 'eval-1',
  fecha: new Date().toISOString().slice(0, 10),
  procesoAuditado: '',
  auditorEvaluado: '',
  nombreAuditado: '',
  nombreAuditorLider: '',
  aspectos: ASPECTOS_EVALUACION_AUDITOR_ORIGINAL,
  comentarios: '',
  puntosMejora: '',
};

export const INFORME_AUDITORIA_VACIO: InformeAuditoriaRecord = {
  id: 'inf-1',
  codigoDocumental: 'FO-CA-03',
  version: '01',
  fecha: new Date().toISOString().slice(0, 10),
  procesoAuditado: '',
  objetivo: '',
  alcance: '',
  auditor: '',
  responsables: '',
  criterios: 'ISO 9001:2015, ISO 19011:2018, Manual SSP-MN-01',
  actividadesRealizadas: '',
  evidencias: '',
  hallazgosResumen: '',
  conclusiones: '',
  recomendaciones: '',
  accionesMejora: '',
  firmaAuditor: '',
  firmaLiderProceso: '',
  firmaAuditado: '',
  firmaCoordinadorCalidad: '',
};

export const PLANES_INICIALES: PlanAuditoriaItem[] = [];
export const CRONOGRAMA_INICIAL: CronogramaActividad[] = [];

export const CHECKLIST_BASE_FOCA02: ChecklistItem[] = [
  { id: 'chk-1', bloque: 'A. Fundamentos documentales', numero: 1, proceso: '', auditor: '', fecha: '', criterio: 'ISO 9001:2015 Num. 7.5 · Manual SSP-MN-01', requisito: '¿Existe norma fundamental o instructivo de gestión documental vigente para elaborar, modificar y retirar documentos?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-2', bloque: 'A. Fundamentos documentales', numero: 2, proceso: '', auditor: '', fecha: '', criterio: 'Manual SSP-MN-01 · Alcance y Responsables', requisito: '¿El área cuenta con manual de procesos y procedimientos actualizado, divulgado y aprobado?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-3', bloque: 'A. Fundamentos documentales', numero: 3, proceso: '', auditor: '', fecha: '', criterio: 'Manual SSP-MN-01 · Flujograma y Matriz', requisito: '¿Los procedimientos cuentan con diagrama de flujo, matriz detallada, entradas, salidas y responsables?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-4', bloque: 'B. Control de la información documentada', numero: 4, proceso: '', auditor: '', fecha: '', criterio: 'ISO 9001:2015 Num. 7.5.3', requisito: '¿El listado maestro de documentos está completo (código, nombre, versión, fecha, responsable y ubicación)?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-5', bloque: 'B. Control de la información documentada', numero: 5, proceso: '', auditor: '', fecha: '', criterio: 'Ley 1581 de 2012 · Trazabilidad', requisito: '¿Los documentos, registros y entregables están organizados para consulta, conservación y trazabilidad?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-6', bloque: 'C. Medición y seguimiento', numero: 6, proceso: '', auditor: '', fecha: '', criterio: 'Manual SSP-MN-01 · Indicadores', requisito: '¿El proceso cuenta con indicadores definidos (eficacia, eficiencia y efectividad) con ficha técnica y meta?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-7', bloque: 'C. Medición y seguimiento', numero: 7, proceso: '', auditor: '', fecha: '', criterio: 'Manual SSP-MN-01 · Cuadro de Mando', requisito: '¿El cuadro de mando está actualizado con resultados del periodo y análisis de desviaciones en alerta o rojo?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-8', bloque: 'C. Medición y seguimiento', numero: 8, proceso: '', auditor: '', fecha: '', criterio: 'ISO 19011:2018 · Enfoque en evidencia', requisito: '¿Se conservan evidencias verificables de los resultados obtenidos con indicadores y soportes de cierre?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-9', bloque: 'D. Operación y mejora', numero: 9, proceso: '', auditor: '', fecha: '', criterio: 'Indicador IG-05 · Meta 100 %', requisito: '¿Se garantiza la trazabilidad completa de muestras de patología y el cumplimiento de protocolos operativos?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
  { id: 'chk-10', bloque: 'D. Operación y mejora', numero: 10, proceso: '', auditor: '', fecha: '', criterio: 'Indicadores IG-15 / TH-19 / TH-21', requisito: '¿Se evalúa la satisfacción del cliente y se gestionan oportunamente las PQRS y acciones de mejora continua?', evidencia: '', resultado: 'Pendiente', observaciones: '' },
];

export const CONFIG_INICIAL: ConfiguracionSerpat = {
  sede: 'SERPAT Servicios de Patología S.A.S.',
  responsableCalidad: 'Coordinador del Sistema de Gestión',
  auditorDefecto: 'Líder Auditor',
  periodoDefecto: '',
  margenAlertaPorcentaje: 10,
  vozActiva: true,
  velocidadVoz: 0.96,
  modelo3DUrl: '',
};

export const INSTRUMENTOS_RELACIONADOS = [
  {
    id: 'A',
    codigo: 'SSP-MN-01',
    titulo: 'A. Manual de Auditorías y Cuadro de Mando',
    subtitulo: 'Eje de verificación, control y mejora',
    queEs: 'Instrumento rector que establece los lineamientos del ciclo PHVA, principios, normas, anexos (FO-CA-01, FO-CA-02, FO-CA-03) y 15 indicadores de gestión para evaluar los procesos de SERPAT.',
    paraQueSirve: 'Para planificar y ejecutar auditorías internas imparciales, registrar hallazgos basados en evidencia, formular planes de acción y monitorear resultados mediante semáforos.',
    queEvalua: 'Conformidad de procesos frente a requisitos legales, normativos (ISO 9001, ISO 19011, ISO 31000, Ley 1581) e internos, además de la trazabilidad de muestras y cierre de mejoras.',
    relacionAuditorias: 'Define el método oficial con el que el equipo auditor inspecciona y evalúa los demás manuales y procesos de la organización.',
    aporteSerpat: 'Reduce la improvisación, consolida decisiones con datos en el Cuadro de Mando y garantiza servicios de patología confiables y seguros.',
  },
  {
    id: 'B',
    codigo: 'TH-22 a TH-24 · SSP-CMU-01',
    titulo: 'B. Manual de Valoración Salarial y Gestión de Nómina',
    subtitulo: 'Equidad interna, nómina y gestión financiera',
    queEs: 'Instrumento de gestión del talento humano vinculado a la valoración de cargos, asignación salarial, presupuesto de nómina y liquidación de pagos.',
    paraQueSirve: 'Para garantizar coherencia en la compensación de los cargos de SERPAT, puntualidad en los pagos de nómina y control del presupuesto asignado.',
    queEvalua: 'Mediante los indicadores TH-22 (Nóminas liquidadas y pagadas en la fecha, meta 100 %), TH-23 (Ejecución del presupuesto de nómina, meta ≤ 100 %) y TH-24 (Pagos con error o reclamación, meta ≤ 2 %).',
    relacionAuditorias: 'Las auditorías internas verifican que los criterios de valoración de cargos se apliquen con trazabilidad documental, coherencia salarial y soportes de liquidación sin errores.',
    aporteSerpat: 'Asegura transparencia financiera, cumplimiento laboral y retención del talento humano especializado en patología.',
  },
  {
    id: 'C',
    codigo: 'TH-10 a TH-12 · SSP-CMU-01',
    titulo: 'C. Manual de Bienestar Social Laboral',
    subtitulo: 'Clima laboral y calidad de vida',
    queEs: 'Programa documentado de actividades e inversión en bienestar social laboral orientado al fortalecimiento del equipo humano y el clima organizacional.',
    paraQueSirve: 'Para planificar, presupuestar y ejecutar actividades que mejoren el bienestar, la motivación y la satisfacción laboral de los colaboradores.',
    queEvalua: 'A través de los indicadores TH-10 (Cumplimiento del plan de bienestar, meta ≥ 90 %), TH-11 (Ejecución del presupuesto de bienestar, meta ≤ 100 %) y TH-12 (Satisfacción con el clima laboral, meta ≥ 4 puntos sobre 5).',
    relacionAuditorias: 'Durante la auditoría se revisan cronogramas ejecutados, listados de asistencia, ejecución presupuestal, encuestas de clima laboral y acciones de mejora derivadas.',
    aporteSerpat: 'Fortalece el trabajo en equipo, reduce la rotación de personal y respalda un ambiente laboral saludable.',
  },
  {
    id: 'D',
    codigo: 'TH-16 a TH-18 · Dec. 1072 / Res. 0312',
    titulo: 'D. Herramienta de Seguridad y Salud en el Trabajo (SG-SST)',
    subtitulo: 'Prevención de riesgos y bioseguridad en laboratorio',
    queEs: 'Sistema de Gestión de Seguridad y Salud en el Trabajo exigido en Colombia (Decreto 1072 de 2015 y Resolución 0312 de 2019), integrado en el Cuadro de Mando SSP-CMU-01.',
    paraQueSirve: 'Para identificar peligros, controlar riesgos laborales y biológicos en laboratorio, investigar incidentes y ejecutar el plan anual de trabajo del SG-SST.',
    queEvalua: 'Mediante TH-16 (Cumplimiento del plan anual SG-SST, meta ≥ 90 %), TH-17 (Tiempo de investigación de accidentes, meta ≤ 15 días) y TH-18 (Accidentalidad laboral, meta ≤ 3 %).',
    relacionAuditorias: 'El equipo auditor verifica controles de bioseguridad, evidencias de actividades preventivas, investigaciones oportunas de accidentes y cumplimiento normativo colombiano.',
    aporteSerpat: 'Protege la integridad física y biológica de patólogos, tecnólogos y personal administrativo, asegurando continuidad operativa segura.',
  },
];

export interface PreguntaJuegoSerpat {
  id: number;
  tema: string;
  pregunta: string;
  pista: string;
  opciones: string[];
  correcta: number;
  explicacionAsistente: string;
}

export const JUEGO_DESCUBRE_SERPAT: PreguntaJuegoSerpat[] = [
  {
    id: 1,
    tema: 'Identidad SERPAT',
    pregunta: '¿A qué se dedica SERPAT Servicios de Patología S.A.S. según la documentación oficial?',
    pista: 'Está presente en el nombre completo de la empresa y en el indicador IG-05.',
    opciones: [
      'A prestar servicios de patología y diagnóstico clínico garantizando la trazabilidad de las muestras y la confiabilidad de los resultados.',
      'A la comercialización de vehículos y logística de carga pesada.',
      'Exclusivamente a asesorías tributarias externas.',
    ],
    correcta: 0,
    explicacionAsistente:
      'SERPAT Servicios de Patología S.A.S. se dedica a servicios de patología y diagnóstico, donde la trazabilidad completa de las muestras (meta 100 % en IG-05) y la seguridad del paciente son esenciales.',
  },
  {
    id: 2,
    tema: 'Trazabilidad de Muestras Biológicas',
    pregunta: 'En el laboratorio de patología, ¿por qué se audita mensualmente la conformidad en la trazabilidad de muestras (IG-05) con meta del 100 %?',
    pista: 'Piensa en qué ocurre desde que ingresa una muestra biológica hasta el informe final.',
    opciones: [
      'Porque cada muestra biológica debe estar plenamente identificada y rastreada en todo el proceso para asegurar un diagnóstico confiable y seguro.',
      'Solo para llenar formularios decorativos sin impacto en el paciente.',
      'Porque el 50 % de trazabilidad es suficiente según el manual.',
    ],
    correcta: 0,
    explicacionAsistente:
      'Como señala la Conclusión del Manual SSP-MN-01, la estructura de auditoría fortalece la trazabilidad de las muestras, la confiabilidad de los resultados y la confianza de los clientes en un servicio de patología seguro.',
  },
  {
    id: 3,
    tema: 'Procesos e Indicadores',
    pregunta: '¿Qué procesos internos de Talento Humano se evalúan en el Cuadro de Mando oficial SSP-CMU-01?',
    pista: 'Son 8 procedimientos en total, desde la vinculación hasta el pago.',
    opciones: [
      'Preselección/selección, Inducción, Capacitación, Bienestar social laboral, Evaluación del desempeño, SG-SST, Servicio al cliente y Nómina.',
      'Únicamente publicidad en redes sociales y compras internacionales.',
      'Solo portería y archivo inactivo.',
    ],
    correcta: 0,
    explicacionAsistente:
      'El Cuadro de Mando SSP-CMU-01 organiza 24 indicadores distribuidos exactamente en esos 8 procedimientos × 3 dimensiones: Eficacia, Eficiencia y Efectividad.',
  },
  {
    id: 4,
    tema: 'Principio de Independencia',
    pregunta: 'Durante una auditoría interna en SERPAT, ¿puede un colaborador o líder auditar su propio trabajo?',
    pista: 'Revisa el Principio 5 de auditoría en la página 15 del manual.',
    opciones: [
      'No. Ningún auditor evalúa su propio trabajo; la independencia garantiza imparcialidad y objetividad.',
      'Sí, siempre es recomendable autoevaluarse como auditor oficial.',
      'Depende de si el gerente está de vacaciones.',
    ],
    correcta: 0,
    explicacionAsistente:
      'Tanto la Matriz Detallada como los Principios de Auditoría del manual exigen verificar la independencia e imparcialidad: ningún auditor evalúa su propio trabajo.',
  },
  {
    id: 5,
    tema: 'Importancia de las Auditorías',
    pregunta: '¿Para qué sirven las auditorías internas y el Cuadro de Mando en SERPAT?',
    pista: 'Conecta verificación de criterios + datos + mejora continua.',
    opciones: [
      'Para verificar el cumplimiento de requisitos, detectar desviaciones con datos medibles e impulsar acciones correctivas y mejora continua.',
      'Para sancionar al personal sin ofrecer planes de mejora.',
      'Para reemplazar al manual de procesos.',
    ],
    correcta: 0,
    explicacionAsistente:
      'El manual busca fortalecer los mecanismos de control, medir el cumplimiento de metas, identificar oportunidades de mejora y apoyar la toma de decisiones de la dirección.',
  },
  {
    id: 6,
    tema: 'Regla del Semáforo',
    pregunta: 'Si un indicador del Cuadro de Mando entra en color ROJO (fuera del margen de alerta del 10 %), ¿qué exige el procedimiento?',
    pista: 'Consulta la página 23 del Manual SSP-MN-01.',
    opciones: [
      'Registrar la observación de la causa y formular un plan de acción correctiva o preventiva.',
      'Borrar el indicador de la tabla para que no afecte el promedio.',
      'Esperar dos años sin hacer ninguna acción.',
    ],
    correcta: 0,
    explicacionAsistente:
      'En amarillo (dentro del 10 %) el líder analiza la causa y vigila; en rojo (desvío superior al 10 %) es obligatorio documentar la observación y definir un plan de acción.',
  },
];

export const DOCUMENTOS_OFICIALES_PDF = [
  {
    id: 'pdf-manual',
    nombre: 'Manual de Auditorías y Cuadro de Mando SERPAT (SSP-MN-01 v01)',
    categoria: 'Documento oficial' as const,
    fecha: '12/11/2026',
    contenido: 'Documento maestro de 26 páginas con marco normativo, flujograma, matriz PHVA, 15 indicadores IG-01 a IG-15 y anexos FO-CA-01 a FO-CA-03.',
    url: '/assets/aistudio/MANUAL_DE_AUDITORIAS_SERPAT__1__01b98e34.pdf',
  },
  {
    id: 'pdf-cuadro-th',
    nombre: 'Cuadro de Mando · Proceso de Talento Humano (SSP-CMU-01 v02)',
    categoria: 'Cuadro de mando' as const,
    fecha: '30/11/2026',
    contenido: 'Cuadro de mando oficial con 24 indicadores en 8 procedimientos de Talento Humano × 3 dimensiones y reglas del semáforo.',
    url: '/assets/aistudio/Cuadro_de_Mando_SERPAT_Talento_Humano_10d99fa0.pdf',
  },
  {
    id: 'pdf-informe-ref',
    nombre: 'Modelo de Informe de Auditoría Interna y Evaluación del Auditor',
    categoria: 'Informe de auditoría' as const,
    fecha: '25/11/2026',
    contenido: 'Documento de referencia con estructura completa de informe, lista de chequeo F3-P1-MJ, hallazgos, plan de subsanación y formato de evaluación del auditor (2025).',
    url: '/assets/aistudio/INFORME_AUDITORIA_EL_GRAN_PATRON_7941c000.pdf',
  },
];
