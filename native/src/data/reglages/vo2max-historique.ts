// La VO2max saisie dans le profil (course, vélo) n'existait qu'en valeur actuelle : on garde maintenant chaque changement avec sa date (table health_metrics).
const CLES: Record<string, string> = { vo2max_run: 'vo2max_course', vo2max_bike: 'vo2max_velo' };
const nombre = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(',', '.')) : NaN;
  return Number.isFinite(n) && n >= 20 && n <= 95 ? Math.round(n * 10) / 10 : null;
};

/** Les VO2max à dater : celles dont la valeur a changé entre les extras d'avant et ceux d'après l'enregistrement (une valeur effacée ou hors plage n'est pas gardée). */
export function vo2maxAEnregistrer(avant: Record<string, unknown> | null | undefined, apres: Record<string, unknown> | null | undefined): { metric: string; valeur: number }[] {
  const suite: { metric: string; valeur: number }[] = [];
  for (const [cle, metric] of Object.entries(CLES)) {
    const nouvelle = nombre(apres?.[cle]);
    if (nouvelle != null && nouvelle !== nombre(avant?.[cle])) suite.push({ metric, valeur: nouvelle });
  }
  return suite;
}
