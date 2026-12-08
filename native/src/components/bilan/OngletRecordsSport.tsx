import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bloc } from '@/components/feuilles/Bloc';
import { MenuMesure } from '@/components/menus/MenuMesure';
import { nomDuType } from '@/data/sports/catalogue-sports';
import { OngletRecordsTous } from '@/components/bilan/OngletRecordsTous';
import { TuilesRecords } from '@/components/bilan/TuilesRecords';
import { activitesAnnee, type ActiviteBilan } from '@/data/bilan/bilan';
import { recordsBasiquesActivites } from '@/data/bilan/records';
import { enAnnee } from '@/data/bilan/records-texte';
import { couleurSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'onglet Records d'un sport qui n'est pas le vélo (course, natation, musculation, Hyrox…) : les mêmes mini tuiles que le vélo, avec l'évolution et le classement.
// Les records se calculent sur les activités déjà chargées, de l'année choisie ou de tout l'historique.
interface Props {
  /** La période choisie dans le menu de l'année : l'année (« annee ») ou tout l'historique (« tout »). */
  portee: 'annee' | 'tout';
  /** Les activités du sport filtré. */
  toutes: ActiviteBilan[];
  annee: number;
  maintenant: Date;
  /** Le sport du filtre du haut (« course », « natation », « muscu »…). */
  filtre: string;
  onOuvrir: (id: string) => void;
  /** Ouvre le Calendrier à ce jour : sert à l'affichage « Tous les sports » d'« Autres » (le même que l'onglet « Tout »). */
  onJour?: (iso: string) => void;
}

export function OngletRecordsSport({ portee, toutes: toutesDuFiltre, annee, maintenant, filtre, onOuvrir, onJour }: Props) {
  const p = usePalette();
  // « Autres » réunit des sports sans rapport (ski, randonnée…) : un menu choisit un sport précis, et les records sont ceux de ce sport seulement
  const [sportChoisi, setSportChoisi] = useState('tout');
  const sports = useMemo(() => {
    if (filtre !== 'autre') return [];
    const nb = new Map<string, number>();
    for (const a of toutesDuFiltre) nb.set(a.type ?? '', (nb.get(a.type ?? '') ?? 0) + 1);
    return [...nb.entries()].sort((a, b) => b[1] - a[1]).map(([type]) => ({ cle: type || 'sans-type', type, nom: nomDuType(type || undefined) }));
  }, [filtre, toutesDuFiltre]);
  const sport = sports.find((x) => x.cle === sportChoisi) ?? null; // un sport qui n'existe plus (autre filtre) : retour à « Tous »
  const toutes = useMemo(() => (sport ? toutesDuFiltre.filter((a) => (a.type ?? '') === sport.type) : toutesDuFiltre), [toutesDuFiltre, sport]);
  const sortiesAnnee = useMemo(() => activitesAnnee(toutes, annee, maintenant), [toutes, annee, maintenant]);
  const records = useMemo(() => recordsBasiquesActivites(portee === 'annee' ? sortiesAnnee : toutes, filtre), [portee, sortiesAnnee, toutes, filtre]);
  const recordsAutre = useMemo(() => recordsBasiquesActivites(portee === 'annee' ? toutes : sortiesAnnee, filtre), [portee, sortiesAnnee, toutes, filtre]);
  const menuSport =
    sports.length > 1 ? (
      <View style={styles.menuSport}>
        <MenuMesure etiquette="Sport" valeur={sport?.cle ?? 'tout'} options={[{ cle: 'tout', nom: 'Tous les sports' }, ...sports.map((x) => ({ cle: x.cle, nom: x.nom }))]} onChoisir={setSportChoisi} />
      </View>
    ) : null;

  // « Tous les sports » d'« Autres » : le même affichage que l'onglet « Tout » (sur une séance, sur une période, en série), avec les sports en couleur
  if (menuSport && !sport && onJour) {
    return (
      <>
        {menuSport}
        <OngletRecordsTous portee={portee} toutes={toutesDuFiltre} annee={annee} maintenant={maintenant} onOuvrir={onOuvrir} onJour={onJour} />
      </>
    );
  }
  if (!records.length) {
    return (
      <>
        {menuSport}
        <Bloc titre="Records">
          <Text style={[typo.corps, styles.vide, { color: p.texteDoux }]}>Pas encore de record{portee === 'annee' ? ` ${enAnnee(annee, maintenant)}` : ''}.</Text>
        </Bloc>
      </>
    );
  }
  return (
    <>
      {menuSport}
      <TuilesRecords records={records} recordsAutre={recordsAutre} portee={portee} annee={annee} maintenant={maintenant} couleur={couleurSport(p, filtre)} onOuvrir={onOuvrir} />
    </>
  );
}

const styles = StyleSheet.create({
  vide: {},
  menuSport: { alignSelf: 'flex-start' },
});
