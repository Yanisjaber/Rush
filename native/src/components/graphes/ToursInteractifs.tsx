import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GrapheTours } from '@/components/graphes/GrapheTours';
import { SelecteurSegments } from '@/components/ui/SelecteurSegments';
import { ListeTours } from '@/components/ui/ListeTours';
import { lignesTours } from '@/data/calendrier/seance-detail';
import { indiceZone, mesuresParTour, type CleMesureTour, type MesureTour } from '@/data/calendrier/tours-mesures';
import type { FluxBruts } from '@/data/outils/courbes-sortie';
import { formatAllure, formatAllureDepuisKmh, formatKm } from '@/data/outils/format';
import { familleAffichage } from '@/data/sports/familles';
import type { Tour } from '@/data/types';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Les tours d'une sortie, interactifs (maquette 7 + sélection de la 4, 8 déc. 2026) : un sélecteur natif choisit la donnée (allure ou vitesse, cœur, puissance),
// les barres et la liste suivent ; on touche un tour (barre ou ligne) pour le mettre en couleur et lire sa moyenne, son mini et son maxi sous le graphe.
// Le cœur et la puissance viennent des courbes de la sortie, découpées selon la durée de chaque tour.
type Donnee = 'rythme' | 'fc' | 'watts';

interface Props {
  tours: Tour[] | null;
  sport: string;
  couleur: string;
  altitude?: number[] | null;
  brut?: FluxBruts;
  chargement: boolean;
  erreur: string;
  /** Le doigt glisse sur le mini-plan du zoom : la page ne doit pas défiler. */
  onGlisse?: (actif: boolean) => void;
  /** Les seuils de début des zones 2, 3… de la sortie (cœur et puissance en valeur, allure en secondes par km, course seulement). */
  bandes?: { fc?: number[]; watts?: number[]; allure?: number[] };
}

export function ToursInteractifs({ tours, sport, couleur, altitude, brut, chargement, erreur, onGlisse, bandes }: Props) {
  const p = usePalette();
  const famille = familleAffichage(sport);
  const [donnee, setDonnee] = useState<Donnee>('rythme');
  const [selection, setSelection] = useState<number | null>(null);
  const liste = tours ?? [];
  const lignes = useMemo(() => lignesTours(liste, sport), [liste, sport]); // eslint-disable-line react-hooks/exhaustive-deps
  const mesures = useMemo(() => {
    const m: Record<'fc' | 'watts' | 'vitesse', (MesureTour | null)[]> = { fc: [], watts: [], vitesse: [] };
    for (const c of ['fc', 'watts', 'vitesse'] as CleMesureTour[]) m[c] = mesuresParTour(liste, brut, c);
    return m;
  }, [liste, brut]); // eslint-disable-line react-hooks/exhaustive-deps

  // La vitesse (km/h) de chaque tour, d'après sa distance et son temps : c'est l'allure ou la vitesse affichée selon le sport
  const kmh = liste.map((t) => {
    const temps = t.moving_time > 0 ? t.moving_time : t.elapsed_time;
    return t.distance > 0 && temps > 0 ? t.distance / 1000 / (temps / 3600) : null;
  });
  const ecrireRythme = (v: number): string => (famille === 'velo' ? formatKm(v, 1) : famille === 'natation' ? formatAllureDepuisKmh(v, true) : formatAllure(3600 / v).replace('/km', ''));
  const uniteRythme = famille === 'velo' ? 'km/h' : famille === 'natation' ? '/100 m' : '/km';
  const aFc = mesures.fc.some((m) => m != null);
  const aWatts = mesures.watts.some((m) => m != null);
  const options = [
    ...(aWatts ? [{ cle: 'watts', libelle: 'Puissance' }] : []),
    ...(aFc ? [{ cle: 'fc', libelle: 'Cœur' }] : []),
    { cle: 'rythme', libelle: famille === 'velo' ? 'Vitesse' : 'Allure' },
  ];
  // La donnée choisie n'existe plus (autre sortie) : retour à l'allure
  const actuelle: Donnee = (donnee === 'fc' && !aFc) || (donnee === 'watts' && !aWatts) ? 'rythme' : donnee;

  const valeurs: (number | null)[] = actuelle === 'rythme' ? kmh : liste.map((_, i) => mesures[actuelle][i]?.moy ?? null);
  const ecrire = (v: number): string => (actuelle === 'rythme' ? ecrireRythme(v) : String(Math.round(v)));
  const avecUnite = (v: number): string => (actuelle === 'rythme' ? `${ecrireRythme(v)} ${uniteRythme}` : `${Math.round(v)} ${actuelle === 'fc' ? 'bpm' : 'W'}`);
  const nomDonnee = actuelle === 'fc' ? 'Cœur' : actuelle === 'watts' ? 'Puissance' : famille === 'velo' ? 'Vitesse' : 'Allure';
  // Les seuils de zones de la donnée choisie, dans son unité (l'allure : de secondes par km à km/h) ; pas de zones pour la vitesse du vélo
  const zones: number[] | null =
    actuelle === 'fc' ? bandes?.fc ?? null : actuelle === 'watts' ? bandes?.watts ?? null : famille === 'course' && bandes?.allure ? bandes.allure.map((s) => 3600 / s).sort((a, b) => a - b) : null;
  const textes = valeurs.map((v) => (v != null ? avecUnite(v) : ''));

  // Le détail du tour touché : sa durée, sa moyenne, et le mini / maxi (pour l'allure : le plus lent / le plus rapide, pris dans la vitesse de la montre)
  const detail = (() => {
    if (selection == null || !lignes[selection]) return null;
    const ligne = lignes[selection];
    const moy = valeurs[selection];
    const m = actuelle === 'rythme' ? mesures.vitesse[selection] : mesures[actuelle][selection];
    const kmhDe = (ms: number) => ms * 3.6;
    // En puissance, Strava ne donne aucun maxi par tour : il vient des points de la courbe. Sans courbe sur ce tour, le maxi retombe sur la moyenne : on ne l'affiche pas.
    const bornes: { n: string; v: string }[] = !m
      ? []
      : actuelle === 'rythme'
        ? [{ n: 'max', v: avecUnite(kmhDe(m.max)) }]
        : actuelle === 'watts'
          ? m.max > m.moy
            ? [{ n: 'max', v: avecUnite(m.max) }]
            : []
          : [{ n: 'min', v: avecUnite(m.min) }, { n: 'max', v: avecUnite(m.max) }];
    // La zone du tour prend la place du mini quand la sortie a des zones pour cette donnée
    const zone = zones && zones.length && moy != null ? `Z${indiceZone(moy, zones) + 1}` : null;
    if (zone) {
      if (bornes[0]?.n === 'min') bornes[0] = { n: '', v: zone };
      else bornes.unshift({ n: '', v: zone });
    }
    return { titre: `Tour ${ligne.numero} · ${ligne.duree}`, moy: moy != null ? avecUnite(moy) : null, bornes };
  })();

  const panneau = (
    <View style={[styles.panneau, { backgroundColor: p.fond, marginHorizontal: espace.e3 }]} accessibilityLiveRegion="polite">
      {detail ? (
        <>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[typo.corpsFort, { color: p.texte }]}>{detail.titre}</Text>
            {detail.bornes.length ? <Text style={[typo.petit, { color: p.texteDoux }]}>{detail.bornes.map((b) => (b.n ? `${b.n} ${b.v}` : b.v)).join('  ·  ')}</Text> : null}
          </View>
          {detail.moy ? (
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[typo.micro, { color: p.texteMuet }]}>MOYENNE</Text>
              <Text style={{ color: couleur, fontFamily: police.titre700, fontSize: 20, lineHeight: 24 }}>{detail.moy}</Text>
            </View>
          ) : null}
        </>
      ) : (
        <Text style={[typo.petit, { color: p.texteMuet }]}>Touche un tour pour voir sa moyenne</Text>
      )}
    </View>
  );

  return (
    <View style={{ gap: espace.e2 }}>
      {tours && options.length > 1 ? (
        <SelecteurSegments options={options} choix={actuelle} onChoix={(c: string) => setDonnee(c as Donnee)} />
      ) : null}
      {tours ? (
        <GrapheTours tours={tours} sport={sport} couleur={couleur} altitude={altitude ?? null} valeurs={valeurs} format={ecrire} selection={selection} onSelect={setSelection} panneau={panneau} nomDonnee={nomDonnee} onGlisse={onGlisse} zones={zones} />
      ) : null}
      <ListeTours lignes={lignes} chargement={chargement} erreur={erreur} selection={selection} onSelect={setSelection} couleur={couleur} valeurs={textes} />
    </View>
  );
}

const styles = StyleSheet.create({
  panneau: { borderRadius: 12, paddingHorizontal: espace.e3, paddingVertical: 10, minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espace.e2 },
});
