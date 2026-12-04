import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CarnetDirect } from '@/components/graphes/CarnetDirect';
import type { ChampSerie } from '@/components/graphes/PastillesCarnet';
import { FeuilleExercices } from '@/components/feuilles/FeuilleExercices';
import { FeuilleFin } from '@/components/feuilles/FeuilleFin';
import { ChiffresSeance } from '@/components/ui/ChiffresSeance';
import { creerSortie, majDureeSortie, modifierSortie, supprimerSortie } from '@/data/acces/api';
import { dateIsoLocale, formatNombre } from '@/data/outils/format';
import { prochainNumero, reposMesure, validerSerie, type BrutSerie } from '@/data/sports/edition-serie';
import type { Exercice } from '@/data/sports/exercices';
import { resumeProgramme } from '@/data/sports/force';
import { chronoSeance, dureeSeance, etatExercice, exercicesDuProgramme, ligneDemarrage, ligneFin, programmePrevuAujourdhui, resumeSeance, serieProposee, type ExerciceSeance } from '@/data/sports/seance-directe';
import { useDonneesAccueil } from '@/hooks/useDonneesAccueil';
import { useHistoriqueExercices } from '@/hooks/useHistoriqueExercices';
import { useSeriesSeance } from '@/hooks/useSeriesSeance';
import { ajoutsChanges } from '@/stores/ajouts';
import { useAuth } from '@/stores/auth';
import { ajouterExercice, chargerSeanceEnCours, choisirExercice, demarrerSeance, lireSeanceEnCours, noterValidation, terminerSeance, useSeanceEnCours } from '@/stores/seance-en-cours';
import { espace, rayon } from '@/theme/couleurs';
import { couleurSport } from '@/theme/sports';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'enregistreur de séance de muscu (maquettes 4 + 5 + 6 de la planche « L'enregistreur de séance ») :
//  - le bloc de séance : le temps qui court, les séries et le volume en direct ;
//  - le fil de la séance : un point par exercice (fait, en cours, à venir), l'exercice en cours déplié avec son tableau ;
//  - le gros bouton « Série faite » : il enregistre la série prévue (copie de la précédente, modifiable) et lance la récupération.
// La séance existe en base dès le démarrage et chaque série y est écrite quand on la valide : rien ne se perd si l'app se ferme (on reprend depuis le « + » du calendrier).
export default function Enregistreur() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const userId = useAuth().session?.user.id ?? null;
  const seance = useSeanceEnCours(userId);
  const couleur = couleurSport(p, 'muscu');
  const [erreurDemarrage, setErreurDemarrage] = useState('');
  const lance = useRef(false);
  const [picker, setPicker] = useState(false);
  const [fin, setFin] = useState(false);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const [brouillons, setBrouillons] = useState<Record<string, BrutSerie>>({});
  const [enCours, setEnCours] = useState(false);

  // La séance prévue aujourd'hui, si elle est reliée à un programme : alors on attend le « Commencer la séance » (le chrono ne part pas tout seul)
  const { donnees } = useDonneesAccueil();
  const [storeCharge, setStoreCharge] = useState(false);
  const [creation, setCreation] = useState(false);
  const programme = donnees ? programmePrevuAujourdhui(donnees.planifiees, donnees.force.programmes, dateIsoLocale()) : null;
  const monte = useRef(true);
  useEffect(() => {
    monte.current = true;
    return () => { monte.current = false; };
  }, []);

  // On relit d'abord la séance gardée sur le téléphone (pour ne pas en créer deux)
  useEffect(() => {
    if (!userId) return;
    let actif = true;
    (async () => {
      await chargerSeanceEnCours();
      if (actif) setStoreCharge(true);
    })();
    return () => { actif = false; };
  }, [userId]);

  // Crée la séance en base et la démarre (le chrono part de là), avec les exercices donnés (ceux du programme, ou aucun)
  const demarrer = async (exercices: ExerciceSeance[]) => {
    if (!userId || lance.current) return;
    lance.current = true;
    setCreation(true);
    const debut = new Date();
    const ligne = ligneDemarrage(debut);
    const r = await creerSortie(userId, ligne);
    if (r.erreur || !r.data) {
      lance.current = false;
      if (monte.current) {
        setCreation(false);
        setErreurDemarrage(r.erreur || "Impossible de démarrer la séance.");
      }
      return;
    }
    demarrerSeance({ userId, id: r.data.id, debutMs: debut.getTime(), debutIso: ligne.start_date_local });
    for (const e of exercices) ajouterExercice(e);
    if (exercices[0]) choisirExercice(exercices[0].cle); // on commence par le premier exercice du programme
    ajoutsChanges();
  };

  // Séance libre : démarrage immédiat, sans choix imposé (l'écran propose « Ajouter un exercice »)
  useEffect(() => {
    if (!userId || !storeCharge || !donnees || programme) return;
    const deja = lireSeanceEnCours();
    if (deja && deja.userId === userId) return;
    void demarrer([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, storeCharge, donnees, programme]);

  // Le temps qui court
  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const force = useSeriesSeance(seance?.id ?? '', !!seance);
  const courantCle = seance?.courant ?? null;
  const courant = seance?.exercices.find((e) => e.cle === courantCle) ?? null;
  const historique = useHistoriqueExercices(courantCle ? [courantCle] : []).series;

  if (erreurDemarrage) {
    return (
      <View style={[styles.centre, { backgroundColor: p.fond }]}>
        <Text accessibilityRole="alert" style={[typo.corps, { color: p.danger, textAlign: 'center' }]}>{erreurDemarrage}</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={({ pressed }) => [styles.lienRetour, pressed && { opacity: 0.6 }]}>
          <Text style={[typo.corpsFort, { color: p.texte }]}>Retour</Text>
        </Pressable>
      </View>
    );
  }
  // Séance prévue avec un programme : on montre le programme, le chrono est à zéro jusqu'au « Commencer la séance »
  if (!seance && userId && storeCharge && programme && !creation) {
    const resumeProg = resumeProgramme(programme);
    return (
      <View style={[styles.page, { backgroundColor: p.fond, paddingTop: insets.top }]}>
        <View style={styles.haut}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Fermer" style={({ pressed }) => [styles.reduire, pressed && { opacity: 0.6 }]}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 9l6 6 6-6" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>{programme.name}</Text>
            <Text style={[typo.petit, { color: p.texteDoux }]}>Muscu · prévue aujourd'hui</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={{ padding: espace.e4, paddingBottom: espace.e5, gap: espace.e3 }}>
          <ChiffresSeance etiquette="PRÊT À COMMENCER" duree="0:00" series="0" tonnage="0" />
          <Text style={[typo.petit, { color: p.texteDoux }]}>{resumeProg.exercices} exercice{resumeProg.exercices > 1 ? 's' : ''} · {resumeProg.series} séries prévues</Text>
          {programme.exercises.map((e) => (
            <View key={e.key} style={[styles.replie, { borderColor: p.trait, backgroundColor: p.surface }]}>
              <View style={[styles.accent, { backgroundColor: p.traitFort }]} />
              <View style={{ flex: 1 }}>
                <Text style={[typo.corpsFort, { color: p.texte }]}>{e.name}</Text>
                <Text style={[typo.petit, { color: p.texteDoux }]}>{e.sets} × {e.reps}{Number(e.weight) > 0 ? ` · ${formatNombre(Number(e.weight))} kg` : ''}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={[styles.bas, { backgroundColor: p.surface2, borderTopColor: p.traitFort, paddingBottom: Math.max(insets.bottom, espace.e3) }]}>
          <Pressable onPress={() => void demarrer(exercicesDuProgramme(programme))} accessibilityRole="button" accessibilityLabel="Commencer la séance : le chrono démarre" style={({ pressed }) => [styles.serieFaite, { backgroundColor: couleur }, pressed && { opacity: 0.85 }]}>
            <Text style={[typo.titre3, { color: p.encreSurCouleur }]}>Commencer la séance</Text>
            <Text style={[typo.petit, { color: p.encreSurCouleur }]}>le chrono démarre</Text>
          </Pressable>
        </View>
      </View>
    );
  }
  if (!seance || !userId) {
    return (
      <View accessible accessibilityLabel="Démarrage de la séance" style={[styles.centre, { backgroundColor: p.fond }]}>
        <ActivityIndicator color={p.texteDoux} />
      </View>
    );
  }

  const series = force.series;
  const duree = dureeSeance(seance.debutMs, maintenant);
  const resume = resumeSeance(series);
  const seriesDe = (cle: string) => series.filter((s) => s.exercise_key === cle);
  const lignesCourant = courant ? seriesDe(courant.cle) : [];
  const numeroSuivant = prochainNumero(lignesCourant);
  const proposee = courant ? serieProposee(lignesCourant, historique) : null;
  const brouillon: BrutSerie | null = courant && proposee ? { ...proposee, ...brouillons[courant.cle] } : null;
  const recup = seance.dernierTopMs != null ? reposMesure(seance.dernierTopMs, maintenant) : null;

  const corrigerBrouillon = (champ: ChampSerie, saisie: string): string => {
    if (!courant || !brouillon) return '';
    const suite = { ...brouillon, [champ]: saisie };
    const r = validerSerie({ ...suite, repos: '' });
    if (!r.ok) return r.erreur;
    setBrouillons((b) => ({ ...b, [courant.cle]: suite }));
    return '';
  };

  const serieFaite = async () => {
    if (!courant || !brouillon || enCours) return;
    const v = validerSerie({ ...brouillon, repos: '' });
    if (!v.ok) return Alert.alert('Série non ajoutée', v.erreur);
    if (numeroSuivant == null) return Alert.alert('Série non ajoutée', '60 séries au maximum pour un exercice.');
    setEnCours(true);
    // La récupération se mesure APRÈS une série : le temps depuis la dernière série validée est celui de cette série-là (si on ne l'a pas déjà noté à la main)
    const maintenantMs = Date.now();
    const recupMesuree = reposMesure(seance.dernierTopMs, maintenantMs);
    const precedente = series.find((s) => s.id === seance.derniereSerieId);
    if (precedente && recupMesuree != null && precedente.rest_s == null) {
      const msg = await force.modifier(precedente.id, { reps: precedente.reps, weight_kg: Number(precedente.weight_kg), rir: precedente.rir ?? null, rest_s: recupMesuree });
      if (msg) Alert.alert('Récupération non enregistrée', msg);
    }
    const r = await force.ajouterEtLire(
      { activity_id: seance.id, date: seance.debutIso.slice(0, 10), exercise_key: courant.cle, exercise_name: courant.nom, muscle_group: courant.groupe, position: seance.exercices.findIndex((e) => e.cle === courant.cle), set_no: numeroSuivant },
      { reps: v.reps, weight_kg: v.weight_kg, rir: v.rir, rest_s: null },
    );
    setEnCours(false);
    if (r.erreur || !r.serie) return Alert.alert('Série non ajoutée', r.erreur || "Impossible d'ajouter la série.");
    noterValidation(r.serie.id, Date.now());
    setBrouillons((b) => {
      const { [courant.cle]: _retiree, ...reste } = b; // la série prévue repart de celle qu'on vient de faire
      return reste;
    });
    majDureeSortie(userId, seance.id, dureeSeance(seance.debutMs, Date.now())).catch(() => {}); // pour qu'une séance interrompue garde une durée juste
  };

  const choisir = (e: Exercice) => {
    ajouterExercice({ cle: e.cle, nom: e.nom, groupe: e.groupe });
    setPicker(false);
  };

  const terminer = async (nom: string, rpe: number | null): Promise<string> => {
    const l = ligneFin(seance.debutIso, dureeSeance(seance.debutMs, Date.now()), { nom, rpe });
    if (!l.ok) return l.erreur;
    const r = await modifierSortie(userId, seance.id, l.ligne);
    if (r.erreur) return r.erreur;
    const id = seance.id;
    terminerSeance();
    ajoutsChanges();
    router.replace({ pathname: '/seance', params: { id } });
    return '';
  };
  const supprimer = async (): Promise<string> => {
    const r = await supprimerSortie(userId, seance.id);
    if (r.erreur) return r.erreur;
    terminerSeance();
    ajoutsChanges();
    router.back();
    return '';
  };

  return (
    <View style={[styles.page, { backgroundColor: p.fond, paddingTop: insets.top }]}>
      {/* La barre du haut : réduire (la séance continue), titre, Terminer */}
      <View style={styles.haut}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Réduire la séance, elle continue" style={({ pressed }) => [styles.reduire, pressed && { opacity: 0.6 }]}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M6 9l6 6 6-6" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>Séance en cours</Text>
          <Text style={[typo.petit, { color: p.texteDoux, fontVariant: ['tabular-nums'] }]}>Muscu · {chronoSeance(duree)}</Text>
        </View>
        <Pressable onPress={() => setFin(true)} accessibilityRole="button" accessibilityLabel="Terminer la séance" style={({ pressed }) => [styles.terminer, { backgroundColor: couleur }, pressed && { opacity: 0.8 }]}>
          <Text style={[typo.petit, { color: p.encreSurCouleur, fontWeight: '600' }]}>Terminer</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: espace.e4, paddingBottom: espace.e5, gap: espace.e3 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        {/* Le bloc de séance */}
        <ChiffresSeance etiquette="SÉANCE EN COURS · MUSCU" duree={chronoSeance(duree)} series={String(resume.series)} tonnage={formatNombre(resume.volume)} />

        {/* Le fil de la séance */}
        <View>
          {seance.exercices.map((e) => {
            const etat = etatExercice(e.cle, courantCle, series);
            const lignes = seriesDe(e.cle);
            const r = resumeSeance(lignes);
            const point = etat === 'fait' ? p.ok : etat === 'courant' ? couleur : p.traitFort;
            return (
              <View key={e.cle} style={styles.jalon}>
                <View style={styles.rail}>
                  <View style={[styles.point, { borderColor: point, backgroundColor: etat === 'vide' ? p.fond : point }]} />
                  <View style={[styles.trait, { backgroundColor: p.traitFort }]} />
                </View>
                <View style={styles.jalonContenu}>
                  {etat === 'courant' && brouillon ? (
                    <CarnetDirect
                      exercice={e}
                      lignes={lignes}
                      couleur={couleur}
                      brouillon={brouillon}
                      onBrouillon={corrigerBrouillon}
                      numeroSuivant={numeroSuivant}
                      recup={recup}
                      onModifier={force.modifier}
                      onSupprimer={force.supprimer}
                    />
                  ) : (
                    <Pressable
                      onPress={() => choisirExercice(e.cle)}
                      accessibilityRole="button"
                      accessibilityLabel={`${e.nom}, ${r.series} série${r.series > 1 ? 's' : ''}${etat === 'fait' ? ', fait' : ''}. Reprendre cet exercice`}
                      style={({ pressed }) => [styles.replie, { borderColor: p.trait, backgroundColor: p.surface }, pressed && { opacity: 0.6 }]}
                    >
                      <View style={[styles.accent, { backgroundColor: etat === 'fait' ? couleur : p.traitFort }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={[typo.corpsFort, { color: p.texte }]}>{e.nom}</Text>
                        <Text style={[typo.petit, { color: p.texteDoux }]}>{r.series ? `${r.series} série${r.series > 1 ? 's' : ''} · ${formatNombre(r.volume)} kg` : 'Aucune série'}</Text>
                      </View>
                      {etat === 'fait' ? <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.ok} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg> : null}
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
          {/* Le prochain point : ajouter un exercice */}
          <View style={styles.jalon}>
            <View style={styles.rail}>
              <View style={[styles.point, { borderColor: p.traitFort, backgroundColor: p.fond }]} />
            </View>
            <View style={styles.jalonContenu}>
              <Pressable
                onPress={() => setPicker(true)}
                accessibilityRole="button"
                accessibilityLabel="Ajouter un exercice"
                style={({ pressed }) => [styles.ajouter, { borderColor: p.contourChamp }, pressed && { opacity: 0.6 }]}
              >
                <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M12 5v14M5 12h14" stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" /></Svg>
                <Text style={[typo.petit, { color: p.texte, fontWeight: '600' }]}>Ajouter un exercice</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Le gros bouton : il valide la série prévue et lance la récupération */}
      <View style={[styles.bas, { backgroundColor: p.surface2, borderTopColor: p.traitFort, paddingBottom: Math.max(insets.bottom, espace.e3) }]}>
        {courant ? (
          <Pressable
            onPress={serieFaite}
            disabled={enCours || numeroSuivant == null}
            accessibilityRole="button"
            accessibilityLabel="Série faite : enregistrer la série prévue et lancer la récupération"
            style={({ pressed }) => [styles.serieFaite, { backgroundColor: couleur, opacity: enCours ? 0.6 : pressed ? 0.85 : 1 }]}
          >
            {enCours ? <ActivityIndicator color={p.encreSurCouleur} /> : (
              <>
                <Text style={[typo.titre3, { color: p.encreSurCouleur }]}>Série faite</Text>
                <Text style={[typo.petit, { color: p.encreSurCouleur }]}>lance la récupération</Text>
              </>
            )}
          </Pressable>
        ) : (
          <Pressable onPress={() => setPicker(true)} accessibilityRole="button" accessibilityLabel="Ajouter un exercice" style={({ pressed }) => [styles.serieFaite, { backgroundColor: couleur }, pressed && { opacity: 0.85 }]}>
            <Text style={[typo.titre3, { color: p.encreSurCouleur }]}>Choisir un exercice</Text>
          </Pressable>
        )}
      </View>

      <FeuilleExercices ouvert={picker} onFermer={() => setPicker(false)} onChoisir={choisir} deja={seance.exercices.map((e) => e.cle)} couleur={couleur} />
      <FeuilleFin ouvert={fin} onFermer={() => setFin(false)} couleur={couleur} dureeS={duree} series={resume.series} volume={resume.volume} onEnregistrer={terminer} onSupprimer={supprimer} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espace.e5, gap: espace.e3 },
  lienRetour: { minHeight: 44, paddingHorizontal: espace.e4, alignItems: 'center', justifyContent: 'center' },
  haut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, paddingHorizontal: espace.e2, paddingVertical: espace.e2 },
  reduire: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  terminer: { minHeight: 44, paddingHorizontal: espace.e4, borderRadius: rayon.base, alignItems: 'center', justifyContent: 'center' },
  jalon: { flexDirection: 'row', gap: espace.e3 },
  rail: { width: 16, alignItems: 'center', paddingTop: 18 },
  point: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  trait: { flex: 1, width: 2, marginTop: 2 },
  jalonContenu: { flex: 1, paddingBottom: espace.e3 },
  replie: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 56, borderWidth: 1, borderRadius: rayon.base, padding: espace.e3 },
  accent: { width: 4, height: 22, borderRadius: 2 },
  ajouter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, borderWidth: 1, borderStyle: 'dashed', borderRadius: rayon.base },
  bas: { borderTopWidth: 1, paddingHorizontal: espace.e4, paddingTop: espace.e3 },
  serieFaite: { minHeight: 76, borderRadius: rayon.base, alignItems: 'center', justifyContent: 'center' },
});
