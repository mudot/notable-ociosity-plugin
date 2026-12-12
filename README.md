# Plugin Ociosidade para Notable Tasks

Interface independente em Vite + React para processar relatórios de estacionamento `.xlsx`. O processamento, a autenticação, o histórico e o armazenamento ficam no backend do Notable Tasks; esta aplicação não recebe nem guarda a chave de sessão do utilizador.

## Desenvolvimento local

```bash
npm install
npm run dev
```

Abra a página dentro do iframe do Notable Tasks, com o SDK e o `pluginToken` fornecidos pelo renderizador. A abertura isolada serve para visualizar a interface, mas as operações seguras do SDK só funcionam dentro do app.

## Processamento automático

Selecione um arquivo Excel e clique em **Processar relatório**. O backend lê as datas dos registros na coluna B desde a linha 10 e encerra a leitura no primeiro B vazio. Isso define o tipo e o período do relatório. Um único dia, inclusive quando a mesma data aparece nos horários inicial e final, é salvo como relatório diário. Um intervalo com datas diferentes no cabeçalho identifica um pedido de compilação. A data de emissão na linha 4 é usada como alternativa quando o arquivo não tem linhas de dados.

Para gerar um compilado, envie um Excel com o período desejado no cabeçalho. O backend procura os relatórios diários da sua conta desde o primeiro dia daquele mês até a data final do período. Se faltar algum dia, a interface informa as datas ausentes antes de criar o arquivo. O compilado usa o cabeçalho e as mesclagens do primeiro dia, concatena as linhas de dados e recalcula os totais; os registros diários permanecem inalterados.

## Build e publicação

```bash
npm run build
```

Publique o conteúdo de `dist/` em Vercel, Netlify ou GitHub Pages, sempre em HTTPS. No servidor do Notable Tasks, configure `OCIOSITY_PLUGIN_URL` com a URL pública final, por exemplo `https://ociosidade.empresa.example/`. O ID do plugin no Marketplace é `ociosity`.

O SDK é carregado de `https://notable-tasks.onrender.com/plugin-sdk.js`. Se a instalação do Notable Tasks usar outro domínio, atualize o `script src` em `index.html` para o domínio que serve o SDK oficial.

## Integração pelo SDK

A página usa as funções do SDK disponibilizadas pela bridge autenticada:

```js
const reports = await NotableTasks.getOciosityReports();
const result = await NotableTasks.processOciosityReport(file);
const download = await NotableTasks.downloadOciosityReport(result.id);
```

O JWT nunca é disponibilizado ao iframe. O Notable Tasks valida o token e a origem do iframe e encaminha o upload para `/api/ociosity/process` com a sessão autenticada do utilizador. O backend exige o bucket privado `OCIOSITY_STORAGE_BUCKET`; não reutilize o bucket de anexos. Os uploads estão limitados a 20 MB.
