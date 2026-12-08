import { courbesFinesDepuisListes, type CourbesFines } from './courbes-fines.ts';
import { decoderStreams, valeursDuFlux } from './trace-sortie.ts';

// Les courbes d'une sortie (vitesse, cœur, altitude, cadence, puissance) en fonction de la distance, prêtes à dessiner : une valeur par tranche de distance, toutes alignées.
// Viennent des flux stockés (activities.streams_gz). Fonctions pures : aucun écran, aucun réseau.
/** Les flux point par point (sans regroupement par distance), pour le temps passé par zone. NaN = valeur manquante. */
export interface FluxBruts {
  /** Secondes écoulées à chaque point. */
  temps?: number[];
  fc?: number[];
  watts?: number[];
  /** Vitesse en m/s. */
  vitesse?: number[];
  /** Altitude en mètres (pour le ski : dénivelé descendu, descentes). */
  altitude?: number[];
  /** Distance cumulée en mètres (vitesse moyenne d'une descente de ski). */
  distance?: number[];
}

export interface CourbesSortie {
  /** Les flux point par point, quand ils existent. */
  brut?: FluxBruts;
  /** Les mêmes courbes seconde par seconde, sans moyenne : ce que dessinent les graphes synchronisés (les courbes ci-dessous, par tranche de distance, servent aux autres écrans). */
  fin?: CourbesFines;
  /** Nombre de points de chaque courbe. */
  n: number;
  /** Distance totale (km) lue dans les flux, ou null sans flux de distance (l'axe est alors celui de la distance de la sortie). */
  km: number | null;
  /** Vitesse en m/s : l'allure s'en déduit (1000 / v). */
  vitesse?: number[];
  fc?: number[];
  altitude?: number[];
  cadence?: number[];
  watts?: number[];
}

const N = 120;
const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Moyenne par tranche (distance égale, ou durée égale sans distance), les tranches vides prenant la valeur voisine. Null si moins de 70 % des tranches ont une valeur. */
export function moyennesParTranche(valeurs: unknown[], tranche: number[], n: number, valide: (v: number) => boolean): number[] | null {
  const somme = new Array<number>(n).fill(0);
  const compte = new Array<number>(n).fill(0);
  valeurs.forEach((v, i) => {
    if (ok(v) && valide(v) && tranche[i] >= 0 && tranche[i] < n) {
      somme[tranche[i]] += v;
      compte[tranche[i]]++;
    }
  });
  const sortie: (number | null)[] = somme.map((s, k) => (compte[k] ? s / compte[k] : null));
  if (sortie.filter((v) => v !== null).length < n * 0.7) return null;
  // Une tranche vide (la montre n'a presque rien enregistré, par exemple dans une remontée mécanique) est tracée en ligne droite entre ses voisines : recopier la voisine dessinerait un plateau
  for (let k = 0; k < n; k++) {
    if (sortie[k] !== null) continue;
    let avant = k - 1;
    while (avant >= 0 && sortie[avant] === null) avant--;
    let apres = k + 1;
    while (apres < n && sortie[apres] === null) apres++;
    if (avant >= 0 && apres < n) {
      const [va, vb] = [sortie[avant] as number, sortie[apres] as number];
      sortie[k] = va + ((vb - va) * (k - avant)) / (apres - avant);
    } else sortie[k] = avant >= 0 ? sortie[avant] : sortie[apres];
  }
  return sortie as number[];
}

/** Les courbes d'un `streams_gz`. Null sans aucune courbe exploitable. */
export function courbesDepuisStreams(base64: string | null | undefined, n = N): CourbesSortie | null {
  return courbesDepuisFlux(decoderStreams(base64), n);
}

/** Les courbes de flux déjà décodés (ceux de `streams_gz`, ou la réponse de la fonction strava-trace) : { type: { data } } ou [{ type, data }]. */
export function courbesDepuisFlux(flux: unknown, n = N): CourbesSortie | null {
  if (!flux) return null;
  const liste = (type: string): unknown[] => {
    const v = valeursDuFlux(flux, type);
    return Array.isArray(v) ? v : [];
  };
  const dist = liste('distance');
  const longueur = Math.max(dist.length, ...['velocity_smooth', 'heartrate', 'altitude', 'cadence', 'watts'].map((t) => liste(t).length));
  if (longueur < 20) return null;
  const dmax = dist.length ? Math.max(...dist.filter(ok)) : 0;
  const parDistance = dist.length === longueur && dmax > 0;
  const tranche = Array.from({ length: longueur }, (_, i) => {
    const t = parDistance ? (ok(dist[i]) ? Math.floor((dist[i] / dmax) * n) : -1) : Math.floor((i / longueur) * n);
    return t === n ? n - 1 : t; // le dernier point (distance maximale) va dans la dernière tranche
  });
  const courbes: CourbesSortie = { n, km: parDistance ? dmax / 1000 : null };
  const vitesse = moyennesParTranche(liste('velocity_smooth'), tranche, n, (v) => v >= 0.8);
  const fc = moyennesParTranche(liste('heartrate'), tranche, n, (v) => v >= 30 && v <= 250);
  const altitude = moyennesParTranche(liste('altitude'), tranche, n, () => true);
  const cadence = moyennesParTranche(liste('cadence'), tranche, n, (v) => v > 0);
  const watts = moyennesParTranche(liste('watts'), tranche, n, (v) => v >= 0);
  // Les flux bruts, gardés tels quels (alignés sur la même longueur) pour calculer le temps par zone
  const brut: FluxBruts = {};
  const garder = (type: string): number[] | undefined => {
    const l = liste(type);
    return l.length === longueur ? l.map((v) => (ok(v) ? v : NaN)) : undefined;
  };
  const [t, f, w, vv, aa, dd] = [garder('time'), garder('heartrate'), garder('watts'), garder('velocity_smooth'), garder('altitude'), garder('distance')];
  if (t) brut.temps = t;
  if (f) brut.fc = f;
  if (w) brut.watts = w;
  if (vv) brut.vitesse = vv;
  if (aa) brut.altitude = aa;
  if (dd) brut.distance = dd;
  const fin = courbesFinesDepuisListes(liste);
  if (fin) courbes.fin = fin;
  if (Object.keys(brut).length) courbes.brut = brut;
  if (vitesse) courbes.vitesse = vitesse;
  if (fc) courbes.fc = fc;
  if (altitude) courbes.altitude = altitude;
  if (cadence) courbes.cadence = cadence;
  if (watts) courbes.watts = watts;
  return courbes.vitesse || courbes.fc || courbes.altitude || courbes.cadence || courbes.watts ? courbes : null;
}
