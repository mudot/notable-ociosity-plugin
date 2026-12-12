import React from "react";
import { createRoot } from "react-dom/client";
import { CheckCircle2, Download, FileSpreadsheet, History, LoaderCircle, ShieldCheck, UploadCloud } from "lucide-react";
import "./style.css";

type OciosityReport = { id: string; filename: string; type: "daily" | "compiled"; periodStart: string; periodEnd: string; createdAt: string };
type ProcessedReport = OciosityReport & { downloadUrl: string; lastDataRow: number };
type OciositySdk = {
  processOciosityReport(file: File): Promise<ProcessedReport>;
  getOciosityReports(): Promise<OciosityReport[]>;
  downloadOciosityReport(reportId: string): Promise<{ url: string; filename: string }>;
};
declare global { interface Window { NotableTasks?: OciositySdk } }

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function App() {
  const [file, setFile] = React.useState<File | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState("");
  const [latest, setLatest] = React.useState<ProcessedReport | null>(null);
  const [reports, setReports] = React.useState<OciosityReport[]>([]);
  const sdk = window.NotableTasks;

  const refreshHistory = React.useCallback(async () => {
    if (!window.NotableTasks) return;
    try { setReports(await window.NotableTasks.getOciosityReports()); } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível carregar o histórico."); }
  }, []);
  React.useEffect(() => { void refreshHistory(); }, [refreshHistory]);

  async function processReport(event: React.FormEvent) {
    event.preventDefault();
    setError(""); setMessage(""); setLatest(null);
    if (!sdk) { setError("Abra esta página a partir do plugin Ociosidade instalado no Notable Tasks para ativar a ligação segura."); return; }
    if (!file) { setError("Selecione o relatório Excel que pretende processar."); return; }
    setBusy(true); setMessage("A ler o cabeçalho e a validar o ficheiro…");
    try {
      const result = await sdk.processOciosityReport(file);
      setLatest(result);
      const period = result.type === "daily"
        ? formatDate(result.periodStart)
        : `${formatDate(result.periodStart)} à ${formatDate(result.periodEnd)}`;
      setMessage(result.type === "daily"
        ? `Relatório diário de ${period} guardado e processado até à linha ${result.lastDataRow}.`
        : `Compilado de ${period} gerado com os relatórios diários guardados, até à linha ${result.lastDataRow}.`);
      await refreshHistory();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível processar este relatório."); }
    finally { setBusy(false); }
  }

  async function download(reportId: string) {
    setError("");
    try {
      if (!window.NotableTasks) throw new Error("O SDK do Notable Tasks não está disponível.");
      const result = await window.NotableTasks.downloadOciosityReport(reportId);
      const anchor = document.createElement("a"); anchor.href = result.url; anchor.download = result.filename; anchor.rel = "noopener"; anchor.click();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível descarregar o relatório."); }
  }

  return <main className="app-shell">
    <header className="topbar"><div className="brand-mark"><FileSpreadsheet size={22}/></div><div><span className="eyebrow">NOTABLE TASKS · PLUGIN CORPORATIVO</span><h1>Ociosidade</h1></div><span className="secure-pill"><ShieldCheck size={15}/> Armazenamento privado</span></header>
    <section className="hero"><div className="hero-copy"><span className="eyebrow">PROCESSAMENTO DE RELATÓRIOS</span><h2>Transforme o Excel bruto<br/>num relatório pronto.</h2><p>O tipo e as datas são lidos do cabeçalho. Os compilados juntam os relatórios diários guardados, sem repetir totais.</p></div><div className="hero-art"><FileSpreadsheet size={62}/><span> XLSX</span></div></section>
    <div className="content-grid">
      <section className="panel upload-panel"><div className="section-title"><div className="title-icon"><UploadCloud size={19}/></div><div><h3>Novo processamento</h3><p>Selecione o Excel; o plugin identifica o tipo e o período.</p></div></div>
        <form onSubmit={processReport}>
          <p className="auto-detect-note">Envie um relatório diário para guardar o dia. Para gerar um compilado, envie um Excel cujo cabeçalho contenha o período; os dias em falta serão indicados antes da geração.</p>
          <label className="dropzone" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); setFile(event.dataTransfer.files?.[0] ?? null); }}><input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={event => setFile(event.target.files?.[0] ?? null)}/><UploadCloud size={25}/><strong>{file ? file.name : "Arraste um Excel ou clique para selecionar"}</strong><small>Formato .xlsx · Máximo 20 MB · Data detetada no cabeçalho</small></label>
          {error && <div className="alert error" role="alert">{error}</div>}
          {message && <div className="alert success" role="status"><CheckCircle2 size={17}/><span>{message}</span></div>}
          {busy && <div className="progress-row"><div className="progress-track"><span/></div><span>A processar…</span></div>}
          <button className="primary-button" type="submit" disabled={busy || !file}>{busy ? <><LoaderCircle className="spin" size={18}/>A processar…</> : <><FileSpreadsheet size={18}/>Processar relatório</>}</button>
          {latest && <a className="download-button" href={latest.downloadUrl} download={latest.filename}><Download size={17}/>Baixar relatório processado</a>}
        </form>
      </section>
      <section className="panel history-panel"><div className="section-title"><div className="title-icon history-icon"><History size={19}/></div><div><h3>Relatórios processados</h3><p>Os ficheiros são privados e pertencem à sua conta.</p></div><button className="refresh" onClick={() => void refreshHistory()} title="Atualizar histórico">↻</button></div>
        {reports.length === 0 ? <div className="empty"><div><History size={23}/></div><strong>Ainda sem relatórios</strong><p>Quando processar um ficheiro, poderá voltar a descarregá-lo aqui.</p></div> : <ul className="report-list">{reports.map(report => <li key={report.id}><div className="report-icon"><FileSpreadsheet size={19}/></div><div className="report-info"><strong>{report.filename}</strong><span>{report.type === "daily" ? "Diário" : "Compilado"} · {new Date(report.createdAt).toLocaleDateString("pt-BR")}</span></div><button className="icon-button" title="Descarregar" onClick={() => void download(report.id)}><Download size={17}/></button></li>)}</ul>}
        <footer className="privacy-note"><ShieldCheck size={15}/> Relatórios visíveis apenas para si. Ligações de download expiram após 5 minutos.</footer>
      </section>
    </div>
    {!sdk && <p className="standalone-note">Para utilizar as funcionalidades, instale e abra este plugin dentro do Notable Tasks.</p>}
  </main>;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
