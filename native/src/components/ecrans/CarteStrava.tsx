import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { POWERED_BY_STRAVA_BLANC, POWERED_BY_STRAVA_ORANGE } from '@/components/ecrans/strava-logos';
import { Bouton } from '@/components/ui/Bouton';
import { ouvrirAutorisation } from '@/data/acces/ouvrir-autorisation';
import { LOGO_STRAVA } from '@/data/connexions/logos';
import { deconnecterStrava, preparerConnexionStrava, type ConnexionStrava } from '@/data/acces/api';
import { RETOUR_APP_STRAVA, lireRetourStrava, messageErreurStrava } from '@/data/acces/strava-oauth';
import { espace, rayon, sombre } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { useToastErreur } from '@/stores/toast';

// La carte Strava des Connexions, la même que sur le site (app/src/lib/parametres/Connexions.svelte) : le bandeau orange avec le logo Strava, le nom et une pastille d'état,
// une ligne de détail (compte, activités, dernière synchro), « Re-synchroniser » et « Déconnecter », et la mention « Powered by Strava » de la charte Strava.
// Re-synchroniser ouvre l'écran de synchro (le calcul des flux et des courbes). La connexion à Strava se fait ici : on ouvre Strava, puis le lien profond rush://strava ramène dans l'app.
const ORANGE_STRAVA = '#fc4c02';
// Le tracé du logo Strava (Simple Icons), partagé avec la grille des Connexions (data/connexions/logos.ts)
const TRACE_STRAVA = LOGO_STRAVA;

const texteDate = (iso: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};
const pluriel = (n: number, mot: string) => `${n.toLocaleString('fr-FR')} ${mot}${n > 1 ? 's' : ''}`;

/** La ligne de détail du site : « Sami Jaber · 2 986 activités · synchro 30 oct., 12:55 », ou la phrase d'accroche si Strava n'est pas connecté. */
export function detailStrava(conn: ConnexionStrava | null, nbActivites: number): string {
  if (!conn) return 'Tes sorties arrivent toutes seules, avec leurs puissances et leurs courbes.';
  const date = texteDate(conn.last_sync_at);
  return [conn.athlete_name, pluriel(nbActivites, 'activité'), date ? `synchro ${date}` : ''].filter((x): x is string => !!x).join(' · ');
}

interface Props {
  strava: ConnexionStrava | null;
  nbActivites: number;
  /** Relit les connexions (après une déconnexion). */
  onChange: () => void;
  /** Appelé juste avant d'ouvrir l'écran de synchro (la feuille qui contient la carte se ferme d'abord). */
  avantNaviguer?: () => void;
}

export function CarteStrava({ strava, nbActivites, onChange, avantNaviguer }: Props) {
  const p = usePalette();
  const router = useRouter();
  const [choix, setChoix] = useState(false);
  const [confirmer, setConfirmer] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [info, setInfo] = useState('');
  useToastErreur(info, 'info');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);

  // onChange change à chaque rendu de l'écran : on le garde dans une référence pour n'abonner le lien profond qu'une fois (sinon le lien de lancement serait relu en boucle)
  const surChangement = useRef(onChange);
  surChangement.current = onChange;
  const traiterRetour = useRef<(url: string | null | undefined) => void>(() => {});
  // Retour de Strava par le lien profond (rush://strava?strava_connected=1 ou ?strava_error=…), app déjà ouverte ou relancée par le lien
  useEffect(() => {
    const traiter = (url: string | null | undefined) => {
      const r = lireRetourStrava(url);
      if (!r) return;
      setEnCours(false);
      if (r.connecte) {
        setErreur('');
        setInfo('Strava est connecté. Lance la synchro pour importer tes activités.');
        surChangement.current();
      } else if (r.erreur) {
        setInfo('');
        setErreur(messageErreurStrava(r.erreur));
      }
    };
    traiterRetour.current = traiter;
    const abonnement = Linking.addEventListener('url', ({ url }) => traiter(url));
    void Linking.getInitialURL().then(traiter);
    return () => abonnement.remove();
  }, []);

  const connecter = async () => {
    setErreur('');
    setInfo('');
    setEnCours(true);
    const r = await preparerConnexionStrava();
    if (!r.data) {
      setEnCours(false);
      return setErreur(r.erreur);
    }
    try {
      traiterRetour.current(await ouvrirAutorisation(r.data, RETOUR_APP_STRAVA));
    } catch {
      setErreur("Impossible d'ouvrir Strava.");
    }
    setEnCours(false);
  };

  const enErreur = strava?.last_sync_status === 'error';
  const pastille = !strava ? { mot: 'Non connecté', couleur: p.texteDoux } : enErreur ? { mot: 'Erreur de synchro', couleur: p.danger } : { mot: 'Connecté', couleur: p.ok };
  const logoPowered = p.fond === sombre.fond ? POWERED_BY_STRAVA_BLANC : POWERED_BY_STRAVA_ORANGE;

  const deconnecter = async (effacer: boolean) => {
    setErreur('');
    setEnCours(true);
    const r = await deconnecterStrava(effacer);
    setEnCours(false);
    setChoix(false);
    setConfirmer(false);
    if (r.erreur) return setErreur(r.erreur);
    setInfo(effacer ? 'Strava déconnecté et données supprimées.' : 'Strava déconnecté. Tes données sont conservées.');
    onChange();
  };

  return (
    <View style={[styles.carte, { backgroundColor: p.surface }]}>
      <View accessible accessibilityRole="image" accessibilityLabel="Logo Strava" style={styles.logo}>
        <Svg width={64} height={64} viewBox="0 0 24 24">
          <Path d={TRACE_STRAVA} fill="#ffffff" />
        </Svg>
      </View>

      <View style={styles.corps}>
        <View style={styles.entete}>
          <Text accessibilityRole="header" style={[typo.titre2, { color: p.texte }]}>Strava</Text>
          <View accessible accessibilityLabel={`Strava : ${pastille.mot}`} style={[styles.pastille, { borderColor: strava ? pastille.couleur : p.traitFort }]}>
            <Text style={[typo.petit, { fontFamily: police.texte600, color: pastille.couleur }]}>{pastille.mot}</Text>
          </View>
        </View>
        <Text style={[typo.corps, { color: p.texteDoux }]}>{detailStrava(strava, nbActivites)}</Text>

        {choix ? (
          <View style={[styles.choix, { backgroundColor: p.surface2, borderColor: p.traitFort }]}>
            <Text style={[typo.corpsFort, { color: p.texte }]}>Déconnecter Strava</Text>
            {confirmer ? (
              <>
                <Text style={[typo.petit, { color: p.danger }]}>Tout sera effacé : tes activités, ta charge et tes records. Impossible de revenir en arrière.</Text>
                <Bouton variante="discret" disabled={enCours} onPress={() => void deconnecter(true)}>Oui, tout effacer</Bouton>
                <Bouton variante="discret" disabled={enCours} onPress={() => setConfirmer(false)}>Non, retour</Bouton>
              </>
            ) : (
              <>
                <Pressable accessibilityRole="button" disabled={enCours} onPress={() => void deconnecter(false)} style={[styles.option, { borderColor: p.traitFort, backgroundColor: p.fond }]}>
                  <Text style={[typo.corpsFort, { color: p.texte }]}>Déconnecter, garder mes données</Text>
                  <Text style={[typo.petit, { color: p.texteDoux }]}>La synchro s'arrête, tes sorties restent. Tu pourras reconnecter sans tout retélécharger.</Text>
                </Pressable>
                <Pressable accessibilityRole="button" disabled={enCours} onPress={() => setConfirmer(true)} style={[styles.option, { borderColor: p.danger, backgroundColor: p.fond }]}>
                  <Text style={[typo.corpsFort, { color: p.texte }]}>Déconnecter et tout effacer</Text>
                  <Text style={[typo.petit, { color: p.texteDoux }]}>La synchro s'arrête et tes données Strava sont effacées pour de bon.</Text>
                </Pressable>
                <Bouton variante="discret" onPress={() => setChoix(false)}>
                  Annuler
                </Bouton>
              </>
            )}
            {enCours ? <ActivityIndicator color={p.texteDoux} /> : null}
          </View>
        ) : (
          <View style={styles.actions}>
            {/* Le bouton natif prend toute la largeur de son cadre : sans cadre qui s'étire dans la rangée, il s'écrase en pastille */}
            {strava ? (
              <>
                <View style={styles.actionPleine}>
                  <Bouton
                    onPress={() => {
                      avantNaviguer?.();
                      router.push('/parametres/synchro');
                    }}
                  >
                    Re-synchroniser
                  </Bouton>
                </View>
                {enErreur ? (
                  <View style={styles.action}>
                    <Bouton variante="discret" disabled={enCours} onPress={() => void connecter()}>
                      Reconnecter Strava
                    </Bouton>
                  </View>
                ) : null}
                <View style={styles.action}>
                  <Bouton variante="discret" onPress={() => setChoix(true)}>
                    Déconnecter
                  </Bouton>
                </View>
              </>
            ) : (
              <View style={styles.action}>
                <Bouton variante="discret" disabled={enCours} onPress={() => void connecter()}>
                  Connecter Strava
                </Bouton>
              </View>
            )}
          </View>
        )}

        
        

        {/* La mention de la charte Strava : logo officiel, petit, jamais modifié */}
        <SvgXml xml={logoPowered} width={146} height={15} accessibilityLabel="Powered by Strava" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: rayon.bloc, overflow: 'hidden' },
  logo: { height: 132, alignItems: 'center', justifyContent: 'center', backgroundColor: ORANGE_STRAVA },
  corps: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 24, gap: espace.e3 },
  entete: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: espace.e2 },
  pastille: { borderWidth: 1, borderRadius: rayon.rond, paddingHorizontal: 12, minHeight: 28, justifyContent: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: espace.e2 },
  action: { flexGrow: 1, flexBasis: 150 },
  actionPleine: { flexGrow: 1, flexBasis: '100%' },
  choix: { borderWidth: 1, borderRadius: rayon.l, padding: 14, gap: espace.e3 },
  option: { minHeight: 44, borderWidth: 1, borderRadius: rayon.l, padding: 12, gap: 4 },
});
