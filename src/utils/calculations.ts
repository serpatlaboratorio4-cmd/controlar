import {
  ConfiguracionSerpat,
  EstadoSemaforo,
  EvaluacionIndicador,
  IndicadorItem,
} from '../types/serpat';

export function evaluarIndicador(
  indicador: IndicadorItem,
  margenAlertaPorcentaje = 10
): EvaluacionIndicador {
  const numStr = String(indicador.numerador ?? '').trim();
  const denStr = String(indicador.denominador ?? '').trim();

  if (numStr === '' || denStr === '') {
    return {
      resultado: null,
      porcentajeCumplimiento: null,
      estado: 'Pendiente de diligenciar',
    };
  }

  const num = Number(numStr);
  const den = Number(denStr);
  const meta = Number(indicador.meta);
  const margen = Math.max(0, Math.min(100, Number(margenAlertaPorcentaje))) / 100;

  if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0 || !Number.isFinite(meta)) {
    return {
      resultado: null,
      porcentajeCumplimiento: null,
      estado: 'Pendiente de diligenciar',
    };
  }

  const resultado = indicador.esPorcentaje ? (num / den) * 100 : num / den;

  let cumple = false;
  let alerta = false;
  let porcentajeCumplimiento = 0;

  if (indicador.sentido === 'mayor') {
    cumple = resultado >= meta;
    alerta = resultado >= meta * (1 - margen);
    porcentajeCumplimiento = meta === 0 ? 100 : (resultado / meta) * 100;
  } else if (indicador.sentido === 'menor') {
    cumple = resultado <= meta;
    alerta = resultado <= meta * (1 + margen);
    porcentajeCumplimiento =
      resultado === 0 ? 100 : meta === 0 ? 0 : (meta / resultado) * 100;
  } else {
    const diff = Math.abs(resultado - meta);
    cumple = diff === 0;
    alerta = diff <= Math.abs(meta) * margen;
    porcentajeCumplimiento =
      meta === 0
        ? resultado === 0
          ? 100
          : 0
        : Math.max(0, 100 - (diff / Math.abs(meta)) * 100);
  }

  let estado: EstadoSemaforo = 'No cumple';
  if (cumple) estado = 'Cumple';
  else if (alerta) estado = 'Alerta';

  return {
    resultado,
    porcentajeCumplimiento,
    estado,
  };
}

export function evaluarEstadoProcedimiento(estados: EstadoSemaforo[]): EstadoSemaforo {
  const conDatos = estados.filter((e) => e !== 'Pendiente de diligenciar');
  if (conDatos.length === 0) return 'Pendiente de diligenciar';
  if (conDatos.some((e) => e === 'No cumple')) return 'No cumple';
  if (conDatos.some((e) => e === 'Alerta')) return 'Alerta';
  return 'Cumple';
}

export function formatearResultado(valor: number | null, unidad: string): string {
  if (valor === null || !Number.isFinite(valor)) return 'Pendiente de diligenciar';
  const redondeado = Number.isInteger(valor) ? valor.toString() : valor.toFixed(1);
  if (unidad === '%') return `${redondeado} %`;
  return `${redondeado} ${unidad}`;
}

export function hablarTexto(
  texto: string,
  config: ConfiguracionSerpat,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (!config.vozActiva || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(texto);
  utterance.lang = 'es-CO';
  utterance.rate = config.velocidadVoz || 0.96;
  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
}

export function pausarVoz(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
  }
}

export function reanudarVoz(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}

export function detenerVoz(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
