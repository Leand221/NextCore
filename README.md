# NextCore PDV — Site de Vendas

Site oficial de vendas do **NextCore PDV** com:
- Página inicial apresentando as 12 telas reais do sistema e recursos.
- Página dedicada para **teste grátis de 15 dias** (`/teste`) com download direto, sem cadastro e sem chave.
- Página dedicada para **compra da licença vitalícia por R$ 49,99** (`/comprar`) integrada ao **Mercado Pago** (Pix QR Code e Checkout Pro).
- Liberação automática do link de download e chave vitalícia após confirmação do pagamento.
- Recuperação de licença por e-mail + número do pedido.

---

## Como implantar na Hostinger pelo GitHub

Este projeto possui backend **Node.js (Express)** para gerar cobranças e validar pagamentos/webhooks do Mercado Pago com segurança. Na Hostinger, utilize o recurso **Aplicativo Web Node.js** (planos Business/Cloud/VPS que suportam Node.js).

### 1. Enviar o projeto para o GitHub
Conecte este projeto ao seu repositório no GitHub (branch `main`).

### 2. Criar o aplicativo Node.js na Hostinger (hPanel)
1. Acesse o **hPanel → Sites → Adicionar site → Aplicativo Node.js** (ou **Deploy via GitHub** na sua VPS/Coolify/Easypanel).
2. Conecte seu repositório GitHub e selecione a branch `main`.
3. Configure os comandos:
   - **Versão do Node.js:** `20` ou `22` (LTS)
   - **Comando de build:** `npm run build`
   - **Comando de inicialização:** `npm start`
   - **Arquivo de entrada (se solicitado):** `server.js`

### 3. Configurar as variáveis de ambiente na Hostinger
Adicione as variáveis abaixo no painel de **Variáveis de Ambiente** do aplicativo (não envie chaves reais para o GitHub):

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `NODE_ENV` | Sim | `production` |
| `APP_URL` | Sim | URL pública do site (ex.: `https://seudominio.com.br`, sem barra no final) |
| `MERCADOPAGO_ACCESS_TOKEN` | Sim (para cobrança real) | Access Token de Produção do Mercado Pago |
| `MERCADOPAGO_WEBHOOK_SECRET` | Recomendado | Assinatura secreta do Webhook no painel do Mercado Pago |
| `INSTALLER_DOWNLOAD_URL` | Recomendado | Link HTTPS direto do instalador Windows (`.exe`) pago |
| `TRIAL_INSTALLER_DOWNLOAD_URL` | Opcional | Link HTTPS direto do instalador de teste de 15 dias (se vazio, usa `INSTALLER_DOWNLOAD_URL`) |
| `SUPPORT_EMAIL` | Opcional | E-mail de suporte exibido no rodapé e comprovante |
| `ADMIN_PASSCODE` | Recomendado | Senha da área privada de cadastros (`/admin`) |

> **Pasta `public/` na Hostinger:** qualquer arquivo enviado para a pasta `public/` no servidor (via Gerenciador de Arquivos, FTP ou GitHub) fica acessível diretamente em `https://seudominio.com.br/<nome-do-arquivo>`, sem precisar rodar um novo build. Arquivos privados (como o instalador pago `.exe`) devem ficar na pasta `installers/` ou em um link controlado via `INSTALLER_DOWNLOAD_URL`.
> **Dica para o instalador `.exe`:** o GitHub limita arquivos a 100 MB. Prefira hospedar o `.exe` externamente (ex.: Cloudflare R2, S3, subpasta estática ou link direto HTTPS) e preencher `INSTALLER_DOWNLOAD_URL` e `TRIAL_INSTALLER_DOWNLOAD_URL`. Se o arquivo for pequeno, você também pode colocar `NextCore-PDV-Setup.exe` e `NextCore-PDV-Teste-Setup.exe` dentro da pasta `installers/`.

### 4. Configurar o Webhook no Mercado Pago
No painel de desenvolvedores do Mercado Pago (**Suas integrações → Webhooks**):
- **URL de produção:** `https://seudominio.com.br/api/webhooks/mercadopago`
- **Eventos:** selecione **Pagamentos (`payment`)**
- Copie a assinatura secreta gerada e salve em `MERCADOPAGO_WEBHOOK_SECRET`.

### 5. Verificar funcionamento
Após o deploy, acesse:
- `https://seudominio.com.br/` — página principal
- `https://seudominio.com.br/teste` — página de download do teste 15 dias
- `https://seudominio.com.br/comprar` — checkout Mercado Pago
- `https://seudominio.com.br/api/health` — deve responder `{"status":"ok"}`

---

## Desenvolvimento local

```bash
npm install
npm run dev
```

Para testar o build de produção localmente:

```bash
npm run build
npm start
```
