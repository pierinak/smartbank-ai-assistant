# Foundry Agent API

Backend integration para agente de IA no Microsoft Foundry (Azure AI).

## Estrutura

```
foundry-agent/
├── server.js          # Express API
├── package.json
├── .env.example       # Variáveis de ambiente
└── public/
    └── index.html     # Playground de testes
```

## Endpoints

| Método | Rota                   | Descrição                        |
|--------|------------------------|----------------------------------|
| GET    | `/api/status`          | Health check do agente           |
| GET    | `/api/prompt/:text`    | Prompt simples via URL           |
| POST   | `/api/chat`            | Conversa multi-turno             |
| POST   | `/api/agent`           | Tarefa estruturada para o agente |

## Setup

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Preencher FOUNDRY_ENDPOINT, FOUNDRY_API_KEY, FOUNDRY_DEPLOYMENT

# 3. Iniciar servidor
npm start          # produção
npm run dev        # desenvolvimento (hot reload)
```

O playground estará disponível em `http://localhost:3000`

## Exemplos de uso (cURL)

```bash
# Status
curl http://localhost:3000/api/status

# Prompt rápido
curl "http://localhost:3000/api/prompt/O%20que%20é%20machine%20learning"

# Chat
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Olá!"}]}'

# Agent task
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d '{
    "task": "Liste 3 tendências em IA para 2025",
    "systemPrompt": "Você é um analista de tecnologia objetivo e conciso."
  }'
```

## Onde encontrar as credenciais

1. Acesse o [Azure AI Foundry](https://ai.azure.com)
2. Abra seu projeto → **Deployments**
3. Copie o **Endpoint**, **API Key** e o **nome do deployment**
