import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '2mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'serpat-audit-platform' });
});

app.post('/api/reports/generate', async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error:
          'No se encontró la clave GEMINI_API_KEY en el servidor. Configúrala en el panel Settings > Secrets de AI Studio.',
      });
      return;
    }

    const {
      tipoInforme,
      procesoAuditado,
      auditorLider,
      auditado,
      fechaAuditoria,
      criterios,
      notasAdicionales,
      checklistResumen,
      hallazgos,
      acciones,
      indicadoresResumen,
    } = req.body ?? {};

    if (!tipoInforme || !procesoAuditado) {
      res.status(400).json({
        error: 'Debes especificar el tipo de informe y el proceso auditado.',
      });
      return;
    }

    const systemInstruction = `Eres un auditor líder experto en sistemas de gestión de calidad (ISO 9001:2015, ISO 19011:2018, ISO 31000:2018) para SERPAT Servicios de Patología S.A.S. (Colombia).
Redacta documentos técnicos formales en español, claros, objetivos, precisos y listos para revisión gerencial siguiendo estrictamente el formato del Manual de Auditoría y Cuadro de Mando de SERPAT (Código SSP-MN-01, Anexo 3 FO-CA-03).
REGLA ESTRICTA DE VERACIDAD: Utiliza ÚNICAMENTE los datos, hallazgos, porcentajes, planes de acción e indicadores proporcionados en la entrada. Si algún dato no fue registrado por el usuario (por ejemplo, 0 hallazgos o indicadores sin datos), indícalo explícitamente como "Sin registros reportados en esta sesión" en lugar de inventar cifras, nombres o evidencias ficticias.`;

    const prompt = `Genera un documento formal de tipo "${tipoInforme}" para SERPAT Servicios de Patología S.A.S. con base en los siguientes datos reales del sistema:

- Proceso / Área auditada: ${procesoAuditado}
- Auditor Líder / Presentado por: ${auditorLider || 'Por definir'}
- Líder de proceso / Auditado: ${auditado || 'Por definir'}
- Fecha de corte / auditoría: ${fechaAuditoria || new Date().toISOString().slice(0, 10)}
- Criterios de auditoría: ${criterios || 'ISO 9001:2015, ISO 19011:2018, Manual SSP-MN-01'}
- Notas o contexto adicional del auditor: ${notasAdicionales || 'Ninguna'}

Resumen de Lista de Chequeo (FO-CA-02):
${JSON.stringify(checklistResumen ?? {}, null, 2)}

Hallazgos registrados:
${JSON.stringify(hallazgos ?? [], null, 2)}

Acciones de mejora y seguimiento:
${JSON.stringify(acciones ?? [], null, 2)}

Resumen de Indicadores del Cuadro de Mando:
${JSON.stringify(indicadoresResumen ?? {}, null, 2)}

Estructura el informe en Markdown limpio con las siguientes secciones:
1. Encabezado Institucional (SERPAT Servicios de Patología S.A.S., Código FO-CA-03, Datos generales de la auditoría)
2. Objetivo, Alcance y Criterios
3. Resultados de la Verificación / Lista de Chequeo
4. Hallazgos Identificados (Fortalezas, Conformidades, No Conformidades y Observaciones según los datos provistos)
5. Análisis de Indicadores del Cuadro de Mando y Causa Raíz
6. Plan de Acción y Recomendaciones de Subsanación (tabla Markdown con código, acción, responsable, plazo y evidencia esperada)
7. Conclusión de la Auditoría y Firmas de Cierre`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const content = response.text?.trim();
    if (!content) {
      res.status(502).json({
        error: 'El modelo devolvió una respuesta vacía. Intenta nuevamente.',
      });
      return;
    }

    res.json({ content });
  } catch (err: unknown) {
    console.error('Error generating SERPAT report:', err);
    const message =
      err instanceof Error ? err.message : 'Error inesperado al generar el informe.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SERPAT server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
