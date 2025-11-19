import { NextResponse } from "next/server";

// Heuristic analyzer focusing on French labor law and CCN 2190 topics
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const text = (body.contractText || "").toString();

  if (!text || text.trim().length < 50) {
    return NextResponse.json({ message: "Texte du contrat insuffisant" }, { status: 400 });
  }

  // Normalize diacritics for robust regex matching
  const norm = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .toLowerCase();

  const positives = [];
  const issues = [];
  const checklist = [];

  // Contract type
  const isCDI = /\bcdi\b/.test(norm);
  const isCDD = /\bcdd\b/.test(norm);
  const isTempsPlein = /(temps\s*plein|35\s*h|35h)/.test(norm);
  const isTempsPartiel = /(temps\s*partiel|\b\d{1,2}\s*h\b)/.test(norm) && !isTempsPlein;

  // Trial period
  const essaiMatch = norm.match(/periode d'?essai\s*:??\s*([0-9]+)\s*(jour|jours|semaine|semaines|mois)/);
  if (essaiMatch) {
    positives.push({
      title: "P?riode d'essai pr?cis?e",
      detail: `Dur?e indiqu?e: ${essaiMatch[1]} ${essaiMatch[2]}`,
    });
  } else {
    issues.push({
      title: "P?riode d'essai absente",
      detail: "Pr?ciser la dur?e et les modalit?s de renouvellement conform?ment au Code du travail.",
    });
  }

  // Renewal of trial period
  if (/renouvelable/.test(norm)) {
    checklist.push({
      title: "Renouvellement de l'essai",
      detail: "V?rifier que le renouvellement est pr?vu par la CCN 2190 et par un accord expr?s du salari? avant la fin de la p?riode initiale.",
    });
  }

  // Remuneration parsing
  const remunMatch = norm.match(/(remuneration|salaire)\s*(brut|net)?\s*(mensuelle|annuelle)?\s*:??\s*([0-9][0-9\s\.,]+)/);
  if (remunMatch) {
    positives.push({
      title: "R?mun?ration pr?cis?e",
      detail: `Montant indiqu?: ${remunMatch[4]} ? ${remunMatch[3] ? `(${remunMatch[3]})` : ""}`.trim(),
    });
    checklist.push({
      title: "Salaire minimum conventionnel",
      detail: "Comparer au minimum du coefficient/classification de la CCN 2190 (MAJ 06/07/2023).",
    });
  } else {
    issues.push({
      title: "R?mun?ration absente",
      detail: "Le salaire doit ?tre explicite (montant, p?riodicit?).",
    });
  }

  // Convention collective
  if (/(2190|missions locales|paio)/.test(norm)) {
    positives.push({
      title: "Convention collective mentionn?e",
      detail: "CCN Missions locales et PAIO (IDCC 2190) r?f?renc?e.",
    });
  } else {
    issues.push({
      title: "Convention collective non mentionn?e",
      detail: "Pr?ciser l'IDCC 2190 et l'intitul? de la CCN applicable.",
    });
  }

  // Classification / coefficient
  if (/(\bcoef\b|coefficient|classification|niveau|groupe)/.test(norm)) {
    positives.push({
      title: "Classification indiqu?e",
      detail: "Un niveau/groupe/coefficient est pr?cis?. V?rifier sa coh?rence avec le poste.",
    });
    checklist.push({
      title: "Coh?rence classification",
      detail: "S'assurer que le niveau/coefficient correspond aux missions et responsabilit?s r?elles (CCN 2190).",
    });
  } else {
    issues.push({
      title: "Classification absente",
      detail: "Indiquer le niveau/groupe et le coefficient conventionnel.",
    });
  }

  // Working time
  if (isTempsPlein) {
    positives.push({ title: "Dur?e du travail: temps plein", detail: "35h hebdomadaires mentionn?es." });
  }
  if (isTempsPartiel) {
    checklist.push({
      title: "Temps partiel",
      detail: "Pr?ciser la r?partition des horaires, les compl?ments d'heures et majorations (Code du travail).",
    });
  }
  if (!/(duree du travail|horaire|35\s*h|35h|temps\s*plein|temps\s*partiel)/.test(norm)) {
    issues.push({
      title: "Dur?e du travail non pr?cis?e",
      detail: "Indiquer la dur?e hebdomadaire/mensuelle et l'organisation des horaires.",
    });
  }

  // Paid leave & rest
  if (/conges payes|\bcp\b/.test(norm)) {
    positives.push({ title: "Cong?s pay?s mentionn?s", detail: "Droits aux cong?s appara?t dans le contrat." });
  } else {
    checklist.push({ title: "Cong?s pay?s", detail: "Rappeler le r?gime l?gal/conventionnel (2,5 j/mois acquis, etc.)." });
  }

  // Non-compete clause
  if (/non[-\s]?concurrence/.test(norm)) {
    checklist.push({
      title: "Clause de non-concurrence",
      detail: "V?rifier: limit?e (temps/espace), proportionn?e, indemnit? financi?re suffisante (jurisprudence).",
    });
  }

  // Mobility clause
  if (/mobilite/.test(norm)) {
    checklist.push({
      title: "Clause de mobilit?",
      detail: "V?rifier le p?rim?tre g?ographique, modalit?s de mise en ?uvre et d?lai de pr?venance.",
    });
  }

  // Probation renewal length limits (heuristic)
  if (essaiMatch) {
    const num = parseInt(essaiMatch[1], 10);
    const unit = essaiMatch[2].toLowerCase();
    const months = unit.startsWith("mois") ? num : unit.startsWith("semaine") ? num / 4 : unit.startsWith("jour") ? num / 30 : 0;
    if (months > 4) {
      issues.push({
        title: "P?riode d'essai potentiellement excessive",
        detail: "V?rifier les plafonds par cat?gorie et les dispositions de la CCN 2190.",
      });
    }
  }

  // Health insurance / pr?voyance
  if (/(mutuelle|complementaire sante|prevoyance)/.test(norm)) {
    positives.push({ title: "Protection sociale compl?mentaire", detail: "Mutuelle/pr?voyance mentionn?e." });
  } else {
    checklist.push({ title: "Mutuelle/pr?voyance", detail: "Rappeler l'adh?sion obligatoire et les garanties minimales conventionnelles." });
  }

  // Overtime / RTT
  if (/heures\s*supplementaires|\brtt\b/.test(norm)) {
    checklist.push({ title: "Heures suppl?mentaires/RTT", detail: "V?rifier majorations et contingent annuel selon CCN/accords." });
  }

  // Place of work
  if (/lieu de travail|affectation|site/.test(norm)) {
    positives.push({ title: "Lieu de travail pr?cis?", detail: "Affectation/lieu indiqu?." });
  } else {
    checklist.push({ title: "Lieu de travail", detail: "Indiquer le lieu principal et les d?placements ?ventuels." });
  }

  // CDD specificities
  if (isCDD) {
    if (!/(motif|remplacement|accroissement|usage|saisonnier)/.test(norm)) {
      issues.push({
        title: "CDD sans motif",
        detail: "Le motif pr?cis et l?gal du CDD doit ?tre indiqu? (article L1242-2).",
      });
    }
    if (!/(terme|date de fin|duree|echeance)/.test(norm)) {
      issues.push({ title: "CDD: terme non pr?cis?", detail: "Indiquer terme/dur?e et conditions de renouvellement." });
    }
  }

  // Reference to internal rules
  if (/reglement interieur/.test(norm)) {
    positives.push({ title: "R?f?rence au r?glement int?rieur", detail: "R?gles internes mentionn?es." });
  }

  return NextResponse.json({ positives, issues, checklist });
}
