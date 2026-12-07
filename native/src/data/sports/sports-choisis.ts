// Les sports choisis par l'utilisateur (onboarding et Préférences) : fonctions pures, sans réseau.
// Stockage : colonne `sports` de user_preferences (tableau JSON de clés de lib/sports.js). `null` = jamais demandé.

/** Les quatre sports qui ont leurs widgets et leurs onglets sur l'accueil. */
export const SPORTS_PRINCIPAUX: string[] = ['course', 'velo', 'natation', 'muscu'];

/** Les autres sports de performance : ils ont leur pastille de couleur et leurs séances, sans widgets dédiés. */
export const SPORTS_AUTRES: string[] = ['autre'];

/** Tout ce qu'on peut cocher, dans l'ordre de l'écran. */
export const SPORTS_A_CHOISIR: string[] = [...SPORTS_PRINCIPAUX, ...SPORTS_AUTRES];

/** Les sports rangés par thème pour l'écran de choix (chaque sport proposé apparaît dans un seul groupe). */
export const GROUPES_SPORTS: { titre: string; sports: string[] }[] = [
  { titre: 'Course', sports: ['course'] },
  { titre: 'Vélo', sports: ['velo'] },
  { titre: 'Eau', sports: ['natation'] },
  { titre: 'Force', sports: ['muscu'] },
  { titre: 'Autres', sports: ['autre'] },
];

/** Les sports qui avaient leur propre case avant l'onglet « Autres ». */
const ANCIENS_SPORTS = ['ski', 'rando', 'combat', 'escalade', 'aviron', 'pagaie', 'athletisme', 'hyrox'];

/**
 * Nettoie une liste venue du stockage : on ne garde que des clés connues, une seule fois chacune, DANS L'ORDRE DE L'UTILISATEUR
 * (c'est l'ordre d'affichage des pastilles, réglable dans Paramètres › Préférences).
 * Renvoie null si ce n'est pas un tableau (= « jamais demandé »).
 */
export function nettoyerSports(brut: unknown): string[] | null {
  if (!Array.isArray(brut)) return null;
  const connus = new Set(SPORTS_A_CHOISIR);
  const vus = new Set<string>();
  const liste: string[] = [];
  // Triathlon et Duathlon n'existent plus comme sports : un ancien choix enregistré devient ses disciplines (on filtre en cochant plusieurs sports)
  const aplati = brut.flatMap((b) => (b === 'triathlon' ? ['natation', 'velo', 'course'] : b === 'duathlon' ? ['velo', 'course'] : [b]));
  for (const brutS of aplati) {
    // Les anciens sports (ski, randonnée, combat…) sont maintenant dans « Autres » : un ancien choix enregistré n'est pas perdu
    const s = typeof brutS === 'string' && ANCIENS_SPORTS.includes(brutS) ? 'autre' : brutS;
    if (typeof s === 'string' && connus.has(s) && !vus.has(s)) {
      vus.add(s);
      liste.push(s);
    }
  }
  return liste;
}

/**
 * Les sports à montrer COCHÉS : ceux que l'utilisateur a choisis (dans son ordre), plus les sports principaux que ses données
 * font déjà apparaître dans la barre (muscu, Hyrox… révélés par ses séances) même s'il ne les a jamais cochés.
 * Sans cette règle commune, un sport visible dans la barre pourrait apparaître décoché dans Préférences.
 */
export function sportsCoches(liste: string[] | null | undefined, familles: string[] | null | undefined): string[] {
  const base = Array.isArray(liste) ? liste : [];
  const revelesParLesDonnees = SPORTS_PRINCIPAUX.filter((s) => (familles || []).includes(s) && !base.includes(s));
  return [...base, ...revelesParLesDonnees];
}

/**
 * Faut-il proposer l'onboarding ? Seulement à un vrai compte neuf : sports jamais demandés ET aucune donnée (séance, force, Hyrox).
 * Un compte qui a déjà des données n'est jamais dérangé ; il peut changer ses sports dans Préférences.
 */
export function onboardingNecessaire({
  sportsEnregistres = null,
  nbSeances = 0,
  aForce = false,
  aHyrox = false,
}: { sportsEnregistres?: string[] | null; nbSeances?: number; aForce?: boolean; aHyrox?: boolean } = {}): boolean {
  return sportsEnregistres === null && nbSeances === 0 && !aForce && !aHyrox;
}

/**
 * Les pastilles de la barre, dans l'ordre d'affichage : d'abord les sports choisis (dans l'ordre de l'utilisateur),
 * puis ceux que ses données révèlent sans qu'il les ait cochés (« Autres » compte comme un sport).
 */
export function fusionnerFamilles(deDonnees: string[] = [], choisis: string[] | null = []): string[] {
  const f = new Set<string>();
  // Chaque sport choisi a sa pastille
  for (const s of choisis || []) f.add(s);
  for (const famille of deDonnees || []) f.add(famille);
  return [...f];
}

/**
 * La liste après avoir touché un sport (coché ↔ décoché). On ne peut pas décocher le dernier : renvoie null dans ce cas
 * (sinon la barre retomberait sur les sports que les séances révèlent, ce qui surprend).
 */
export function basculerSport(liste: string[], cle: string): string[] | null {
  if (!liste.includes(cle)) return [...liste, cle];
  return liste.length > 1 ? liste.filter((s) => s !== cle) : null;
}

/**
 * Les sports de la barre du haut (le filtre) : ceux que l'utilisateur a choisis, dans son ordre. Un sport décoché sort du filtre tout de suite.
 * Sans choix (jamais demandé, ou « continuer sans choisir »), la barre propose tous les sports. Les séances d'un sport non choisi restent dans « Tous ».
 */
export function famillesDuFiltre(choisis: unknown, tous: readonly string[] = SPORTS_A_CHOISIR): string[] {
  const liste = nettoyerSports(choisis);
  if (!liste || !liste.length) return [...tous];
  return liste.filter((s) => tous.includes(s));
}
