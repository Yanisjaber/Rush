import { useMemo } from 'react';
import { NativeTabs } from 'expo-router/native-tabs';
import { View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BandeauSeance, HAUTEUR_BANDEAU } from '@/components/ui/BandeauSeance';
import { useAuth } from '@/stores/auth';
import { useSeanceEnCours } from '@/stores/seance-en-cours';
import { police } from '@/theme/typo';
import { useMenu } from '@/stores/menu';
import { couleurSport } from '@/theme/sports';
import { usePalette } from '@/theme/usePalette';

// Barre du bas native (iOS 26 : Liquid Glass ; Android : barre Material). Cinq onglets :
// Accueil, Calendrier, Bilan, Santé, Coach. Les Paramètres ne sont plus un onglet : la roue dentée en haut à droite les ouvre en plein écran.
// Le Plan s'ouvrira depuis le Calendrier.
// Teinte active : la couleur du sport choisi dans la barre du haut, sinon la couleur du texte (charte §7).
export default function OngletsLayout() {
  const p = usePalette();
  const { filtre } = useMenu();
  const teinte = filtre === 'tout' ? p.texte : couleurSport(p, filtre);
  // Une séance de muscu est ouverte : le bandeau flotte sous la barre d'état, et les écrans ajoutent sa hauteur à leur marge du haut (sans être redimensionnés)
  const insets = useSafeAreaInsets();
  const seance = useSeanceEnCours(useAuth().session?.user.id);
  const bandeau = !!seance;
  // Un objet stable : sinon chaque écran des onglets se recalcule à chaque rendu de ce layout (et saute quand on change d'onglet)
  const insetsEcrans = useMemo(() => (bandeau ? { ...insets, top: insets.top + HAUTEUR_BANDEAU } : insets), [bandeau, insets.top, insets.bottom, insets.left, insets.right]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={{ flex: 1 }}>
      <SafeAreaInsetsContext.Provider value={insetsEcrans}>
    <NativeTabs tintColor={teinte} labelStyle={{ fontFamily: police.texte600 }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calendrier">
        <NativeTabs.Trigger.Label>Calendrier</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'calendar', selected: 'calendar' }} md="calendar_month" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="bilan">
        <NativeTabs.Trigger.Label>Bilan</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} md="bar_chart" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="sante">
        <NativeTabs.Trigger.Label>Santé</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'heart', selected: 'heart.fill' }} md="favorite" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="coach">
        <NativeTabs.Trigger.Label>Coach</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'bubble.left', selected: 'bubble.left.fill' }} md="chat" />
      </NativeTabs.Trigger>
    </NativeTabs>
      </SafeAreaInsetsContext.Provider>
      {/* Après les onglets : le bandeau se dessine par-dessus */}
      {seance ? <BandeauSeance seance={seance} haut={insets.top} /> : null}
    </View>
  );
}
