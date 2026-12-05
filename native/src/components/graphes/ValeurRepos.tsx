import { type ComponentRef, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { RoueValeurs } from '@/components/ui/RoueValeurs';
import { MINUTES_REPOS, positionsRoues, SECONDES_REPOS, secondesDepuisRoues } from '@/data/sports/repos';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La pastille « Repos » du carnet en mode Modifier (maquette « La bulle sous la pastille ») : on la touche, une petite bulle s'ouvre juste en dessous
// avec deux roues (minutes, secondes de 5 en 5), « Effacer » (pas de repos enregistré) et OK. Toucher à côté ferme la bulle sans rien changer.
const LARGEUR_BULLE = 264;
const HAUTEUR_BULLE = 40 * 3 + 36 /* titres */ + 12 + 44 /* boutons */ + 20 /* marges */ + 8;
const MARGE = 12;

interface Props {
  colonne: object;
  couleurTexte: string;
  /** La récupération écrite (« 1:30 », « — »). */
  texte: string;
  /** La récupération enregistrée (après cette série), en secondes, ou null. */
  reposS: number | null | undefined;
  numero: number;
  couleur: string;
  /** Enregistre la récupération : reçoit les secondes en texte (« 90 ») ou '' pour effacer ; renvoie '' si c'est enregistré, sinon l'erreur. */
  onEnregistrer: (saisie: string) => Promise<string>;
  /** Texte nu, sans pastille (la ligne « RÉCUP 0:48 » entre les séries) : `texte` est écrit tel quel, en petites capitales espacées. */
  nu?: boolean;
}

export function ValeurRepos({ colonne, couleurTexte, texte, reposS, numero, couleur, onEnregistrer, nu = false }: Props) {
  const p = usePalette();
  const { width, height } = useWindowDimensions();
  const pastille = useRef<ComponentRef<typeof View>>(null);
  const [ouverte, setOuverte] = useState(false);
  const [place, setPlace] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const init = positionsRoues(reposS);
  const [minutes, setMinutes] = useState(init.minutes);
  const [secondes, setSecondes] = useState(init.secondes);
  const [enCours, setEnCours] = useState(false);

  const ouvrir = () => {
    const i = positionsRoues(reposS);
    setMinutes(i.minutes);
    setSecondes(i.secondes);
    pastille.current?.measureInWindow((x: number, y: number, w: number, h: number) => {
      setPlace({ x, y, w, h });
      setOuverte(true);
    });
  };

  const enregistrer = async (saisie: string) => {
    setOuverte(false);
    setEnCours(true);
    const msg = await onEnregistrer(saisie);
    setEnCours(false);
    if (msg) Alert.alert('Récupération non enregistrée', msg);
  };

  // La bulle se pose sous la pastille ; s'il n'y a pas la place en dessous, au-dessus. La flèche pointe le milieu de la pastille.
  const dessous = place.y + place.h + 8 + HAUTEUR_BULLE <= height - 24;
  const top = dessous ? place.y + place.h + 8 : Math.max(24, place.y - 8 - HAUTEUR_BULLE);
  const left = Math.max(MARGE, Math.min(width - LARGEUR_BULLE - MARGE, place.x + place.w / 2 - LARGEUR_BULLE / 2));
  const fleche = Math.max(16, Math.min(LARGEUR_BULLE - 28, place.x + place.w / 2 - left - 6));

  return (
    <View style={[colonne, styles.cellule]}>
      <Pressable
        ref={pastille}
        collapsable={false}
        onPress={ouvrir}
        disabled={enCours}
        hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
        accessibilityRole="button"
        accessibilityLabel={`Récupération après la série ${numero} : ${texte}. Toucher pour choisir le temps`}
        style={({ pressed }) => nu ? [styles.nu, pressed && { opacity: 0.6 }] : [styles.pastille, { backgroundColor: p.surface2, borderColor: ouverte ? couleur : p.contourChamp, borderWidth: ouverte ? 2 : StyleSheet.hairlineWidth }, pressed && { opacity: 0.6 }]}
      >
        {enCours ? <ActivityIndicator size="small" color={p.texteDoux} /> : <Text style={[nu ? typo.micro : typo.petit, nu && { letterSpacing: 1.2 }, { color: couleurTexte, fontVariant: ['tabular-nums'] }]}>{texte}</Text>}
      </Pressable>
      <Modal visible={ouverte} transparent animationType="fade" onRequestClose={() => setOuverte(false)} statusBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOuverte(false)} accessibilityRole="button" accessibilityLabel="Fermer sans changer la récupération" />
        <View style={[styles.bulle, { top, left, backgroundColor: p.surface2, borderColor: p.traitFort }]} accessibilityViewIsModal>
          <View style={[styles.fleche, { left: fleche, backgroundColor: p.surface2, borderColor: p.traitFort }, dessous ? { top: -7, borderLeftWidth: 1, borderTopWidth: 1 } : { bottom: -7, borderRightWidth: 1, borderBottomWidth: 1 }]} />
          <View style={styles.roues}>
            <View style={styles.colonneRoue}>
              <Text style={[typo.micro, { color: p.texteDoux }]}>MIN</Text>
              <RoueValeurs valeurs={MINUTES_REPOS} index={minutes} onChange={setMinutes} etiquette="Minutes de récupération" couleur={couleur} fond={p.surface2} />
            </View>
            <View style={styles.colonneRoue}>
              <Text style={[typo.micro, { color: p.texteDoux }]}>SEC</Text>
              <RoueValeurs valeurs={SECONDES_REPOS} index={secondes} onChange={setSecondes} etiquette="Secondes de récupération" couleur={couleur} fond={p.surface2} />
            </View>
          </View>
          <View style={styles.boutons}>
            <Pressable onPress={() => enregistrer('')} accessibilityRole="button" accessibilityLabel="Effacer la récupération de cette série" style={({ pressed }) => [styles.bouton, { borderColor: p.contourChamp, borderWidth: 1 }, pressed && { opacity: 0.6 }]}>
              <Text style={[typo.petit, { color: p.texteDoux, fontWeight: '600' }]}>Effacer</Text>
            </Pressable>
            <Pressable onPress={() => enregistrer(String(secondesDepuisRoues(minutes, secondes)))} accessibilityRole="button" accessibilityLabel="Valider la récupération" style={({ pressed }) => [styles.bouton, { backgroundColor: couleur }, pressed && { opacity: 0.7 }]}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={p.encreSurCouleur} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  cellule: { alignItems: 'center', justifyContent: 'center' },
  nu: { minHeight: 16, paddingHorizontal: 6, justifyContent: 'center' },
  pastille: { minHeight: 24, borderRadius: 12, paddingHorizontal: 8, justifyContent: 'center' },
  bulle: { position: 'absolute', width: LARGEUR_BULLE, borderWidth: 1, borderRadius: 8, padding: 10, gap: 8 },
  fleche: { position: 'absolute', width: 12, height: 12, transform: [{ rotate: '45deg' }] },
  roues: { flexDirection: 'row', gap: 8 },
  colonneRoue: { flex: 1, gap: 4 },
  boutons: { flexDirection: 'row', gap: espace.e2 },
  bouton: { flex: 1, minHeight: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
