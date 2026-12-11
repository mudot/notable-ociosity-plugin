# Plugin Ociosidade para Notable Tasks

Interface independente em Vite + React para processar relatórios de estacionamento `.xlsx`. O processamento, a autenticação, o histórico e o armazenamento permanecem no backend do Notable Tasks; esta aplicação nunca recebe nem guarda a chave de sessão do utilizador.

## Desenvolvimento local

```bash
npm install
npm run dev
```

A aplicação deve ser carregada dentro do iframe do Notable Tasks, com o SDK e o `pluginToken` fornecidos pelo renderizador. Abrir a página isoladamente permite ver a interface, mas as chamadas seguras do SDK só funcionam dentro do app.

## Build e publicação

```bash
npm run build
```

Publique o conteúdo de `dist/` em Vercel, Netlify ou GitHub Pages, sempre em HTTPS. No servidor do Notable Tasks, configure `OCIOSITY_PLUGIN_URL` com a URL pública final, por exemplo `https://ociosidade.empresa.example/`. O ID do plugin no Marketplace é `ociosity`.

O SDK é carregado de `https://notable-tasks.onrender.com/plugin-sdk.js`. Se a instalação do Notable Tasks usar outro domínio, actualize o `script src` em `index.html` para o domínio que serve o SDK oficial.

## Integração pelo SDK

A página usa apenas as funções específicas do plugin disponibilizadas pela bridge autenticada:

```js
const reports = await NotableTasks.getOciosityReports();
const result = await NotableTasks.processOciosityReport(file, {
  type: "daily", // ou "compiled"
  periodStart: "2026-11-19",
  periodEnd: "2026-11-19"
});
const download = await NotableTasks.downloadOciosityReport(result.id);
```

O JWT nunca é disponibilizado ao iframe. O Notable Tasks valida o token/origem do iframe e encaminha o upload para `/api/ociosity/process` com a sessão autenticada do utilizador. O serviço servidor exige o bucket privado `OCIOSITY_STORAGE_BUCKET`; não reutilize o bucket de anexos. Limite do ficheiro: 20 MB.
