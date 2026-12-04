import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RESTRICTED_PATIENT_ROLES = new Set(['Patient', 'Receptionist']);

interface AiAssistantRequestBody {
  prompt?: string;
  role?: string;
  clinicianName?: string;
  attachPatientContext?: boolean;
  patientContext?: {
    id: string;
    name: string;
    age: number;
    gender: string;
    department: string;
    doctor: string;
    status: string;
    allergies: string;
    recentRecordsSummary: string;
    sourcesUsed: string[];
    missingInfo: string;
  } | null;
  history?: { role: 'user' | 'assistant'; text: string }[];
}

function buildSystemInstruction(body: AiAssistantRequestBody): string {
  const ctx = body.attachPatientContext !== false ? body.patientContext : null;
  const patientLines = ctx
    ? [
        `Authorized Patient Chart Attached:`,
        `- Patient: ${ctx.name} (${ctx.id}), ${ctx.age}y ${ctx.gender}, ${ctx.status}`,
        `- Department & Attending: ${ctx.department} · ${ctx.doctor}`,
        `- Allergies: ${ctx.allergies}`,
        `- Recent Encounters & Labs: ${ctx.recentRecordsSummary}`,
        `- Known Sources: ${ctx.sourcesUsed.join(', ')}`,
        `- Known Documentation Gaps: ${ctx.missingInfo}`,
      ].join('\n')
    : 'No specific patient chart is attached. Provide general clinical workflow or medical reference guidance only.';

  return [
    'You are the MEDVEX Clinical AI Assistant supporting authorized hospital clinicians.',
    'Rules:',
    '1. Every output is an unverified draft for clinician review — never present output as a confirmed diagnosis, autonomous prescription, or final clinical order.',
    '2. Never fabricate patient measurements, lab results, or confidence percentages.',
    '3. Keep responses concise (under 180 words), starting with a short title line followed by 2-4 crisp bullet points ("- Label: detail") citing the authorized source IDs when available.',
    patientLines,
  ].join('\n');
}

function buildConversationPrompt(body: AiAssistantRequestBody): string {
  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
  const historyBlock =
    history.length > 0
      ? history
          .map((m) => `${m.role === 'user' ? 'Clinician' : 'MEDVEX AI'}: ${m.text}`)
          .join('\n')
      : '';

  return historyBlock
    ? `Recent conversation:\n${historyBlock}\n\nClinician request: ${body.prompt?.trim() ?? ''}`
    : (body.prompt?.trim() ?? '');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'medvex-server' });
  });

  app.post('/api/ai-assistant', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as AiAssistantRequestBody;
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';

    if (!prompt) {
      res.status(400).json({ error: 'Please enter a clinical question or prompt.' });
      return;
    }

    if (
      body.patientContext &&
      typeof body.role === 'string' &&
      RESTRICTED_PATIENT_ROLES.has(body.role)
    ) {
      res.status(403).json({
        error:
          "Access Denied: Your current role does not have permission to access this patient's restricted clinical records.",
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'AI assistant service temporarily unavailable. Clinical records remain accessible directly.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      let responseText: string | undefined;
      let lastError: unknown;
      const retryDelaysMs = [0, 500, 1200];

      for (let attempt = 0; attempt < retryDelaysMs.length; attempt += 1) {
        if (retryDelaysMs[attempt] > 0) {
          await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[attempt]));
        }
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: buildConversationPrompt(body),
            config: {
              systemInstruction: buildSystemInstruction(body),
            },
          });
          responseText = response.text?.trim();
          lastError = undefined;
          break;
        } catch (attemptErr: unknown) {
          lastError = attemptErr;
          const errText =
            attemptErr instanceof Error ? attemptErr.message : String(attemptErr);
          const isTransient =
            errText.includes('503') ||
            errText.includes('UNAVAILABLE') ||
            errText.includes('ECONNRESET');
          if (!isTransient || attempt === retryDelaysMs.length - 1) {
            throw attemptErr;
          }
        }
      }

      if (lastError) {
        throw lastError;
      }

      if (!responseText) {
        res.status(502).json({
          error:
            'AI assistant service returned an empty draft. Clinical records remain accessible directly.',
        });
        return;
      }

      const sources =
        body.attachPatientContext !== false && body.patientContext
          ? body.patientContext.sourcesUsed.map((s) => s.split(' ')[0])
          : ['Clinical Reference'];

      res.json({
        text: responseText,
        sources,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        message.includes('403') || message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : message.includes('503') || message.includes('UNAVAILABLE')
              ? 503
              : 502;
      res.status(status).json({
        error:
          'AI assistant service temporarily unavailable. Clinical records remain accessible directly.',
        detail: message,
      });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const indexFile = path.join(distDir, 'index.html');
  const shouldServeStatic =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event !== 'dev' && fs.existsSync(indexFile));

  if (!shouldServeStatic) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`MEDVEX server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MEDVEX server:', err);
  process.exit(1);
});
