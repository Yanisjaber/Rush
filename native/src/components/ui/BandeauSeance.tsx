import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { chronoSeance, dureeSeance } from '@/data/sports/seance-directe';
import { useAuth } from '@/stores/auth';
import { useSeanceEnCours, type SeanceEnCours } from '@/stores/seance-en-cours';
import { couleurSport } from '@/theme/sports';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le bandeau « Séance en cours · 12:34 » tout en haut de l'app tant qu'une séance de muscu est ouverte (maquette 1 : bande fine corail, pleine largeur).
// Seule la bande est colorée, posée juste sous la barre d'état (`haut` = sa hauteur) et PAR-DESSUS les écrans : elle ne redimensionne pas les onglets (ce qui les faisait sauter à chaque changement de page). Toucher le bandeau ramène à la séance.
// En pause, il le dit et le chrono est figé.
export const HAUTEUR_BANDEAU = 24;

/** De combien les barres du haut des onglets descendent : la hauteur du bandeau tant qu'une séance est ouverte, sinon 0. */
export function useDecalageBandeau(): number {
  return useSeanceEnCours(useAuth().session?.user.id) ? HAUTEUR_BANDEAU : 0;
}

export function BandeauSeance({ seance, haut }: { seance: SeanceEnCours; haut: number }) {
  const p = usePalette();
  const router = useRouter();
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const enPause = seance.pauseDepuisMs != null;
  useEffect(() => {
    if (enPause) return;
    const t = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(t);
  }, [enPause]);
  const duree = chronoSeance(dureeSeance(seance.debutMs + (seance.pauseTotaleMs ?? 0), seance.pauseDepuisMs ?? maintenant));
  const texte = enPause ? `Séance en pause · ${duree}` : `Séance en cours · ${duree}`;
  const encre = p.encreSurCouleur;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: haut, left: 0, right: 0, zIndex: 20 }}>
    <Pressable
      onPress={() => router.push('/enregistreur')}
      accessibilityRole="button"
      accessibilityLabel={`${texte}. Toucher pour revenir à la séance`}
      style={[styles.bande, { height: HAUTEUR_BANDEAU, backgroundColor: couleurSport(p, 'muscu') }]}
    >
      <View style={styles.ligne}>
        <Text style={[styles.texte, { color: encre }]}>{texte}</Text>
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" accessible={false}>
          <Path d="M9 5l7 7-7 7" stroke={encre} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
    </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bande: { alignItems: 'center', justifyContent: 'center' },
  ligne: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  texte: { fontFamily: police.texte600, fontSize: 13, fontVariant: ['tabular-nums'] },
});
