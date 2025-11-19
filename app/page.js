"use client";

import { useState } from "react";

export default function Page() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function handleAnalyze(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contractText: text }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({ message: "Erreur serveur" }));
        throw new Error(data.message || "Erreur serveur");
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <section style={{ background: "#0f1530", border: "1px solid #1f2a44", borderRadius: 12, padding: 20 }}>
        <h2 style={{ marginTop: 0, fontSize: 18 }}>Analysez un contrat selon la CCN 2190</h2>
        <p style={{ marginTop: 8, color: "#a6b3c7", fontSize: 14 }}>
          Collez le texte int?gral du contrat ci-dessous. L'outil d?tecte des points cl?s du droit fran?ais et de la Convention collective nationale des missions locales et PAIO (IDCC 2190, MAJ 06/07/2023).
        </p>
        <form onSubmit={handleAnalyze}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Collez ici le contrat ? analyser (CDI/CDD, p?riode d'essai, r?mun?ration, classification, temps de travail, clauses sp?cifiques, etc.)"
            rows={14}
            style={{ width: "100%", resize: "vertical", background: "#0b1020", color: "#e8ecf3", border: "1px solid #23314f", borderRadius: 10, padding: 12, fontSize: 14 }}
            required
          />
          <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
            <button type="submit" disabled={loading} style={{ background: "#4f7cff", color: "white", border: "none", borderRadius: 8, padding: "10px 14px", cursor: "pointer" }}>
              {loading ? "Analyse en cours?" : "Analyser"}
            </button>
            <button type="button" onClick={() => setText(sample)} style={{ background: "#23314f", color: "#e8ecf3", border: "none", borderRadius: 8, padding: "10px 14px", cursor: "pointer" }}>
              Coller un exemple
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div style={{ marginTop: 16, color: "#ffb4b4" }}>{error}</div>
      )}

      {result && (
        <section style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ background: "#0f1530", border: "1px solid #1f2a44", borderRadius: 12, padding: 16 }}>
            <h3 style={{ marginTop: 0, fontSize: 16 }}>Points positifs</h3>
            <ul style={{ marginTop: 8, paddingLeft: 18 }}>
              {result.positives.length === 0 && <li>Aucun point positif d?tect? automatiquement.</li>}
              {result.positives.map((p, i) => (
                <li key={i} style={{ marginBottom: 6 }}>
                  <div style={{ fontWeight: 600 }}>{p.title}</div>
                  <div style={{ color: "#a6b3c7", fontSize: 13 }}>{p.detail}</div>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ background: "#0f1530", border: "1px solid #1f2a44", borderRadius: 12, padding: 16 }}>
            <h3 style={{ marginTop: 0, fontSize: 16 }}>Incoh?rences / Risques</h3>
            <ul style={{ marginTop: 8, paddingLeft: 18 }}>
              {result.issues.length === 0 && <li>Aucune incoh?rence d?tect?e automatiquement.</li>}
              {result.issues.map((p, i) => (
                <li key={i} style={{ marginBottom: 6 }}>
                  <div style={{ fontWeight: 600 }}>{p.title}</div>
                  <div style={{ color: "#ffb4b4", fontSize: 13 }}>{p.detail}</div>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ gridColumn: "1 / -1", background: "#0f1530", border: "1px solid #1f2a44", borderRadius: 12, padding: 16 }}>
            <h3 style={{ marginTop: 0, fontSize: 16 }}>V?rifications sugg?r?es</h3>
            <ul style={{ marginTop: 8, paddingLeft: 18 }}>
              {result.checklist.map((p, i) => (
                <li key={i} style={{ marginBottom: 6 }}>
                  <div style={{ fontWeight: 600 }}>{p.title}</div>
                  <div style={{ color: "#a6b3c7", fontSize: 13 }}>{p.detail}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}

const sample = `
CDI ? temps plein 35h hebdomadaires.
P?riode d'essai: 2 mois, renouvelable une fois.
R?mun?ration brute mensuelle: 2 200 ?.
Convention applicable: CCN Missions Locales et PAIO (IDCC 2190).
Poste: Conseiller(?re) en insertion.
Classification: Niveau 3, Coefficient 220.
Lieu de travail: Paris.
Pr?voyance et mutuelle: selon usages conventionnels.
Dur?e du travail: du lundi au vendredi, horaires 9h-17h avec pause d?jeuner.
Repos hebdomadaire le dimanche.
Clause de mobilit?: interventions possibles en ?le-de-France.
Non-concurrence: 6 mois, indemnit? pr?vue de 30% de la r?mun?ration brute.
Confidentialit?: clause standard.
`;
