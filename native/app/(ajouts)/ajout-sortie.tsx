import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { nomDuType } from '@/data/sports/catalogue-sports';
import { ChampDuree } from '@/components/champs/ChampDuree';
import { ChampHeure } from '@/components/champs/ChampHeure';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { ChoixEffort } from '@/components/champs/ChoixEffort';
import { EcranAjout } from '@/components/ecrans/EcranAjout';
import { PucesEcart } from '@/components/ui/PucesEcart';
import { MenuDeroulantChoix } from '@/components/menus/MenuDeroulantChoix';
import { MenuDeroulantSport } from '@/components/menus/MenuDeroulantSport';
import { ChampDate } from '@/components/champs/ChampDate';
import { pucesEcart } from '@/data/calendrier/donnees-ecartees';
import { couleurSport } from '@/theme/sports';
import { aUnDenivele, aUneDistance, statsDuSport, uniteCadence, type CleStat } from '@/data/sports/capacites';
import { OngletsSegment } from '@/components/menus/OngletsSegment';
import { chargeEstimeeSortie, distanceEnMetres, formulaireDepuisSortie, formulaireSortieVide, ligneDeModification, refChargeDe, sortieSupprimable, SPORTS_AJOUT, validerSortie } from '@/data/calendrier/ajouts';
import { champsValides } from '@/data/calendrier/import-activite';
import { dateIsoLocale } from '@/data/outils/format';
import { useAjouts } from '@/hooks/useAjouts';
import { useReferences } from '@/hooks/useReferences';
import { useDateAjout } from '@/hooks/useDateAjout';
import { useSeance, type RetourSeance } from '@/hooks/useSeance';
import { useGardeSortie } from '@/hooks/useGardeSortie';
import { SelecteurLienPrevue } from '@/components/menus/SelecteurLienPrevue';
import { useLienPrevue } from '@/hooks/useLienPrevue';
import { viderImport, lireImport } from '@/stores/import-en-attente';
import { useMenu } from '@/stores/menu';
import { espace } from '@/theme/couleurs';
import type { Seance } from '@/data/types';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Noter à la main une sortie déjà faite qui ne vient pas de Strava (ligne de activities, source « manual ») : sport, nom, heure, durée, distance, dénivelé, FC, effort, notes.
// Une sortie ne peut pas être dans le futur : pour ça, il y a « Séance prévue ».
// Avec un paramètre « id », c'est la modification d'une activité déjà saisie à la main : le formulaire part de ses valeurs.
export default function EcranAjoutSortie() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const modif = id ? String(id) : '';
  const { seance, chargement, erreur, basculerDonnee } = useSeance(modif);
  if (modif && chargement) {
    return (
      <View accessible accessibilityLabel="Chargement" style={styles.centre}>
        <ActivityIndicator color={p.texteDoux} />
      </View>
    );
  }
  if (modif && !seance) {
    return (
      <View style={styles.centre}>
        <Text accessibilityRole="alert" style={[typo.corps, { color: p.texteDoux, textAlign: 'center' }]}>
          {erreur || 'Activité introuvable.'}
        </Text>
      </View>
    );
  }
  return <FormulaireSortie key={modif || 'nouvelle'} seance={modif ? seance : null} basculerDonnee={basculerDonnee} />;
}

function FormulaireSortie({ seance, basculerDonnee }: { seance: Seance | null; basculerDonnee: RetourSeance['basculerDonnee'] }) {
  const p = usePalette();
  const router = useRouter();
  const { creerSortie, modifierSortie, supprimerSortie } = useAjouts();
  const references = useReferences();
  const { filtre, familles } = useMenu(); // le sport où l'on était (ou le premier de la barre sur « Tous ») est pré-sélectionné
  const aujourdhui = dateIsoLocale(new Date());
  const depart = useDateAjout();
  const ouverture = seance ? formulaireDepuisSortie(seance) : null;
  const [date, setDate] = useState(ouverture ? ouverture.date : depart > aujourdhui ? aujourdhui : depart);
  const params = useLocalSearchParams(); // venant de « Importer » : les champs lus dans le fichier, relus ici (paramètres non fiables)
  const [f, setF] = useState(() => ouverture?.f ?? { ...formulaireSortieVide(filtre, familles), ...champsValides(params, SPORTS_AJOUT.map((s) => s.type)) });
  // Les données lourdes du fichier (flux, trace, tours) ne sont reprises que si on arrive depuis « Importer », et oubliées en quittant l'écran
  const [importe] = useState(() => (!seance && params.import === '1' ? lireImport() : null));
  useEffect(() => () => viderImport(), []);
  const [erreur, setErreur] = useState('');
  const [erreurEcart, setErreurEcart] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [onglet, setOnglet] = useState<'activite' | 'stats'>('activite');
  const lien = useLienPrevue(seance); // « Séance prévue » : à la modification seulement
  const autoriser = useGardeSortie({ date, f, lien: lien.selection }, importe != null); // quitter avec une saisie non enregistrée demande confirmation

  const change = (suite: typeof f) => {
    setF(suite);
    setErreur('');
  };
  // La charge à la création : exacte (puissance ou cardio avec la FTP et le seuil du profil) quand c'est possible, sinon estimée. À la modification d'une activité existante, on ne
  // recalcule pas avec la FTP d'aujourd'hui : la charge d'origine est gardée (voir ligneDeModification).
  const refCharge = seance ? null : refChargeDe(references);
  const charge = chargeEstimeeSortie(f, refCharge); // avant même d'enregistrer
  const nomSport = nomDuType;

  async function enregistrer(): Promise<boolean> {
    const r = validerSortie(f, date, aujourdhui, nomSport(f.type), importe, refCharge);
    if (!r.ok) {
      setErreur(r.erreur);
      return false;
    }
    setEnCours(true);
    const e = seance ? await modifierSortie(seance.id, ligneDeModification(seance, r.ligne)) : await creerSortie(r.ligne);
    // Le lien avec une séance prévue ne s'écrit qu'une fois l'activité enregistrée
    const eLien = !e && seance ? await lien.appliquer() : '';
    setEnCours(false);
    if (e || eLien) {
      setErreur(e || eLien);
      return false;
    }
    autoriser();
    return true;
  }

  const etiquette = (t: string) => <Text style={[typo.petit, styles.etiquette, { color: p.texteDoux }]}>{t}</Text>;
  const stats = statsDuSport(f.type);
  // Les champs de l'onglet « Stats » : le libellé, la clé du formulaire, la fourchette dite à l'oreille par l'accessibilité
  const CHAMPS_STATS: Record<CleStat, { etiquette: string; cle: keyof typeof f; max: number }> = {
    fc: { etiquette: 'FC moyenne (bpm)', cle: 'fc', max: 3 },
    fcMax: { etiquette: 'FC max (bpm)', cle: 'fcMax', max: 3 },
    watts: { etiquette: 'Puissance moy. (W)', cle: 'watts', max: 4 },
    wattsMax: { etiquette: 'Puissance max (W)', cle: 'wattsMax', max: 4 },
    np: { etiquette: 'Puissance norm. (W)', cle: 'np', max: 4 },
    cadence: { etiquette: `Cadence (${uniteCadence(f.type)})`, cle: 'cadence', max: 3 },
    kj: { etiquette: 'Travail (kJ)', cle: 'kj', max: 5 },
    calories: { etiquette: 'Calories (kcal)', cle: 'calories', max: 5 },
  };
  // La charge ouvre la liste (elle compte pour tous les sports) ; vide = estimée d'après la durée et l'effort
  const cles: (CleStat | 'charge')[] = ['charge', ...stats];
  const lignesStats: (CleStat | 'charge')[][] = [];
  for (let k = 0; k < cles.length; k += 2) lignesStats.push(cles.slice(k, k + 2));
  return (
    <EcranAjout
      bouton="Enregistrer"
      boutonFixe
      enCours={enCours}
      erreur={erreur}
      onValider={enregistrer}
      entete={<OngletsSegment champ onglets={[{ cle: 'activite', nom: 'Activité' }, { cle: 'stats', nom: 'Stats' }]} actuel={onglet} onChoisir={setOnglet} etiquette="Sections de l'activité" />}
      supprimer={seance && sortieSupprimable(seance) ? { libelle: 'Supprimer cette activité', titre: 'Supprimer cette activité ?', message: 'Elle disparaîtra du calendrier et de tes totaux. Cette action est définitive.', onConfirmer: () => supprimerSortie(seance.id) } : undefined}
    >
      {/* À la modification : la pastille « Lien » en haut à droite ouvre le choix de la séance prévue reliée à cette sortie */}
      {seance ? <Stack.Screen options={{ title: "Modifier l'activité", headerRight: () => <SelecteurLienPrevue lien={lien} couleur={couleurSport(p, seance.sport)} /> }} /> : null}
      {onglet === 'activite' ? (
        <>
          <View style={{ gap: 6 }}>
            {etiquette('Date')}
            <ChampDate date={date} max={aujourdhui} onChange={(iso) => { setDate(iso > aujourdhui ? aujourdhui : iso); setErreur(''); }} />
          </View>
          <View style={styles.ligne}>
            <View style={{ flex: 1.4, gap: 6 }}>
              {etiquette('Sport')}
              <MenuDeroulantSport parType valeur={f.type} avecTous={false} onChoisir={(type) => { const t = type ?? 'Run'; change({ ...f, type: t, distance: aUneDistance(t) ? f.distance : '', dplus: aUnDenivele(t) ? f.dplus : '' }); }} />
            </View>
            <View style={{ flex: 1 }}>
              {/* Pas d'heure par défaut : le champ reste « — » tant qu'on n'en choisit pas une ; sans heure, l'activité est rangée à midi */}
              <ChampHeure valeur={f.heure} affichage={f.heure || '—'} onChange={(h) => change({ ...f, heure: h })} />
            </View>
          </View>
          <ChampTexte etiquette="Nom (facultatif)" value={f.nom} onChangeText={(t) => change({ ...f, nom: t })} maxLength={120} placeholder={nomSport(f.type)} returnKeyType="done" />
          {/* La durée se choisit sur les roues d'Apple (heures et minutes), comme l'heure ; le champ montre « 4 h 37 min ». Avec la distance et le dénivelé (selon le sport), deux par ligne. La charge est dans l'onglet « Stats ». */}
          {(() => {
            const champs = [
              <View key="duree" style={{ flex: 1 }}>
                <ChampDuree heures={f.heures} minutes={f.minutes} onChange={(heures, minutes) => change({ ...f, heures, minutes })} />
              </View>,
              aUneDistance(f.type) ? (
                <View key="distance" style={{ flex: 1 }}>
                  <ChampTexte etiquette={distanceEnMetres(f.type) ? 'Distance (m)' : 'Distance (km)'} value={f.distance} onChangeText={(t) => change({ ...f, distance: t })} keyboardType="decimal-pad" maxLength={8} accessibilityLabel={distanceEnMetres(f.type) ? 'Distance en mètres' : 'Distance en kilomètres'} />
                </View>
              ) : null,
              aUnDenivele(f.type) ? (
                <View key="denivele" style={{ flex: 1 }}>
                  <ChampTexte etiquette="Dénivelé (m)" value={f.dplus} onChangeText={(t) => change({ ...f, dplus: t })} keyboardType="number-pad" maxLength={5} accessibilityLabel="Dénivelé positif en mètres" />
                </View>
              ) : null,
              <View key="sensation" style={{ flex: 1 }}>
                <MenuDeroulantChoix
                  etiquette="Sensation"
                  valeur={f.sensation != null ? String(f.sensation) : ''}
                  options={[
                    { cle: '5', nom: '5 · Très bien' },
                    { cle: '4', nom: '4 · Bien' },
                    { cle: '3', nom: '3 · Moyen' },
                    { cle: '2', nom: '2 · Mal' },
                    { cle: '1', nom: '1 · Très mal' },
                  ]}
                  vide="—"
                  onChoisir={(c) => change({ ...f, sensation: c ? Number(c) : null })}
                />
              </View>,
            ].filter(Boolean);
            const lignes: (typeof champs)[] = [];
            for (let k = 0; k < champs.length; k += 2) lignes.push(champs.slice(k, k + 2));
            return lignes.map((ligne, k) => (
              <View key={k} style={styles.ligne}>
                {ligne}
                {ligne.length === 1 ? <View style={{ flex: 1 }} /> : null}
              </View>
            ));
          })()}
          <ChoixEffort valeur={f.rpe} onChange={(v) => change({ ...f, rpe: v })} etiquette="Effort ressenti (facultatif)" />
          <ChampTexte etiquette="Notes (facultatif)" value={f.notes} onChangeText={(t) => change({ ...f, notes: t })} maxLength={2000} multiline placeholder="Un mot sur l'activité…" />
          {/* « Compte dans mes calculs » : écarter une donnée des calculs se fait ici, à la modification (la page de la sortie ne l'affiche plus). Chaque touche est enregistrée tout de suite. */}
          {seance && pucesEcart(seance).length ? (
            <PucesEcart
              puces={pucesEcart(seance)}
              couleur={couleurSport(p, seance.sport)}
              erreur={erreurEcart}
              onBasculer={(puce) => {
                void (async () => setErreurEcart(await basculerDonnee(puce.colonne, !puce.ecartee)))();
              }}
            />
          ) : null}
        </>
      ) : (
        <>
          {/* Les chiffres que ton montre ou ton capteur t'ont donnés, selon le sport : tout est facultatif */}
          {lignesStats.map((ligne, i) => (
            <View key={i} style={styles.ligne}>
              {ligne.map((cle) => {
                if (cle === 'charge') {
                  return (
                    <View key={cle} style={{ flex: 1 }}>
                      <ChampTexte etiquette="Charge (pts)" value={f.tss} onChangeText={(t) => change({ ...f, tss: t })} keyboardType="number-pad" maxLength={4} placeholder={charge != null ? `≈ ${charge}` : ''} accessibilityLabel="Charge en points (laisse vide pour l'estimation)" />
                    </View>
                  );
                }
                const c = CHAMPS_STATS[cle];
                return (
                  <View key={cle} style={{ flex: 1 }}>
                    <ChampTexte etiquette={c.etiquette} value={String(f[c.cle] ?? '')} onChangeText={(t) => change({ ...f, [c.cle]: t })} keyboardType="number-pad" maxLength={c.max} accessibilityLabel={c.etiquette} />
                  </View>
                );
              })}
              {ligne.length === 1 ? <View style={{ flex: 1 }} /> : null}
            </View>
          ))}
        </>
      )}
    </EcranAjout>
  );
}

const styles = StyleSheet.create({
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espace.e5 },
  etiquette: { paddingLeft: 16, fontFamily: police.texte600 },
  ligne: { flexDirection: 'row', gap: espace.e2 },
});
