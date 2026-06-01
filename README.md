# zap-gateway-lite

API REST leve para envio de mensagens WhatsApp em ambientes de desenvolvimento e homologacao usando Node.js, Express, TypeScript e `@whiskeysockets/baileys`.

Este projeto foi pensado para sistemas locais que precisam testar integracoes transacionais sem depender da Evolution API e sem custo extra. Ele suporta multiplas instancias WhatsApp, cada uma com sua propria sessao salva em disco.

> Aviso: Baileys usa WhatsApp Web e nao e uma API oficial da Meta. Use somente em desenvolvimento, homologacao e testes transacionais. Nao use para spam, disparo em massa ou listas frias.

## Recursos

- Multiplas instancias WhatsApp.
- Sessao separada por instancia em `./storage/sessions/{instanceName}`.
- QR Code em texto e base64.
- Envio de texto.
- Envio de PDF/documento por URL.
- Logout/desconexao.
- Autenticacao simples por `X-App-Key` e `X-App-Secret`.
- Modo mock para simular envios sem WhatsApp real.
- Validacao com zod.
- Logs simples no console.

## Instalar

```bash
npm install
```

## Configurar

Copie `.env.example` para `.env` e ajuste os valores:

```env
PORT=3000
APP_KEY=dev-key
APP_SECRET=dev-secret
MOCK_MODE=false
BASE_URL=http://localhost:3000
SESSIONS_PATH=./storage/sessions
```

## Rodar

```bash
npm run dev
```

Build de producao:

```bash
npm run build
npm start
```

Rodar testes:

```bash
npm test
```

## Autenticacao

Todas as rotas, exceto `/health`, exigem:

```http
X-App-Key: dev-key
X-App-Secret: dev-secret
```

Credenciais invalidas retornam:

```json
{
  "success": false,
  "message": "Credenciais invalidas"
}
```

## Endpoints

### Health check

```bash
curl http://localhost:3000/health
```

Resposta:

```json
{
  "success": true,
  "message": "zap-gateway-lite online"
}
```

### Iniciar instancia

```bash
curl -X POST http://localhost:3000/instances/dev-os/start \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret"
```

Resposta:

```json
{
  "success": true,
  "instance": "dev-os",
  "status": "starting"
}
```

### Obter QR Code

```bash
curl http://localhost:3000/instances/dev-os/qrcode \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret"
```

Quando houver QR:

```json
{
  "success": true,
  "instance": "dev-os",
  "qrcode": "string-do-qrcode",
  "qrcode_base64": "data:image/png;base64,..."
}
```

Quando ja estiver conectado:

```json
{
  "success": true,
  "instance": "dev-os",
  "status": "connected",
  "message": "Instancia ja conectada"
}
```

### Status da instancia

```bash
curl http://localhost:3000/instances/dev-os/status \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret"
```

Resposta:

```json
{
  "success": true,
  "instance": "dev-os",
  "status": "connected",
  "lastConnectionAt": "2026-05-31T00:00:00.000Z"
}
```

Status possiveis:

- `idle`
- `starting`
- `qr`
- `connected`
- `disconnected`
- `error`

### Enviar texto

```bash
curl -X POST http://localhost:3000/instances/dev-os/send-text \
  -H "Content-Type: application/json" \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret" \
  -d '{
    "phone": "5566999999999",
    "message": "Teste de envio"
  }'
```

Resposta:

```json
{
  "success": true,
  "instance": "dev-os",
  "phone": "5566999999999",
  "type": "text",
  "message": "Mensagem enviada com sucesso"
}
```

### Enviar PDF por URL

```bash
curl -X POST http://localhost:3000/instances/dev-os/send-pdf \
  -H "Content-Type: application/json" \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret" \
  -d '{
    "phone": "5566999999999",
    "fileUrl": "https://exemplo.com/os-123.pdf",
    "fileName": "OS-123.pdf",
    "caption": "Segue a OS em PDF."
  }'
```

Resposta:

```json
{
  "success": true,
  "instance": "dev-os",
  "phone": "5566999999999",
  "type": "document",
  "fileName": "OS-123.pdf",
  "message": "PDF enviado com sucesso"
}
```

### Logout/desconectar

```bash
curl -X POST http://localhost:3000/instances/dev-os/logout \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret"
```

Resposta:

```json
{
  "success": true,
  "instance": "dev-os",
  "message": "Instancia desconectada"
}
```

## Modo mock

Para simular envios sem abrir conexao real com WhatsApp:

```env
MOCK_MODE=true
```

Com mock ativo, `send-text` e `send-pdf` retornam sucesso e registram logs no console. O envio de PDF nao baixa o arquivo e nenhuma mensagem real e enviada.

## Multiplas instancias

Use nomes diferentes na URL:

- `dev-os`
- `dev-marketplace`
- `teste-cliente`

Cada instancia fica com sua propria sessao:

```text
storage/sessions/dev-os
storage/sessions/dev-marketplace
storage/sessions/teste-cliente
```

## Problemas comuns

### QR Code expirou

Chame novamente:

```bash
curl -X POST http://localhost:3000/instances/dev-os/start \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret"
```

Depois consulte `/instances/dev-os/qrcode`.

### Instancia desconectada

Verifique o status:

```bash
curl http://localhost:3000/instances/dev-os/status \
  -H "X-App-Key: dev-key" \
  -H "X-App-Secret: dev-secret"
```

Se estiver `disconnected`, inicie novamente a instancia.

### Telefone invalido

Informe DDI + DDD + numero, por exemplo:

```text
5566999999999
```

Caracteres como espacos, parenteses e hifen sao removidos automaticamente.

### PDF inacessivel por URL

Garanta que a URL esteja publica para a API, retorne HTTP 200 e, quando possivel, envie `Content-Type: application/pdf`.
