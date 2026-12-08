import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OngletsSegment } from '@/components/menus/OngletsSegment';
import { ChampDate } from '@/components/champs/ChampDate';
import { AvecPrevue } from '@/components/calendrier/AvecPrevue';
import { nomDuType } from '@/data/sports/catalogue-sports';
import { ChampHeure } from '@/components/champs/ChampHeure';
import { ChampParcoursGpx, type ParcoursChoisi } from '@/components/champs/ChampParcoursGpx';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { EtapesCompetition } from '@/components/champs/EtapesCompetition';
import { ChoixEffort } from '@/components/champs/ChoixEffort';
import { CarteChiffre } from '@/components/ui/CarteChiffre';
import { EcranAjout } from '@/components/ecrans/EcranAjout';
import { MenuDeroulantChoix } from '@/components/menus/MenuDeroulantChoix';
import { MenuDeroulantSport } from '@/components/menus/MenuDeroulantSport';
import { champDistanceDepuisKm, distanceEnMetres, formulaireCompetitionVide, formulaireDepuisCompetition, parcoursDePrevue, validerCompetition } from '@/data/calendrier/ajouts';
import { resumerGpx } from '@/data/outils/gpx';
import type { PrevueComplete } from '@/data/types';
import { aUnDenivele, aUneDistance } from '@/data/sports/capacites';
import { allureMoyenne, lireTempsCible, TYPES_EPREUVE_VELO } from '@/data/calendrier/competition';
import { avecEtapes, etapesVides, validerEtapes } from '@/data/calendrier/etapes-competition';
import { formatDateCourte, formatJoursAvant, joursAvant } from '@/data/outils/format';
import { useAjouts } from '@/hooks/useAjouts';
import { useDateAjout } from '@/hooks/useDateAjout';
import { useGardeSortie } from '@/hooks/useGardeSortie';
import { useMenu } from '@/stores/menu';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Ajouter une compétition (une ligne de activity_planned, catégorie « competition »). La carte du haut se remplit pendant la saisie ; dessous, trois onglets :
// Épreuve (nom, sport, priorité, date, heure, type, fédération, niveau, format), Parcours (temps cible, distance, dénivelé, tours, GPX) et Détails (charge, effort, notes).
type Onglet = 'epreuve' | 'parcours' | 'etapes' | 'objectif';
const ONGLETS: { cle: Onglet; nom: string }[] = [
  { cle: 'epreuve', nom: 'Épreuve' },
  { cle: 'parcours', nom: 'Parcours' },
  { cle: 'etapes', nom: 'Étapes' }, // triathlon et duathlon seulement
  { cle: 'objectif', nom: 'Détails' },
];

// Avec un paramètre « id », c'est la modification d'une compétition déjà enregistrée : le formulaire part de ses valeurs (voir AvecPrevue).
export default function EcranAjoutCompetition() {
  return <AvecPrevue>{(prevue) => <FormulaireCompetition key={prevue?.id ?? 'nouvelle'} prevue={prevue} />}</AvecPrevue>;
}

function FormulaireCompetition({ prevue }: { prevue: PrevueComplete | null }) {
  const p = usePalette();
  const router = useRouter();
  const { creerPrevue, modifierPrevue, supprimerPrevue } = useAjouts();
  const { filtre, familles } = useMenu(); // le sport où l'on était (ou le premier de la barre sur « Tous ») est pré-sélectionné
  const [onglet, setOnglet] = useState<Onglet>('epreuve');
  const dateParDefaut = useDateAjout();
  const [date, setDate] = useState(prevue?.date ?? dateParDefaut);
  const [f, setF] = useState(() => (prevue ? formulaireDepuisCompetition(prevue) : formulaireCompetitionVide(filtre, familles)));
  const [parcours, setParcours] = useState<ParcoursChoisi | null>(() => {
    const fichier = prevue ? parcoursDePrevue(prevue) : null;
    const lu = fichier ? resumerGpx(fichier.contenu) : null;
    return fichier && lu?.ok ? { fichier, resume: lu.resume } : null;
  });
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);
  const autoriser = useGardeSortie({ date, f, gpx: parcours?.fichier.nom ?? null });

  const change = (suite: typeof f) => {
    setF(suite);
    setErreur('');
  };

  // Changer de sport : des tours ou un type d'épreuve qui n'existent pas pour le nouveau sport sont retirés
  function changerSport(type: string) {
    change({ ...f, type, distance: aUneDistance(type) ? f.distance : '', dplus: aUnDenivele(type) ? f.dplus : '', tours: type === 'Ride' ? f.tours : '', epreuve: (type === 'Ride') === TYPES_EPREUVE_VELO.includes(f.epreuve) ? f.epreuve : '', etapes: type === f.type ? f.etapes : etapesVides(type) }); // en vélo : un des trois types ; ailleurs : un texte libre
  }

  async function enregistrer(): Promise<boolean> {
    const r = validerCompetition(f, date, parcours?.fichier ?? null);
    if (!r.ok) {
      setErreur(r.erreur);
      return false;
    }
    setEnCours(true);
    const e = prevue ? await modifierPrevue(prevue.id, r.ligne) : await creerPrevue(r.ligne);
    setEnCours(false);
    if (e) {
      setErreur(e);
      return false;
    }
    autoriser();
    return true;
  }

  // La carte du haut : nom, jour et heure, sport, type d'épreuve, distance, et le compte à rebours
  // Triathlon et duathlon : la distance de la carte est la somme des étapes
  const sommeEtapes = avecEtapes(f.type) ? validerEtapes(f.etapes) : null;
  const distance = sommeEtapes?.ok ? (sommeEtapes.km != null ? `${String(sommeEtapes.km).replace('.', ',')} km` : '') : f.distance.trim() ? `${f.distance.trim()} ${distanceEnMetres(f.type) ? 'm' : 'km'}` : '';
  const detail = [`${formatDateCourte(date)} · ${f.heure}`, nomDuType(f.type), f.epreuve.trim(), distance].filter(Boolean).join(' · ');

  // Un sport sans distance (Hyrox, foot…) n'a pas d'onglet Parcours : son temps cible passe dans l'onglet Objectif
  const avecParcours = aUneDistance(f.type);
  // Triathlon et duathlon : un onglet Étapes ; la distance et le temps cible totaux viennent des étapes, donc ces deux champs quittent l'onglet Parcours
  const parEtapes = avecEtapes(f.type);
  const ongletsAffiches = ONGLETS.filter((o) => (o.cle !== 'parcours' || avecParcours) && (o.cle !== 'etapes' || parEtapes));
  const ongletAffiche: Onglet = ongletsAffiches.some((o) => o.cle === onglet) ? onglet : 'objectif';
  const champCible = <ChampTexte etiquette="Temps cible" value={f.cible} onChangeText={(t) => change({ ...f, cible: t })} maxLength={8} placeholder="3h45" autoCapitalize="none" accessibilityLabel="Temps cible, par exemple 3h45" />;
  const cible = lireTempsCible(f.cible);
  const km = Number(f.distance.replace(',', '.'));
  const allure = cible.ok ? allureMoyenne(f.type, distanceEnMetres(f.type) ? km / 1000 : km, cible.minutes) : null;

  const etiquette = (t: string) => <Text style={[typo.petit, styles.etiquette, { color: p.texteDoux }]}>{t}</Text>;

  const entete = (
    <>
      <CarteChiffre
        taille="m"
        sport={f.type}
        etiquette={f.priorite === 'A' ? 'Compétition · Objectif' : 'Compétition · Préparation'}
        nom={f.nom.trim() || 'Ta course'}
        detail={detail}
        valeur={formatJoursAvant(joursAvant(date))}
      />
      <OngletsSegment champ onglets={ongletsAffiches} actuel={ongletAffiche} onChoisir={setOnglet} etiquette="Sections de la compétition" />
    </>
  );

  return (
    <>
    <Stack.Screen options={{ title: prevue ? 'Modifier la compétition' : 'Compétition' }} />
      <EcranAjout
        bouton={prevue ? 'Enregistrer' : 'Ajouter la compétition'}
        enCours={enCours}
        erreur={erreur}
        onValider={enregistrer}
        entete={entete}
        boutonFixe
        supprimer={prevue ? { libelle: 'Supprimer la compétition', titre: 'Supprimer cette compétition ?', message: 'Elle disparaîtra du calendrier. Cette action est définitive.', onConfirmer: () => supprimerPrevue(prevue.id) } : undefined}
      >
        {ongletAffiche === 'epreuve' ? (
          <>
            <ChampTexte etiquette="Nom" value={f.nom} onChangeText={(t) => change({ ...f, nom: t })} maxLength={120} placeholder="Marathon de Toulouse" returnKeyType="done" />
            <View style={{ gap: 6 }}>
              {etiquette('Sport')}
              <MenuDeroulantSport parType valeur={f.type} avecTous={false} onChoisir={(type) => changerSport(type ?? 'Run')} />
            </View>
            <View style={styles.ligne}>
              <View style={{ flex: 1.8, gap: 6 }}>
                {etiquette('Date')}
                <ChampDate date={date} onChange={(iso) => { setDate(iso); setErreur(''); }} />
              </View>
              <View style={{ flex: 1 }}>
                <ChampHeure etiquette="Heure de départ" valeur={f.heure} onChange={(h) => change({ ...f, heure: h })} />
              </View>
            </View>
            <View style={{ gap: 6 }}>
              {etiquette('Priorité')}
              <OngletsSegment
                champ
                onglets={[{ cle: 'A' as const, nom: 'Objectif' }, { cle: 'B' as const, nom: 'Préparation' }]}
                actuel={f.priorite}
                onChoisir={(v) => change({ ...f, priorite: v })}
                etiquette="Priorité"
              />
            </View>
            {/* Le type d'épreuve en texte libre est supprimé ; en vélo, le choix parmi les trois types reste */}
            {f.type === 'Ride' ? (
              <MenuDeroulantChoix etiquette="Type d'épreuve" valeur={f.epreuve} options={TYPES_EPREUVE_VELO.map((t) => ({ cle: t, nom: t }))} onChoisir={(t) => change({ ...f, epreuve: t })} />
            ) : null}
          </>
        ) : null}

        {ongletAffiche === 'parcours' ? (
          <>
            {parEtapes ? null : (
              <View style={styles.ligne}>
                <View style={{ flex: 1 }}>
                  <ChampTexte etiquette="Temps cible" value={f.cible} onChangeText={(t) => change({ ...f, cible: t })} maxLength={8} placeholder="3h45" autoCapitalize="none" accessibilityLabel="Temps cible, par exemple 3h45" />
                </View>
                <View style={{ flex: 1 }}>
                  <ChampTexte etiquette={distanceEnMetres(f.type) ? 'Distance (m)' : 'Distance (km)'} value={f.distance} onChangeText={(t) => change({ ...f, distance: t })} keyboardType="decimal-pad" maxLength={8} accessibilityLabel={distanceEnMetres(f.type) ? 'Distance en mètres' : 'Distance en kilomètres'} />
                </View>
              </View>
            )}
            <View style={styles.ligne}>
              <View style={{ flex: 1 }}>
                {aUnDenivele(f.type) ? <ChampTexte etiquette="Dénivelé + (m)" value={f.dplus} onChangeText={(t) => change({ ...f, dplus: t })} keyboardType="number-pad" maxLength={5} accessibilityLabel="Dénivelé positif en mètres" /> : null}
              </View>
              {f.type === 'Ride' ? (
                <View style={{ flex: 1 }}>
                  <ChampTexte etiquette="Nombre de tours" value={f.tours} onChangeText={(t) => change({ ...f, tours: t })} keyboardType="number-pad" maxLength={3} accessibilityLabel="Nombre de tours" />
                </View>
              ) : (
                <View style={{ flex: 1 }} />
              )}
            </View>
            {allure ? (
              <Text accessibilityLabel={`${allure.libelle} ${allure.valeur}`} style={[typo.corps, { color: p.texteDoux, paddingLeft: 16 }]}>
                {allure.libelle} <Text style={{ fontFamily: police.texte600, color: p.texte }}>{allure.valeur}</Text>
              </Text>
            ) : null}
            <ChampParcoursGpx
              etiquette="Parcours GPX (facultatif)"
              parcours={parcours}
              onChange={(choisi) => {
                // Choisir (ou rechoisir) un parcours : sa distance remplace celle du champ ; ce qu'on modifie ensuite est gardé jusqu'au prochain choix
                setParcours(choisi);
                if (choisi && !parEtapes) change({ ...f, distance: champDistanceDepuisKm(choisi.resume.distanceKm, f.type) });
              }}
              onErreur={setErreur}
              onReprendre={({ distanceKm, denivele }) => change({ ...f, distance: parEtapes ? f.distance : champDistanceDepuisKm(distanceKm, f.type), dplus: denivele != null ? String(denivele) : f.dplus })}
            />
          </>
        ) : null}

        {ongletAffiche === 'etapes' ? <EtapesCompetition etapes={f.etapes} onChange={(etapes) => change({ ...f, etapes })} /> : null}

        {ongletAffiche === 'objectif' ? (
          <>
            {!avecParcours ? champCible : null}
            {parEtapes ? <ChampTexte etiquette="Temps cible (si les étapes n'ont pas toutes un temps)" value={f.cible} onChangeText={(t) => change({ ...f, cible: t })} maxLength={8} placeholder="2h25" autoCapitalize="none" accessibilityLabel="Temps cible, par exemple 2h25" /> : null}
            <ChampTexte etiquette="Charge estimée (pts, facultatif)" value={f.tss} onChangeText={(t) => change({ ...f, tss: t })} keyboardType="number-pad" maxLength={4} accessibilityLabel="Charge estimée en points" />
            <ChoixEffort valeur={f.rpe} onChange={(v) => change({ ...f, rpe: v })} etiquette="Effort estimé (facultatif)" />
            <ChampTexte etiquette="Notes (facultatif)" value={f.notes} onChangeText={(t) => change({ ...f, notes: t })} maxLength={2000} multiline placeholder="Stratégie, observations, objectifs…" />
          </>
        ) : null}
      </EcranAjout>
    </>
  );
}

const styles = StyleSheet.create({
  etiquette: { paddingLeft: 16, fontFamily: police.texte600 },
  ligne: { flexDirection: 'row', gap: espace.e2 },
});
