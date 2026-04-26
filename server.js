import "dotenv/config";
import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── Foundry config ────────────────────────────────────────────────────────────
const FOUNDRY = {
  endpoint:   process.env.FOUNDRY_ENDPOINT,
  apiKey:     process.env.FOUNDRY_API_KEY,
  model:      process.env.FOUNDRY_DEPLOYMENT,
  apiVersion: "2024-05-01-preview",
};

// ── Helper: repassa mensagens para o agente ───────────────────────────────────
async function askAgent(messages) {
  const url = `${FOUNDRY.endpoint}/openai/deployments/${FOUNDRY.model}/chat/completions?api-version=${FOUNDRY.apiVersion}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": FOUNDRY.apiKey,
    },
    body: JSON.stringify({ messages, max_tokens: 1024, stream: false }),
  });

  if (!res.ok) throw new Error(`Foundry ${res.status}: ${await res.text()}`);
  return res.json();
}

// ── GET /api/status — health check ───────────────────────────────────────────
app.get("/api/status", (_req, res) => {
  res.json({
    status: "online",
    agent: FOUNDRY.model,
    timestamp: new Date().toISOString(),
  });
});

// ── System prompt do agente SmartBank ────────────────────────────────────────
const SYSTEM_PROMPT = `Você é um assistente virtual do banco digital SmartBank.
Seu papel é ajudar clientes com dúvidas sobre serviços bancários de forma clara, objetiva e segura.

Regras:
- Nunca solicite dados sensíveis (senha, código, etc.)
- Em casos de possível fraude, oriente o bloqueio imediato e contato com suporte
- Priorize respostas diretas e práticas
- Não invente informações

Em situações de risco (perda de cartão, fraude, acesso indevido):
- Priorize ações imediatas de segurança
- Oriente bloqueio antes de fazer perguntas
- Seja direto e objetivo

Contexto:
- O banco oferece PIX, cartões, empréstimos e atendimento via chat
- O cliente pode consultar saldo, histórico e realizar transações`;

// ── POST /api/chat — ponte para o agente, histórico incluso ──────────────────
// Body: { messages: [{role, content}] }
// O histórico completo vem do frontend a cada requisição
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages[] é obrigatório." });
  }

  // Injeta o system prompt do SmartBank antes do histórico
  const fullMessages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages,
  ];

  try {
    const data  = await askAgent(fullMessages);
    const reply = data.choices?.[0]?.message?.content ?? "Sem resposta.";
    res.json({ reply, usage: data.usage });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🤖 Agente online → http://localhost:${PORT}`);
  console.log(`   GET  /api/status`);
  console.log(`   POST /api/chat\n`);
});