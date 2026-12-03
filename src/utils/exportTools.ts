import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CronogramaActividad,
  EvaluacionAuditorRecord,
  EstadoSemaforo,
  IndicadorItem,
  InformeAuditoriaRecord,
  PerspectivaCMI,
  PlanMejoramientoItem,
} from '../types/serpat';
import {
  evaluarEstadoProcedimiento,
  evaluarIndicador,
  formatearResultado,
} from './calculations';

export function exportarCsv(
  nombreArchivo: string,
  encabezados: string[],
  filas: Array<Array<string | number | boolean | null | undefined>>
): void {
  const contenido = [encabezados, ...filas]
    .map((fila) =>
      fila.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')
    )
    .join('\n');

  const blob = new Blob(['\uFEFF' + contenido], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

function labelCMU(estado: EstadoSemaforo): string {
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

function getSemaphoreFillRgb(estadoText: string): [number, number, number] {
  if (estadoText === 'Cumple') return [220, 252, 231]; // green-100
  if (estadoText === 'En riesgo' || estadoText === 'Alerta') return [254, 243, 199]; // amber-100
  if (estadoText === 'No cumple') return [254, 226, 226]; // red-100
  return [241, 245, 249]; // slate-100
}

function getSemaphoreTextRgb(estadoText: string): [number, number, number] {
  if (estadoText === 'Cumple') return [21, 128, 61];
  if (estadoText === 'En riesgo' || estadoText === 'Alerta') return [180, 83, 9];
  if (estadoText === 'No cumple') return [185, 28, 28];
  return [71, 85, 105];
}

async function loadLogoBase64(): Promise<string | null> {
  try {
    const res = await fetch('/assets/aistudio/image_6289e83e.png');
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Exporta el Cuadro de Mando a Excel (.xlsx) siguiendo la estructura original de SSP-CMU-01:
 * 1. Cuadro de mando (Resumen general, Perspectivas CMI, Semáforo por procedimiento, Resultados por dimensión, Detalle)
 * 2. Registro de indicadores (con fórmulas automáticas de Resultado)
 * 3. Perspectivas CMI
 * 4. Cómo usar
 * 5. Acciones de mejora
 */
export function exportarCuadroMandoExcel(
  indicadores: IndicadorItem[],
  planesMejora: PlanMejoramientoItem[],
  margenAlerta: number,
  periodo: string,
  nombreArchivo = 'Cuadro_de_Mando_SERPAT_SSP-CMU-01.xlsx'
): void {
  const wb = XLSX.utils.book_new();
  const evaluados = indicadores.map((ind) => ({
    ...ind,
    eval: evaluarIndicador(ind, margenAlerta),
  }));

  const conDatos = evaluados.filter((e) => e.eval.estado !== 'Pendiente de diligenciar');
  const cumplen = evaluados.filter((e) => e.eval.estado === 'Cumple').length;
  const riesgo = evaluados.filter((e) => e.eval.estado === 'Alerta').length;
  const noCumplen = evaluados.filter((e) => e.eval.estado === 'No cumple').length;
  const sinDatos = evaluados.filter(
    (e) => e.eval.estado === 'Pendiente de diligenciar'
  ).length;
  const cumplimientoGlobal =
    conDatos.length > 0 ? `${Math.round((cumplen / conDatos.length) * 100)} %` : '–';

  const procedimientosOrden = Array.from(new Set(evaluados.map((e) => e.procedimiento)));

  // Hoja 1: Cuadro de mando (estructura fiel a SSP-CMU-01)
  const cmRows: Array<Array<string | number>> = [
    ['SERPAT SERVICIOS DE PATOLOGÍA', '', '', '', '', '', 'Código: SSP-CMU-01'],
    ['CUADRO DE MANDO · PROCESO DE TALENTO HUMANO', '', '', '', '', '', 'Versión: 02 · Fecha: 30/11/2026'],
    [],
    ['CUADRO DE MANDO DE TALENTO HUMANO'],
    [`${evaluados.length} indicadores: ${procedimientosOrden.length} procedimientos × 3 dimensiones (eficacia, eficiencia y efectividad)`],
    ['Periodo evaluado:', periodo || 'Sin definir', '', 'Margen de alerta:', `${margenAlerta}%`],
    [],
    ['RESUMEN GENERAL'],
    ['Total indicadores', 'Cumplimiento global', 'Cumplen', 'En riesgo', 'No cumplen', 'Sin datos'],
    [evaluados.length, cumplimientoGlobal, cumplen, riesgo, noCumplen, sinDatos],
    [],
    ['SEMÁFORO POR PROCEDIMIENTO'],
    ['N.º', 'Procedimiento', 'Perspectiva CMI', 'Eficacia', 'Eficiencia', 'Efectividad', 'Cumplen (de 3)', '% de cumplimiento', 'Estado del procedimiento'],
  ];

  procedimientosOrden.forEach((proc, idx) => {
    const sub = evaluados.filter((e) => e.procedimiento === proc);
    const ef = sub.find((s) => s.dimension === 'Eficacia');
    const efi = sub.find((s) => s.dimension === 'Eficiencia');
    const efe = sub.find((s) => s.dimension === 'Efectividad');
    const estados = [ef, efi, efe].filter(Boolean).map((x) => x!.eval.estado);
    const cumCount = estados.filter((st) => st === 'Cumple').length;
    const evalsCount = estados.filter((st) => st !== 'Pendiente de diligenciar').length;
    const pct = evalsCount > 0 ? `${Math.round((cumCount / evalsCount) * 100)} %` : '–';
    const estadoProc = labelCMU(evaluarEstadoProcedimiento(estados));
    const perspectivasProc = Array.from(new Set(sub.map((s) => s.perspectiva))).join(' / ');

    cmRows.push([
      idx + 1,
      proc,
      perspectivasProc,
      ef ? labelCMU(ef.eval.estado) : 'Sin datos',
      efi ? labelCMU(efi.eval.estado) : 'Sin datos',
      efe ? labelCMU(efe.eval.estado) : 'Sin datos',
      cumCount,
      pct,
      estadoProc,
    ]);
  });

  cmRows.push([
    'Regla: el procedimiento queda en rojo si al menos una dimensión no cumple; en amarillo si ninguna está en rojo pero alguna está en riesgo; en verde si todas las dimensiones con datos cumplen.',
  ]);
  cmRows.push([]);
  cmRows.push(['RESULTADOS POR DIMENSIÓN']);
  cmRows.push(['Dimensión', '¿Qué mide?', 'Total', 'Cumple', 'En riesgo', 'No cumple', 'Sin datos', '% de cumplimiento']);

  const dims: Array<[string, string]> = [
    ['Eficacia', 'Logro de lo planeado (resultados vs. metas)'],
    ['Eficiencia', 'Uso de recursos: tiempo, dinero, cupos'],
    ['Efectividad', 'Impacto real en personas y organización'],
  ];
  dims.forEach(([dim, desc]) => {
    const sub = evaluados.filter((e) => e.dimension === dim);
    const c = sub.filter((e) => e.eval.estado === 'Cumple').length;
    const r = sub.filter((e) => e.eval.estado === 'Alerta').length;
    const n = sub.filter((e) => e.eval.estado === 'No cumple').length;
    const s = sub.filter((e) => e.eval.estado === 'Pendiente de diligenciar').length;
    const ev = sub.length - s;
    cmRows.push([dim, desc, sub.length, c, r, n, s, ev > 0 ? `${Math.round((c / ev) * 100)} %` : '–']);
  });
  cmRows.push([
    'TOTAL',
    '',
    evaluados.length,
    cumplen,
    riesgo,
    noCumplen,
    sinDatos,
    cumplimientoGlobal,
  ]);

  const wsCM = XLSX.utils.aoa_to_sheet(cmRows);
  wsCM['!cols'] = [
    { wch: 16 },
    { wch: 44 },
    { wch: 24 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, wsCM, 'Cuadro de mando');

  // Hoja 2: Registro de indicadores (con fórmulas reales)
  const regHeaders = [
    'Código',
    'Perspectiva CMI',
    'Procedimiento',
    'Dimensión',
    'Indicador',
    'Fórmula (Numerador ÷ Denominador)',
    'Meta',
    'Sentido',
    'Unidad',
    'Frecuencia',
    'Responsable',
    'Fase PHVA',
    'Numerador',
    'Denominador',
    'Resultado',
    'Estado',
    'Acciones / notas',
  ];
  const regRows = evaluados.map((item, idx) => {
    const excelRow = idx + 2;
    const numVal = item.numerador !== '' ? Number(item.numerador) : null;
    const denVal = item.denominador !== '' ? Number(item.denominador) : null;
    const formulaResultado = item.esPorcentaje
      ? `IF(OR(ISBLANK(M${excelRow}),ISBLANK(N${excelRow}),N${excelRow}=0),"Sin datos",(M${excelRow}/N${excelRow})*100)`
      : `IF(OR(ISBLANK(M${excelRow}),ISBLANK(N${excelRow}),N${excelRow}=0),"Sin datos",M${excelRow}/N${excelRow})`;

    return [
      item.codigo,
      item.perspectiva,
      item.procedimiento,
      item.dimension,
      item.nombre,
      item.formula,
      item.meta,
      item.sentido === 'mayor' ? '≥' : item.sentido === 'menor' ? '≤' : '=',
      item.unidad,
      item.frecuencia,
      item.responsable,
      item.fasePhva,
      numVal,
      denVal,
      { t: 'n', f: formulaResultado },
      labelCMU(item.eval.estado),
      item.observacion || item.accion || '',
    ];
  });
  const wsRegistro = XLSX.utils.aoa_to_sheet([regHeaders, ...regRows]);
  wsRegistro['!cols'] = [
    { wch: 9 },
    { wch: 24 },
    { wch: 36 },
    { wch: 12 },
    { wch: 40 },
    { wch: 42 },
    { wch: 8 },
    { wch: 8 },
    { wch: 10 },
    { wch: 12 },
    { wch: 24 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 32 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRegistro, 'Registro de indicadores');

  // Hoja 3: Perspectivas CMI
  const perspectivas: PerspectivaCMI[] = [
    'Financiera',
    'Clientes',
    'Procesos internos',
    'Aprendizaje y crecimiento',
  ];
  const perspHeaders = [
    'Perspectiva CMI',
    'Total indicadores',
    'Cumplen',
    'En riesgo',
    'No cumplen',
    'Sin datos',
    '% Cumplimiento',
  ];
  const perspRows = perspectivas.map((p) => {
    const sub = evaluados.filter((e) => e.perspectiva === p);
    const c = sub.filter((e) => e.eval.estado === 'Cumple').length;
    const r = sub.filter((e) => e.eval.estado === 'Alerta').length;
    const n = sub.filter((e) => e.eval.estado === 'No cumple').length;
    const s = sub.filter((e) => e.eval.estado === 'Pendiente de diligenciar').length;
    const ev = sub.length - s;
    return [p, sub.length, c, r, n, s, ev > 0 ? `${Math.round((c / ev) * 100)} %` : '–'];
  });
  const wsPersp = XLSX.utils.aoa_to_sheet([perspHeaders, ...perspRows]);
  XLSX.utils.book_append_sheet(wb, wsPersp, 'Perspectivas CMI');

  // Hoja 4: Cómo usar
  const comoUsarRows = [
    ['CÓMO USAR EL CUADRO DE MANDO DE TALENTO HUMANO (SSP-CMU-01)'],
    [],
    ['PASOS'],
    ['1. Registrar', 'En la hoja «Registro de indicadores» escriba, para cada indicador, el Numerador y el Denominador del periodo.'],
    ['2. Revisar', 'El Resultado y el Estado se calculan solos como semáforo: Cumple (verde), En riesgo (amarillo), No cumple (rojo) o Sin datos (gris).'],
    ['3. Consultar', 'La hoja «Cuadro de mando» se actualiza automáticamente con resumen general, semáforo por procedimiento, dimensiones y perspectivas CMI.'],
    ['4. Actuar', 'En «Acciones / notas» registre qué corregir o mejorar, especialmente en indicadores en amarillo o rojo.'],
    [],
    ['REGLAS DEL SEMÁFORO'],
    ['Para metas ≥', 'Verde si resultado ≥ meta; amarillo si queda dentro del margen de alerta (10 % por defecto); rojo por debajo.'],
    ['Para metas ≤', 'Verde si resultado ≤ meta; amarillo dentro del margen de alerta sobre la meta; rojo por encima.'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(comoUsarRows), 'Cómo usar');

  // Hoja 5: Acciones de mejora
  const accHeaders = [
    'Hallazgo / Indicador relacionado',
    'Acción de mejora',
    'Responsable',
    'Fecha inicio',
    'Fecha límite',
    'Estado',
    '% Avance',
    'Evidencia',
  ];
  const accRows = planesMejora.map((p) => [
    p.hallazgoRelacionado,
    p.accionMejora,
    p.responsable,
    p.fechaInicio,
    p.fechaLimite,
    p.estado,
    `${p.porcentajeAvance}%`,
    p.evidencia || 'Sin datos',
  ]);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([accHeaders, ...accRows]), 'Acciones de mejora');

  XLSX.writeFile(wb, nombreArchivo);
}

/**
 * Genera el PDF idéntico al formato oficial SSP-CMU-01 (6 páginas / secciones):
 * - Encabezado con Logo SerPAT, Código SSP-CMU-01, Versión 02, Fecha 30/11/2026
 * - Resumen General + Organización por Perspectivas CMI
 * - Semáforo por Procedimiento (con colores reales)
 * - Resultados por Dimensión + Criterios del Semáforo
 * - Gráfica horizontal de estado de indicadores por procedimiento
 * - Detalle de Indicadores (con Perspectiva CMI y Procedimiento)
 * - Registro de Indicadores (con celdas amarillas para Numerador/Denominador y texto azul para Meta/Sentido/Unidad)
 */
export async function exportarCuadroMandoPdf(
  indicadores: IndicadorItem[],
  margenAlerta: number,
  periodo: string,
  tituloDocumento = 'CUADRO DE MANDO · PROCESO DE TALENTO HUMANO',
  codigoDoc = 'SSP-CMU-01'
): Promise<void> {
  const logoDataUrl = await loadLogoBase64();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth(); // 612
  const margin = 36;
  const contentWidth = pageWidth - margin * 2; // 540

  const evaluados = indicadores.map((ind) => ({
    ...ind,
    eval: evaluarIndicador(ind, margenAlerta),
  }));
  const conDatos = evaluados.filter((e) => e.eval.estado !== 'Pendiente de diligenciar');
  const cumplen = evaluados.filter((e) => e.eval.estado === 'Cumple').length;
  const riesgo = evaluados.filter((e) => e.eval.estado === 'Alerta').length;
  const noCumplen = evaluados.filter((e) => e.eval.estado === 'No cumple').length;
  const sinDatos = evaluados.filter((e) => e.eval.estado === 'Pendiente de diligenciar').length;
  const cumplimientoGlobal =
    conDatos.length > 0 ? `${Math.round((cumplen / conDatos.length) * 100)} %` : '–';
  const procedimientosOrden = Array.from(new Set(evaluados.map((e) => e.procedimiento)));

  const drawInstitutionalHeader = (subtituloHeader: string) => {
    // Outer header frame matching page 1 & page 4
    doc.setDrawColor(40, 55, 71);
    doc.setLineWidth(0.8);
    doc.rect(margin, 32, contentWidth, 58);
    // Vertical dividers
    doc.line(margin + 125, 32, margin + 125, 90);
    doc.line(margin + 395, 32, margin + 395, 90);
    // Horizontal divider center & right
    doc.line(margin + 125, 61, margin + contentWidth, 61);
    doc.line(margin + 395, 51, margin + contentWidth, 51);
    doc.line(margin + 395, 71, margin + contentWidth, 71);

    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'PNG', margin + 14, 42, 96, 36);
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(7, 59, 112);
      doc.text('SerPAT', margin + 36, 62);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('SERPAT SERVICIOS DE PATOLOGÍA', margin + 260, 50, { align: 'center' });
    doc.setFontSize(8.5);
    doc.text(subtituloHeader, margin + 260, 79, { align: 'center' });

    doc.setFontSize(7.5);
    doc.text(`Código: ${codigoDoc}`, margin + 467, 45, { align: 'center' });
    doc.text('Versión: 02', margin + 467, 64, { align: 'center' });
    doc.text('Fecha: 30/11/2026', margin + 467, 83, { align: 'center' });
  };

  // ================= PAGE 1: CUADRO DE MANDO =================
  drawInstitutionalHeader(tituloDocumento);

  // Dark Blue Title Bar
  doc.setFillColor(31, 78, 120);
  doc.rect(margin, 102, contentWidth, 18, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('CUADRO DE MANDO INTEGRAL · SERPAT', margin + contentWidth / 2, 114, {
    align: 'center',
  });

  // Subtitle bar
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, 120, contentWidth, 14, 'F');
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `${evaluados.length} indicadores: ${procedimientosOrden.length} procedimientos × 3 dimensiones (eficacia, eficiencia y efectividad)`,
    margin + contentWidth / 2,
    130,
    { align: 'center' }
  );

  // Periodo & Margen strip
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(31, 78, 120);
  doc.text('Periodo evaluado:', margin, 147);
  doc.setFillColor(254, 249, 195);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin + 80, 137, 150, 14, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(periodo || 'Sin definir', margin + 155, 147, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(31, 78, 120);
  doc.text('Margen de alerta:', margin + 390, 147);
  doc.setFillColor(239, 246, 255);
  doc.rect(margin + 470, 137, 70, 14, 'FD');
  doc.setTextColor(15, 23, 42);
  doc.text(`${margenAlerta}%`, margin + 505, 147, { align: 'center' });

  // RESUMEN GENERAL
  autoTable(doc, {
    startY: 160,
    margin: { left: margin, right: margin },
    head: [
      [
        {
          content: 'RESUMEN GENERAL',
          colSpan: 6,
          styles: { halign: 'left', fillColor: [31, 78, 120], textColor: 255, fontSize: 8 },
        },
      ],
      ['Total indicadores', 'Cumplimiento global', 'Cumplen', 'En riesgo', 'No cumplen', 'Sin datos'],
    ],
    body: [[evaluados.length, cumplimientoGlobal, cumplen, riesgo, noCumplen, sinDatos]],
    theme: 'grid',
    styles: { fontSize: 8.5, halign: 'center', cellPadding: 4 },
    headStyles: { fillColor: [100, 116, 139], textColor: 255, fontSize: 7.5 },
    didParseCell: (data) => {
      if (data.section === 'head' && data.row.index === 1) {
        if (data.column.index === 2) data.cell.styles.fillColor = [22, 163, 74];
        if (data.column.index === 3) data.cell.styles.fillColor = [217, 119, 6];
        if (data.column.index === 4) data.cell.styles.fillColor = [220, 38, 38];
        if (data.column.index === 5) data.cell.styles.fillColor = [100, 116, 139];
      }
      if (data.section === 'body') {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fontSize = 11;
        if (data.column.index === 2) data.cell.styles.textColor = [22, 163, 74];
        if (data.column.index === 3) data.cell.styles.textColor = [217, 119, 6];
        if (data.column.index === 4) data.cell.styles.textColor = [220, 38, 38];
      }
    },
  });

  // ORGANIZACIÓN POR PERSPECTIVAS CMI
  const perspectivas: PerspectivaCMI[] = [
    'Financiera',
    'Clientes',
    'Procesos internos',
    'Aprendizaje y crecimiento',
  ];
  const perspBody = perspectivas.map((p) => {
    const sub = evaluados.filter((e) => e.perspectiva === p);
    const procs = Array.from(new Set(sub.map((s) => s.procedimiento))).join(', ');
    const c = sub.filter((e) => e.eval.estado === 'Cumple').length;
    const r = sub.filter((e) => e.eval.estado === 'Alerta').length;
    const n = sub.filter((e) => e.eval.estado === 'No cumple').length;
    const s = sub.filter((e) => e.eval.estado === 'Pendiente de diligenciar').length;
    const ev = sub.length - s;
    return [
      p,
      procs || '—',
      sub.length,
      c,
      r,
      n,
      s,
      ev > 0 ? `${Math.round((c / ev) * 100)} %` : '–',
    ];
  });

  const afterResumenY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 220;

  autoTable(doc, {
    startY: afterResumenY + 8,
    margin: { left: margin, right: margin },
    head: [
      [
        {
          content: 'ORGANIZACIÓN POR PERSPECTIVAS DEL CUADRO DE MANDO INTEGRAL (CMI)',
          colSpan: 8,
          styles: { halign: 'left', fillColor: [31, 78, 120], textColor: 255, fontSize: 7.5 },
        },
      ],
      ['Perspectiva', 'Procedimientos asociados', 'Total', 'Cumple', 'Riesgo', 'Rojo', 'S/D', '%'],
    ],
    body: perspBody,
    theme: 'grid',
    styles: { fontSize: 6.8, cellPadding: 3 },
    headStyles: { fillColor: [51, 65, 85], textColor: 255 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 85 },
      1: { cellWidth: 245 },
      2: { halign: 'center', cellWidth: 32 },
      3: { halign: 'center', cellWidth: 36 },
      4: { halign: 'center', cellWidth: 36 },
      5: { halign: 'center', cellWidth: 32 },
      6: { halign: 'center', cellWidth: 32 },
      7: { halign: 'center', cellWidth: 42, fontStyle: 'bold' },
    },
  });

  // SEMÁFORO POR PROCEDIMIENTO
  const afterPerspY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 310;

  const semProcBody = procedimientosOrden.map((proc, idx) => {
    const sub = evaluados.filter((e) => e.procedimiento === proc);
    const ef = sub.find((s) => s.dimension === 'Eficacia');
    const efi = sub.find((s) => s.dimension === 'Eficiencia');
    const efe = sub.find((s) => s.dimension === 'Efectividad');
    const estados = [ef, efi, efe].filter(Boolean).map((x) => x!.eval.estado);
    const cumCount = estados.filter((st) => st === 'Cumple').length;
    const evalsCount = estados.filter((st) => st !== 'Pendiente de diligenciar').length;
    const pct = evalsCount > 0 ? `${Math.round((cumCount / evalsCount) * 100)} %` : '–';
    const estadoProc = labelCMU(evaluarEstadoProcedimiento(estados));
    return [
      idx + 1,
      proc,
      ef ? labelCMU(ef.eval.estado) : 'Sin datos',
      efi ? labelCMU(efi.eval.estado) : 'Sin datos',
      efe ? labelCMU(efe.eval.estado) : 'Sin datos',
      cumCount,
      pct,
      estadoProc,
    ];
  });

  autoTable(doc, {
    startY: afterPerspY + 8,
    margin: { left: margin, right: margin },
    head: [
      [
        {
          content: 'SEMÁFORO POR PROCEDIMIENTO',
          colSpan: 8,
          styles: { halign: 'left', fillColor: [31, 78, 120], textColor: 255, fontSize: 7.5 },
        },
      ],
      ['N.º', 'Procedimiento', 'Eficacia', 'Eficiencia', 'Efectividad', 'Cumplen (de 3)', '% cump.', 'Estado del procedimiento'],
    ],
    body: semProcBody,
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 3 },
    headStyles: { fillColor: [71, 85, 105], textColor: 255 },
    columnStyles: {
      0: { halign: 'center', cellWidth: 24 },
      1: { cellWidth: 165, fontStyle: 'bold' },
      2: { halign: 'center', cellWidth: 52 },
      3: { halign: 'center', cellWidth: 52 },
      4: { halign: 'center', cellWidth: 52 },
      5: { halign: 'center', cellWidth: 46 },
      6: { halign: 'center', cellWidth: 44 },
      7: { halign: 'center', cellWidth: 105, fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && [2, 3, 4, 7].includes(data.column.index)) {
        const val = String(data.cell.raw ?? '');
        data.cell.styles.fillColor = getSemaphoreFillRgb(val);
        data.cell.styles.textColor = getSemaphoreTextRgb(val);
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  const afterProcY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 510;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Regla: el procedimiento queda en rojo si al menos una dimensión no cumple; en amarillo si ninguna está en rojo pero alguna está en riesgo; en verde si todas cumplen.',
    margin,
    afterProcY + 10,
    { maxWidth: contentWidth }
  );

  // RESULTADOS POR DIMENSIÓN
  const dimsInfo: Array<[string, string]> = [
    ['Eficacia', 'Logro de lo planeado (resultados vs. metas)'],
    ['Eficiencia', 'Uso de recursos: tiempo, dinero, cupos'],
    ['Efectividad', 'Impacto real en personas y organización'],
  ];
  const dimBody = dimsInfo.map(([dim, desc]) => {
    const sub = evaluados.filter((e) => e.dimension === dim);
    const c = sub.filter((e) => e.eval.estado === 'Cumple').length;
    const r = sub.filter((e) => e.eval.estado === 'Alerta').length;
    const n = sub.filter((e) => e.eval.estado === 'No cumple').length;
    const s = sub.filter((e) => e.eval.estado === 'Pendiente de diligenciar').length;
    const ev = sub.length - s;
    return [dim, desc, sub.length, c, r, n, s, ev > 0 ? `${Math.round((c / ev) * 100)} %` : '–'];
  });
  dimBody.push(['TOTAL', '', evaluados.length, cumplen, riesgo, noCumplen, sinDatos, cumplimientoGlobal]);

  autoTable(doc, {
    startY: afterProcY + 18,
    margin: { left: margin, right: margin },
    head: [
      [
        {
          content: 'RESULTADOS POR DIMENSIÓN',
          colSpan: 8,
          styles: { halign: 'left', fillColor: [31, 78, 120], textColor: 255, fontSize: 7.5 },
        },
      ],
      ['Dimensión', '¿Qué mide?', 'Total', 'Cumple', 'En riesgo', 'No cumple', 'Sin datos', '% cump.'],
    ],
    body: dimBody,
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 3 },
    headStyles: { fillColor: [71, 85, 105], textColor: 255 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 64 },
      1: { cellWidth: 206 },
      2: { halign: 'center', cellWidth: 36 },
      3: { halign: 'center', cellWidth: 42 },
      4: { halign: 'center', cellWidth: 46 },
      5: { halign: 'center', cellWidth: 48 },
      6: { halign: 'center', cellWidth: 46 },
      7: { halign: 'center', cellWidth: 52, fontStyle: 'bold' },
    },
  });

  // CRITERIOS DEL SEMÁFORO
  const afterDimY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 640;

  autoTable(doc, {
    startY: afterDimY + 8,
    margin: { left: margin, right: margin },
    head: [
      [
        {
          content: 'CRITERIOS DEL SEMÁFORO',
          colSpan: 2,
          styles: { halign: 'left', fillColor: [31, 78, 120], textColor: 255, fontSize: 7.5 },
        },
      ],
    ],
    body: [
      ['Cumple', 'Verde: el resultado alcanza la meta.'],
      ['En riesgo', `Amarillo: no alcanza la meta, pero está dentro del margen de alerta (${margenAlerta} % sobre la meta). Vigilar.`],
      ['No cumple', 'Rojo: el resultado queda por fuera del margen de alerta. Requiere plan de acción.'],
      ['Sin datos', 'Gris: falta registrar el numerador y el denominador en Registro de indicadores.'],
    ],
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 3 },
    columnStyles: { 0: { cellWidth: 95, halign: 'center', fontStyle: 'bold' }, 1: { cellWidth: 445 } },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 0) {
        const val = String(data.cell.raw ?? '');
        data.cell.styles.fillColor = getSemaphoreFillRgb(val);
        data.cell.styles.textColor = getSemaphoreTextRgb(val);
      }
    },
  });

  // ================= PAGE 2: GRÁFICA DE ESTADO POR PROCEDIMIENTO =================
  doc.addPage();
  doc.setFillColor(31, 78, 120);
  doc.rect(margin, 36, contentWidth, 18, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('ESTADO DE LOS INDICADORES POR PROCEDIMIENTO', margin + 8, 48);

  const chartTop = 64;
  const labelW = 140;
  const barMaxW = contentWidth - labelW - 30;
  const rowH = 26;
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, chartTop, contentWidth, procedimientosOrden.length * rowH + 54);

  procedimientosOrden.forEach((proc, idx) => {
    const y = chartTop + 14 + idx * rowH;
    const sub = evaluados.filter((e) => e.procedimiento === proc);
    const total = Math.max(1, sub.length);
    const c = sub.filter((e) => e.eval.estado === 'Cumple').length;
    const r = sub.filter((e) => e.eval.estado === 'Alerta').length;
    const n = sub.filter((e) => e.eval.estado === 'No cumple').length;
    const s = sub.filter((e) => e.eval.estado === 'Pendiente de diligenciar').length;

    const shortName = proc.length > 26 ? `${proc.slice(0, 24)}…` : proc;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    doc.text(shortName, margin + labelW - 6, y + 12, { align: 'right' });

    let curX = margin + labelW;
    const segments: Array<[number, [number, number, number]]> = [
      [c, [22, 163, 74]],
      [r, [234, 179, 8]],
      [n, [220, 38, 38]],
      [s, [180, 184, 191]],
    ];
    segments.forEach(([count, rgb]) => {
      if (count > 0) {
        const w = (count / total) * barMaxW;
        doc.setFillColor(rgb[0], rgb[1], rgb[2]);
        doc.rect(curX, y + 2, w, 14, 'F');
        curX += w;
      }
    });
  });

  // Scale & Legend
  const axisY = chartTop + 14 + procedimientosOrden.length * rowH + 6;
  doc.setDrawColor(51, 65, 85);
  doc.line(margin + labelW, axisY, margin + labelW + barMaxW, axisY);
  doc.setFontSize(7);
  [0, 1, 2, 3].forEach((tick) => {
    const tx = margin + labelW + (tick / 3) * barMaxW;
    doc.text(String(tick), tx, axisY + 10, { align: 'center' });
  });
  doc.setFont('helvetica', 'bold');
  doc.text('N.º de indicadores (de 3)', margin + labelW + barMaxW / 2, axisY + 22, { align: 'center' });

  // ================= PAGE 3: DETALLE DE INDICADORES =================
  doc.addPage();
  autoTable(doc, {
    startY: 36,
    margin: { left: margin, right: margin },
    head: [
      [
        {
          content: 'DETALLE DE INDICADORES',
          colSpan: 9,
          styles: { halign: 'left', fillColor: [31, 78, 120], textColor: 255, fontSize: 8 },
        },
      ],
      ['Código', 'Perspectiva CMI', 'Procedimiento', 'Indicador', 'Dimensión', 'Meta', 'Resultado', 'Estado', 'Responsable'],
    ],
    body: evaluados.map((ind) => [
      ind.codigo,
      ind.perspectiva,
      ind.procedimiento,
      ind.nombre,
      ind.dimension,
      `${ind.sentido === 'mayor' ? '≥' : ind.sentido === 'menor' ? '≤' : '='} ${ind.meta} ${ind.unidad}`,
      ind.eval.resultado !== null ? formatearResultado(ind.eval.resultado, ind.unidad) : 'Sin datos',
      labelCMU(ind.eval.estado),
      ind.responsable,
    ]),
    theme: 'grid',
    styles: { fontSize: 6.5, cellPadding: 3 },
    headStyles: { fillColor: [51, 65, 85], textColor: 255 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 36 },
      1: { cellWidth: 62 },
      2: { cellWidth: 85 },
      3: { cellWidth: 112 },
      4: { cellWidth: 46 },
      5: { halign: 'center', cellWidth: 48 },
      6: { halign: 'center', cellWidth: 46 },
      7: { halign: 'center', cellWidth: 46, fontStyle: 'bold' },
      8: { cellWidth: 59 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 7) {
        const val = String(data.cell.raw ?? '');
        data.cell.styles.fillColor = getSemaphoreFillRgb(val);
        data.cell.styles.textColor = getSemaphoreTextRgb(val);
      }
    },
  });

  // ================= PAGE 4 (LANDSCAPE): REGISTRO DE INDICADORES =================
  doc.addPage('letter', 'landscape');
  const lWidth = doc.internal.pageSize.getWidth();
  const lContentW = lWidth - margin * 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(31, 78, 120);
  doc.text('REGISTRO DE INDICADORES · SERPAT SERVICIOS DE PATOLOGÍA', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Celdas amarillas: Numerador y Denominador. Texto azul: Meta, sentido y unidad ajustables. El Resultado y el Estado se calculan automáticamente.',
    margin,
    49
  );

  autoTable(doc, {
    startY: 58,
    margin: { left: margin, right: margin },
    head: [
      [
        'Código',
        'Perspectiva',
        'Procedimiento',
        'Dim.',
        'Indicador',
        'Fórmula',
        'Meta',
        'Sent.',
        'Unid.',
        'Frec.',
        'Num.',
        'Den.',
        'Resultado',
        'Estado',
        'Acciones / notas',
      ],
    ],
    body: evaluados.map((ind) => [
      ind.codigo,
      ind.perspectiva,
      ind.procedimiento,
      ind.dimension,
      ind.nombre,
      ind.formula,
      `${ind.meta}${ind.unidad === '%' ? '%' : ''}`,
      ind.sentido === 'mayor' ? '≥' : ind.sentido === 'menor' ? '≤' : '=',
      ind.unidad,
      ind.frecuencia,
      ind.numerador || '',
      ind.denominador || '',
      ind.eval.resultado !== null ? formatearResultado(ind.eval.resultado, ind.unidad) : '',
      labelCMU(ind.eval.estado),
      ind.observacion || ind.accion || '',
    ]),
    theme: 'grid',
    styles: { fontSize: 6.2, cellPadding: 2.5 },
    headStyles: { fillColor: [31, 78, 120], textColor: 255 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 34 },
      1: { cellWidth: 52 },
      2: { cellWidth: 68 },
      3: { cellWidth: 38 },
      4: { cellWidth: 85 },
      5: { cellWidth: 96 },
      6: { halign: 'center', cellWidth: 28, textColor: [37, 99, 235] },
      7: { halign: 'center', cellWidth: 22, textColor: [37, 99, 235] },
      8: { halign: 'center', cellWidth: 28, textColor: [37, 99, 235] },
      9: { cellWidth: 40 },
      10: { halign: 'center', cellWidth: 32, fillColor: [254, 249, 195] },
      11: { halign: 'center', cellWidth: 32, fillColor: [254, 249, 195] },
      12: { halign: 'center', cellWidth: 42, fontStyle: 'bold' },
      13: { halign: 'center', cellWidth: 44, fontStyle: 'bold' },
      14: { cellWidth: Math.max(60, lContentW - 641) },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 13) {
        const val = String(data.cell.raw ?? '');
        data.cell.styles.fillColor = getSemaphoreFillRgb(val);
        data.cell.styles.textColor = getSemaphoreTextRgb(val);
      }
    },
  });

  doc.save(`Cuadro_de_Mando_${codigoDoc}.pdf`);
}

export function exportarCronogramaExcel(actividades: CronogramaActividad[]): void {
  const wb = XLSX.utils.book_new();
  const headers = [
    'Código',
    'Actividad',
    'Proceso',
    'Responsable',
    'Fecha inicio',
    'Fecha fin',
    'Estado',
    'Observaciones',
  ];
  const rows = actividades.map((a) => [
    a.codigo,
    a.actividad,
    a.proceso,
    a.responsable,
    a.fechaInicio,
    a.fechaFin,
    a.estado,
    a.observaciones,
  ]);
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  XLSX.utils.book_append_sheet(wb, ws, 'Cronograma de Auditorías');
  XLSX.writeFile(wb, 'Cronograma_Auditorias_SERPAT.xlsx');
}

export function exportarEvaluacionAuditorExcel(evalRec: EvaluacionAuditorRecord): void {
  const wb = XLSX.utils.book_new();
  const subAud = evalRec.aspectos
    .filter((a) => a.evaluador === 'Auditado')
    .reduce((acc, a) => acc + (Number(a.puntaje) || 0), 0);
  const subLid = evalRec.aspectos
    .filter((a) => a.evaluador === 'Auditor líder')
    .reduce((acc, a) => acc + (Number(a.puntaje) || 0), 0);

  const promAud = subAud / 5;
  const promLid = subLid / 4;
  const totalPonderado = promAud * 0.4 + promLid * 0.6;

  const rows = [
    ['SERPAT SERVICIOS DE PATOLOGÍA S.A.S. — EVALUACIÓN DEL AUDITOR (SGC 2025)'],
    ['Fecha', evalRec.fecha, 'Proceso auditado', evalRec.procesoAuditado],
    ['Auditor evaluado', evalRec.auditorEvaluado, 'Auditado', evalRec.nombreAuditado],
    ['Auditor líder', evalRec.nombreAuditorLider],
    [],
    ['Evaluador', 'Aspecto evaluado', 'Calificación', 'Puntaje (0-80)'],
    ...evalRec.aspectos.map((a) => [
      a.evaluador,
      a.aspecto,
      a.calificacion || 'Pendiente',
      a.puntaje,
    ]),
    [],
    ['Subtotal Auditado (40%)', promAud.toFixed(1)],
    ['Subtotal Auditor Líder (60%)', promLid.toFixed(1)],
    ['Puntaje Total Ponderado (máx 80)', totalPonderado.toFixed(1)],
    ['Comentarios', evalRec.comentarios],
    ['Puntos de mejora', evalRec.puntosMejora],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Evaluación del Auditor');
  XLSX.writeFile(wb, `Evaluacion_Auditor_${evalRec.fecha}.xlsx`);
}

export function exportarEvaluacionAuditorPdf(evalRec: EvaluacionAuditorRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  doc.setFontSize(14);
  doc.setTextColor(7, 59, 112);
  doc.text('SERPAT SERVICIOS DE PATOLOGÍA S.A.S.', 40, 42);
  doc.setFontSize(11);
  doc.text('FORMATO DE EVALUACIÓN DEL AUDITOR INTERNO', 40, 58);

  doc.setFontSize(9);
  doc.setTextColor(40, 55, 70);
  doc.text(`Fecha: ${evalRec.fecha}   |   Proceso: ${evalRec.procesoAuditado || 'Pendiente'}`, 40, 78);
  doc.text(
    `Auditor evaluado: ${evalRec.auditorEvaluado || 'Pendiente'}   |   Auditado: ${evalRec.nombreAuditado || 'Pendiente'}`,
    40,
    92
  );
  doc.text(`Auditor líder: ${evalRec.nombreAuditorLider || 'Pendiente'}`, 40, 106);

  autoTable(doc, {
    startY: 122,
    head: [['Evaluador', 'Aspecto evaluado', 'Calificación', 'Puntaje']],
    body: evalRec.aspectos.map((a) => [
      a.evaluador,
      a.aspecto,
      a.calificacion || 'Pendiente',
      String(a.puntaje),
    ]),
    headStyles: { fillColor: [7, 59, 112] },
    styles: { fontSize: 8.5 },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 360;
  doc.setFontSize(9);
  doc.text(`Comentarios: ${evalRec.comentarios || 'Sin comentarios'}`, 40, finalY + 24, {
    maxWidth: 520,
  });
  doc.text(`Puntos de mejora: ${evalRec.puntosMejora || 'Sin observaciones'}`, 40, finalY + 52, {
    maxWidth: 520,
  });

  doc.save(`Evaluacion_Auditor_${evalRec.fecha}.pdf`);
}

export function exportarInformeAuditoriaPdf(inf: InformeAuditoriaRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  doc.setFontSize(14);
  doc.setTextColor(7, 59, 112);
  doc.text('SERPAT SERVICIOS DE PATOLOGÍA S.A.S.', 40, 42);
  doc.setFontSize(11);
  doc.text(
    `INFORME DE AUDITORÍA INTERNA (${inf.codigoDocumental} · Versión ${inf.version})`,
    40,
    58
  );

  doc.setFontSize(9);
  doc.setTextColor(50, 70, 90);
  doc.text(
    `Fecha: ${inf.fecha}   |   Proceso: ${inf.procesoAuditado || 'Pendiente de diligenciar'}`,
    40,
    78
  );
  doc.text(
    `Auditor: ${inf.auditor || 'Pendiente'}   |   Responsables: ${inf.responsables || 'Pendiente'}`,
    40,
    92
  );

  const secciones: Array<[string, string]> = [
    ['Objetivo', inf.objetivo || 'Pendiente de diligenciar'],
    ['Alcance', inf.alcance || 'Pendiente de diligenciar'],
    ['Criterios de auditoría', inf.criterios || 'Pendiente de diligenciar'],
    ['Actividades realizadas', inf.actividadesRealizadas || 'Pendiente de diligenciar'],
    ['Evidencias recopiladas', inf.evidencias || 'Pendiente de diligenciar'],
    ['Hallazgos identificados', inf.hallazgosResumen || 'Pendiente de diligenciar'],
    ['Conclusiones', inf.conclusiones || 'Pendiente de diligenciar'],
    ['Recomendaciones', inf.recomendaciones || 'Pendiente de diligenciar'],
    ['Acciones de mejora', inf.accionesMejora || 'Pendiente de diligenciar'],
  ];

  autoTable(doc, {
    startY: 110,
    head: [['Apartado del Informe', 'Contenido']],
    body: secciones,
    headStyles: { fillColor: [7, 59, 112] },
    columnStyles: { 0: { cellWidth: 145, fontStyle: 'bold' }, 1: { cellWidth: 385 } },
    styles: { fontSize: 8.5, cellPadding: 5 },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 550;
  doc.setFontSize(8.5);
  doc.text(
    `Firmas: Auditor (${inf.firmaAuditor || '__________'}) · Líder Proceso (${inf.firmaLiderProceso || '__________'}) · Auditado (${inf.firmaAuditado || '__________'}) · Calidad (${inf.firmaCoordinadorCalidad || '__________'})`,
    40,
    Math.min(740, finalY + 28),
    { maxWidth: 530 }
  );

  doc.save(`Informe_Auditoria_${inf.codigoDocumental}_${inf.fecha}.pdf`);
}

export function exportarInformeAuditoriaExcel(inf: InformeAuditoriaRecord): void {
  const wb = XLSX.utils.book_new();
  const data = [
    ['SERPAT SERVICIOS DE PATOLOGÍA S.A.S. — INFORME DE AUDITORÍA INTERNA'],
    ['Código documental', inf.codigoDocumental, 'Versión', inf.version, 'Fecha', inf.fecha],
    ['Proceso auditado', inf.procesoAuditado],
    ['Auditor', inf.auditor, 'Responsables', inf.responsables],
    ['Objetivo', inf.objetivo],
    ['Alcance', inf.alcance],
    ['Criterios', inf.criterios],
    ['Actividades realizadas', inf.actividadesRealizadas],
    ['Evidencias', inf.evidencias],
    ['Hallazgos', inf.hallazgosResumen],
    ['Conclusiones', inf.conclusiones],
    ['Recomendaciones', inf.recomendaciones],
    ['Acciones de mejora', inf.accionesMejora],
    [
      'Firmas',
      `${inf.firmaAuditor} | ${inf.firmaLiderProceso} | ${inf.firmaAuditado} | ${inf.firmaCoordinadorCalidad}`,
    ],
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Informe de Auditoría');
  XLSX.writeFile(wb, `Informe_Auditoria_${inf.codigoDocumental}_${inf.fecha}.xlsx`);
}
