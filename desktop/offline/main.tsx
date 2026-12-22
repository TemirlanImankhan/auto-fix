import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { diagnose, type DiagnosisResult } from "@/lib/ml/engine";
import { BRANDS, SYMPTOMS, type DiagnosisInput } from "@/lib/ml/taxonomy";
import { scanElm327 } from "@/lib/ml/elm327";
import "./style.css";

type Report = { id: string; createdAt: string; input: DiagnosisInput };

declare global {
  interface Window {
    autoFixDesktop?: {
      listOfflineDiagnoses(): Promise<Report[]>;
      saveOfflineDiagnosis(report: Report): Promise<void>;
      removeOfflineDiagnoses(ids: string[]): Promise<void>;
    };
  }
}

const emptyInput = (): DiagnosisInput => ({
  brand: "Toyota", model: "", year: new Date().getFullYear(), mileage: 0, engineType: "petrol",
  startingProblem: false, vibration: false, noise: false, overheating: false, checkEngine: false,
  brakeProblem: false, fuelHigh: false, lossPower: false, roughIdle: false, stalling: false,
  exhaustSmoke: false, oilLeak: false, coolantLeak: false, batteryWarning: false,
  oilPressureWarning: false, fuelSmell: false, brakeWarning: false, obdCodes: [],
});

function App() {
  const [input, setInput] = useState<DiagnosisInput>(emptyInput);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [history, setHistory] = useState<Report[]>([]);
  const [obdText, setObdText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void window.autoFixDesktop?.listOfflineDiagnoses().then(setHistory).catch(() => setHistory([]));
  }, []);

  const update = (patch: Partial<DiagnosisInput>) => setInput((value) => ({ ...value, ...patch }));
  const runDiagnosis = async () => {
    setError("");
    setBusy(true);
    try {
      const nextInput = { ...input, obdCodes: obdText.trim().split(/[\s,;]+/).filter(Boolean).slice(0, 10) };
      const report: Report = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), input: nextInput };
      const nextResult = diagnose(nextInput);
      setResult(nextResult);
      await window.autoFixDesktop?.saveOfflineDiagnosis(report);
      setHistory(await window.autoFixDesktop?.listOfflineDiagnoses() ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось выполнить диагностику.");
    } finally {
      setBusy(false);
    }
  };
  const scan = async () => {
    setError("");
    setBusy(true);
    try {
      const codes = await scanElm327();
      setObdText(codes.join(" "));
      if (codes.length > 0) update({ checkEngine: true, obdCodes: codes });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось прочитать адаптер.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", padding: 24 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div><b style={{ color: "#c6f36b" }}>AutoFix</b><div style={{ color: "#9baaa2", fontSize: 13 }}>Офлайн-режим и OBD-II</div></div>
        <span style={{ color: "#9baaa2", fontSize: 12 }}>Работает без интернет-соединения</span>
      </header>
      <section style={{ display: "grid", gridTemplateColumns: "minmax(280px, .9fr) minmax(340px, 1.1fr)", gap: 16 }}>
        <div style={{ border: "1px solid #2b3934", borderRadius: 16, padding: 18, background: "#111a18" }}>
          <h2 style={{ marginTop: 0 }}>Автомобиль</h2>
          <label>Марка<select value={input.brand} onChange={(e) => update({ brand: e.target.value })} style={{ width: "100%", marginTop: 6, padding: 10, background: "#0b1110", color: "#f1f5eb", border: "1px solid #2b3934", borderRadius: 8 }}>{BRANDS.map((brand) => <option key={brand}>{brand}</option>)}</select></label>
          <label style={{ display: "block", marginTop: 12 }}>Модель<input value={input.model} onChange={(e) => update({ model: e.target.value })} style={{ width: "100%", marginTop: 6, padding: 10, background: "#0b1110", color: "#f1f5eb", border: "1px solid #2b3934", borderRadius: 8 }} /></label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
            <label>Год<input type="number" value={input.year} onChange={(e) => update({ year: Number(e.target.value) })} style={{ width: "100%", marginTop: 6, padding: 10, background: "#0b1110", color: "#f1f5eb", border: "1px solid #2b3934", borderRadius: 8 }} /></label>
            <label>Пробег<input type="number" value={input.mileage} onChange={(e) => update({ mileage: Number(e.target.value) })} style={{ width: "100%", marginTop: 6, padding: 10, background: "#0b1110", color: "#f1f5eb", border: "1px solid #2b3934", borderRadius: 8 }} /></label>
          </div>
          <h3>Симптомы</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {SYMPTOMS.map((symptom) => <label key={symptom.id} style={{ fontSize: 13 }}><input type="checkbox" checked={input[symptom.id]} onChange={(e) => update({ [symptom.id]: e.target.checked })} /> {symptom.label}</label>)}
          </div>
        </div>
        <div style={{ border: "1px solid #2b3934", borderRadius: 16, padding: 18, background: "#111a18" }}>
          <h2 style={{ marginTop: 0 }}>OBD-II и результат</h2>
          <label>Коды ELM327 или DTC<input value={obdText} onChange={(e) => setObdText(e.target.value)} placeholder="P0301 P0171" style={{ width: "100%", marginTop: 6, padding: 10, background: "#0b1110", color: "#f1f5eb", border: "1px solid #2b3934", borderRadius: 8 }} /></label>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button disabled={busy} onClick={scan} style={{ padding: "10px 14px", border: "1px solid #c6f36b", background: "transparent", color: "#c6f36b", borderRadius: 8 }}>Считать через USB</button>
            <button disabled={busy || !input.model.trim()} onClick={runDiagnosis} style={{ padding: "10px 14px", border: 0, background: "#c6f36b", color: "#11180d", borderRadius: 8, fontWeight: 700 }}>Проверить офлайн</button>
          </div>
          {error && <p role="alert" style={{ color: "#ff806e" }}>{error}</p>}
          {result && <section style={{ marginTop: 16, borderTop: "1px solid #2b3934", paddingTop: 12 }}>
            <h3>{result.winner.label}</h3>
            <p style={{ color: "#c2cec7" }}>{result.winner.recommendation}</p>
            <ol>{result.ranking.slice(0, 4).map((item) => <li key={item.id}>{item.label}: {Math.round(item.probability * 100)}%</li>)}</ol>
          </section>}
        </div>
      </section>
      <section style={{ marginTop: 16, border: "1px solid #2b3934", borderRadius: 16, padding: 18, background: "#111a18" }}>
        <h2 style={{ marginTop: 0 }}>Локальная история ({history.length})</h2>
        {history.length === 0 ? <p style={{ color: "#9baaa2" }}>Отчёты появятся после первой офлайн-проверки.</p> : history.slice(0, 20).map((report) => <div key={report.id} style={{ borderTop: "1px solid #2b3934", padding: "10px 0" }}><b>{report.input.brand} {report.input.model}</b> · {new Date(report.createdAt).toLocaleString()} · <span style={{ color: "#9baaa2" }}>ожидает синхронизации</span></div>)}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
