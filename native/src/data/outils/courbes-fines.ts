// Les courbes d'une sortie SECONDE PAR SECONDE (un point par échantillon de la montre), sans moyenne ni lissage, pour les graphes synchronisés.
// Chaque point est placé le long de la sortie par la distance parcourue (0 = départ, 1 = arrivée) : un arrêt est un paquet de points au même endroit.
// Fonctions pures, sans écran ni réseau : tests dans tests/outils/courbes-fines.test.ts.

export interface CourbesFines {
  /** Nombre de points (un par échantillon). */
  n: number;
  /** Position de chaque point le long de la sortie, de 0 à 1, jamais décroissante : la distance parcourue, ou à défaut le rang du point. */
  f: number[];
  /** Vrai quand `f` est une distance (sinon c'est le rang du point, donc le temps). */
  parDistance: boolean;
  /** Secondes écoulées à chaque point, quand la montre les donne. */
  t?: number[];
  /** Vitesse en m/s. */
  vitesse?: number[];
  fc?: number[];
  altitude?: number[];
  cadence?: number[];
  watts?: number[];
}

const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * Une série complète : les valeurs absentes ou hors bornes (une perte du capteur) sont tracées en ligne droite entre leurs voisines valides.
 * Null si moins de 70 % des points ont une valeur : la mesure n'existe pas vraiment sur cette sortie.
 */
export function completerSerie(valeurs: readonly unknown[], valide: (v: number) => boolean, n: number): number[] | null {
  const sortie: (number | null)[] = new Array(n);
  let bons = 0;
  for (let i = 0; i < n; i++) {
    const v = valeurs[i];
    if (ok(v) && valide(v)) {
      sortie[i] = v;
      bons++;
    } else sortie[i] = null;
  }
  if (bons < n * 0.7) return null;
  let avant = -1;
  for (let i = 0; i < n; i++) {
    if (sortie[i] !== null) {
      avant = i;
      continue;
    }
    let apres = i + 1;
    while (apres < n && sortie[apres] === null) apres++;
    if (avant >= 0 && apres < n) {
      const [va, vb] = [sortie[avant] as number, sortie[apres] as number];
      for (let k = i; k < apres; k++) sortie[k] = va + ((vb - va) * (k - avant)) / (apres - avant);
    } else {
      const v = avant >= 0 ? (sortie[avant] as number) : (sortie[apres] as number);
      for (let k = i; k < (apres < n ? apres : n); k++) sortie[k] = v;
    }
    i = apres - 1;
  }
  return sortie as number[];
}

/** Les positions le long de la sortie : la distance cumulée rapportée à la distance totale (jamais décroissante), sinon le rang du point. */
export function positions(longueur: number, distance: readonly unknown[]): { f: number[]; parDistance: boolean } {
  const dmax = distance.length === longueur ? Math.max(0, ...distance.filter(ok)) : 0;
  if (!(dmax > 0)) return { f: Array.from({ length: longueur }, (_, i) => (longueur > 1 ? i / (longueur - 1) : 0)), parDistance: false };
  const f = new Array<number>(longueur);
  let courant = 0;
  for (let i = 0; i < longueur; i++) {
    const d = distance[i];
    if (ok(d)) courant = Math.max(courant, Math.min(1, d / dmax));
    f[i] = courant;
  }
  return { f, parDistance: true };
}

/** Les courbes seconde par seconde d'un `streams_gz` décodé : les flux sont fournis par `liste(type)` (comme dans courbes-sortie.ts). Null sans aucune courbe. */
export function courbesFinesDepuisListes(liste: (type: string) => unknown[]): CourbesFines | null {
  const types = ['distance', 'velocity_smooth', 'heartrate', 'altitude', 'cadence', 'watts', 'time'];
  const longueur = Math.max(...types.map((t) => liste(t).length));
  if (longueur < 20) return null;
  const { f, parDistance } = positions(longueur, liste('distance'));
  const fines: CourbesFines = { n: longueur, f, parDistance };
  const tempsBrut = liste('time');
  if (tempsBrut.length === longueur) {
    const t = completerSerie(tempsBrut, () => true, longueur);
    if (t) fines.t = t;
  }
  const vitesse = completerSerie(liste('velocity_smooth'), (v) => v >= 0, longueur);
  const fc = completerSerie(liste('heartrate'), (v) => v >= 30 && v <= 250, longueur);
  const altitude = completerSerie(liste('altitude'), () => true, longueur);
  const cadence = completerSerie(liste('cadence'), (v) => v >= 0, longueur);
  const watts = completerSerie(liste('watts'), (v) => v >= 0, longueur);
  if (vitesse) fines.vitesse = vitesse;
  if (fc) fines.fc = fc;
  if (altitude) fines.altitude = altitude;
  if (cadence) fines.cadence = cadence;
  if (watts) fines.watts = watts;
  return fines.vitesse || fines.fc || fines.altitude || fines.cadence || fines.watts ? fines : null;
}

/** Le premier indice dont la position est ≥ x (n si aucun). `f` est trié. */
export function premierIndice(f: readonly number[], x: number): number {
  let a = 0;
  let b = f.length;
  while (a < b) {
    const m = (a + b) >> 1;
    if (f[m] < x) a = m + 1;
    else b = m;
  }
  return a;
}

/** L'indice du point le plus proche de la position x. */
export function indiceLePlusProche(f: readonly number[], x: number): number {
  if (!f.length) return 0;
  const k = premierIndice(f, x);
  if (k <= 0) return 0;
  if (k >= f.length) return f.length - 1;
  return x - f[k - 1] <= f[k] - x ? k - 1 : k;
}

/**
 * Les points de la vue [de, a] (positions 0 à 1) : leurs indices de début et de fin, au moins deux points (un tracé a besoin de deux points).
 * `a` est exclusif au sens strict : on garde un point de chaque côté pour que la courbe aille jusqu'aux bords.
 */
export function fenetre(f: readonly number[], de: number, a: number): [number, number] {
  const n = f.length;
  if (n < 2) return [0, Math.max(0, n - 1)];
  let ia = Math.max(0, premierIndice(f, de) - 1);
  let ib = Math.min(n - 1, premierIndice(f, a));
  if (ib <= ia) ib = Math.min(n - 1, ia + 1);
  if (ib <= ia) ia = Math.max(0, ib - 1);
  return [ia, ib];
}

/**
 * Les indices à DESSINER entre `ia` et `ib` : tous quand il y en a peu ; sinon, pour chaque colonne de pixels, le premier, le plus bas, le plus haut et le dernier point
 * (dans l'ordre du temps). Aucune moyenne : les pics restent entiers et le tracé a la même allure que la courbe complète.
 */
export function indicesAdessiner(f: readonly number[], v: readonly number[], ia: number, ib: number, colonnes: number): number[] {
  const nb = ib - ia + 1;
  if (nb <= colonnes * 2 || colonnes < 1) return Array.from({ length: Math.max(0, nb) }, (_, k) => ia + k);
  const de = f[ia];
  const largeur = f[ib] - de || 1;
  const sortie: number[] = [];
  let colonne = -1;
  let premier = ia;
  let bas = ia;
  let haut = ia;
  let dernier = ia;
  const vider = () => {
    const ens = [...new Set([premier, bas, haut, dernier])].sort((x, y) => x - y);
    for (const k of ens) sortie.push(k);
  };
  for (let i = ia; i <= ib; i++) {
    const c = Math.min(colonnes - 1, Math.floor(((f[i] - de) / largeur) * colonnes));
    if (c !== colonne) {
      if (colonne >= 0) vider();
      colonne = c;
      premier = bas = haut = dernier = i;
    } else {
      if (v[i] < v[bas]) bas = i;
      if (v[i] > v[haut]) haut = i;
      dernier = i;
    }
  }
  vider();
  return sortie;
}

/** Un tracé en segments droits (aucun lissage) : « M x y L x y … ». */
export function cheminDroit(points: readonly (readonly [number, number])[]): string {
  let d = '';
  for (let k = 0; k < points.length; k++) {
    const [x, y] = points[k];
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

/** La plus petite portion qu'on peut afficher : 50 m (en fraction de la sortie), ou 1 % de la sortie sans distance. */
export const PORTION_MIN_M = 50;
export function portionMin(distanceKm: number | null): number {
  return distanceKm != null && distanceKm > 0 ? Math.min(1, PORTION_MIN_M / (distanceKm * 1000)) : 0.01;
}

/**
 * Des courbes « fines » construites à partir de courbes par tranches (quand une sortie n'a pas les flux point par point : démonstration, tests) :
 * un point par tranche, placé à égale distance. Le graphe dessine les mêmes choses dans les deux cas.
 */
export function finDepuisTranches(c: { n: number; vitesse?: number[]; fc?: number[]; altitude?: number[]; cadence?: number[]; watts?: number[] }): CourbesFines {
  return {
    n: c.n,
    f: Array.from({ length: c.n }, (_, i) => (c.n > 1 ? i / (c.n - 1) : 0)),
    parDistance: true,
    vitesse: c.vitesse,
    fc: c.fc,
    altitude: c.altitude,
    cadence: c.cadence,
    watts: c.watts,
  };
}

/**
 * Lissage léger pour la vue d'ensemble : moyenne glissante dont la largeur suit le zoom (≈ 1,5 point par pixel de chaque côté).
 * Dès qu'il y a moins d'un point par pixel (vue zoomée), rien n'est lissé : on voit les secondes brutes. Ne calcule que entre `ia` et `ib`.
 */
export function lisserSelonZoom(v: readonly number[], ia: number, ib: number, colonnes: number): readonly number[] {
  const ppp = (ib - ia + 1) / Math.max(1, colonnes);
  if (ppp < 1) return v;
  const h = Math.max(1, Math.round(ppp * 1.5));
  const sortie = v.slice() as number[];
  const de = Math.max(0, ia - h);
  const a = Math.min(v.length - 1, ib + h);
  const cumul = new Float64Array(a - de + 2);
  for (let k = de; k <= a; k++) cumul[k - de + 1] = cumul[k - de] + v[k];
  for (let k = ia; k <= ib; k++) {
    const x = Math.max(de, k - h);
    const y = Math.min(a, k + h);
    sortie[k] = (cumul[y - de + 1] - cumul[x - de]) / (y - x + 1);
  }
  return sortie;
}
