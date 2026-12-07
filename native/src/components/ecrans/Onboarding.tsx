import { FondDegrade } from '@/components/ui/FondDegrade';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/components/ui/Bouton';
import { SelecteurSports } from '@/components/champs/SelecteurSports';
import { useSportsChoisis } from '@/hooks/useSportsChoisis';
import { apercuApresChoixSports, useApercuDev } from '@/stores/apercu-dev';
import { definirSportsCoches } from '@/stores/menu';
import { masquerBarreOnglets } from '@/stores/barre-onglets';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { useToastErreur } from '@/stores/toast';

// Premier écran d'un compte neuf : on coche ses sports, l'Accueil se compose ensuite tout seul.
// « Passer » enregistre une liste vide : la question n'est plus reposée, on peut changer plus tard dans Paramètres › Mes sports.
export function Onboarding() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { choisis, setChoisis, erreur, envoi, appliquer } = useSportsChoisis();
  useToastErreur(erreur);
  const apercu = useApercuDev() === 'onboarding'; // développement : rien n'est enregistré
  // En aperçu : rien n'est enregistré, mais l'Accueil suivant montre bien TES sports cochés, et le filtre de la barre démarre dessus
  const valider = (l: string[]) => {
    if (!apercu) return void appliquer(l);
    definirSportsCoches(l);
    apercuApresChoixSports(l);
  };
  const liste = choisis ?? [];
  const basculer = (cle: string) => setChoisis(liste.includes(cle) ? liste.filter((s) => s !== cle) : [...liste, cle]);

  // Pas encore dans l'app : la barre d'onglets du bas disparaît le temps du choix
  useEffect(() => {
    masquerBarreOnglets(true);
    return () => masquerBarreOnglets(false);
  }, []);

  const n = liste.length;
  return (
    <View style={{ flex: 1 }}>
      {/* Le fond prend la couleur des sports cochés, en direct (neutre tant qu'aucun n'est coché) */}
      <FondDegrade sports={liste} />
      <ScrollView style={{ backgroundColor: 'transparent' }} contentContainerStyle={[styles.contenu, { paddingTop: insets.top + espace.e4, paddingBottom: insets.bottom + 168 }]}>
        <Text style={[typo.micro, { color: p.sportCourse }]}>Bienvenue sur Rush</Text>
        <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>
          Quels sports pratiques-tu ?
        </Text>
        <Text style={[typo.corps, { color: p.texteDoux }]}>Ton accueil se compose avec eux. Tu pourras changer plus tard.</Text>
        
        <SelecteurSports choisis={liste} onBasculer={basculer} desactive={envoi} />
      </ScrollView>
      {/* Les boutons restent en bas : pas besoin de défiler pour continuer */}
      <View style={[styles.pied, { paddingBottom: insets.bottom + espace.e4 }]}>
        <Bouton onPress={() => valider(liste)} disabled={envoi}>
          {envoi ? 'Enregistrement…' : n ? `Continuer · ${n} sport${n > 1 ? 's' : ''}` : 'Continuer sans choisir'}
        </Bouton>
        <Bouton variante="discret" onPress={() => valider([])} disabled={envoi}>
          Passer
        </Bouton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenu: { paddingHorizontal: espace.e4, gap: espace.e4 },
  titre: { fontFamily: police.titre800, fontSize: 34, lineHeight: 36, letterSpacing: -0.7 },
  pied: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: espace.e4, paddingTop: espace.e3, gap: espace.e2 },
});
