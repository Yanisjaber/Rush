import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import { PanneauCapteurs } from '@/components/ui/PanneauCapteurs';
import { nomDuType } from '@/data/sports/catalogue-sports';
import { avecGpsParDefaut } from '@/data/sports/enregistrement-activite';
import type { Prevue } from '@/data/types';
import { chercherCapteurs, useCapteurs } from '@/services/capteurs-ble';
import { espace, fondCarte, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// L'écran avant le chrono d'une activité (course, vélo, ski, autres), sur le modèle de celui de la muscu : trois grandes cartes.
//  - Commencer : le chrono part tout de suite (et le GPS pour les sports de déplacement).
//  - Capteurs : on relie ses capteurs Bluetooth avant de partir (ceinture cardio, puissance, cadence, capteur de pied) pour tout voir dès la première seconde.
//  - Choisir une séance : une séance prévue du calendrier pour ce sport ; son nom est repris pour l'activité.
// Rien n'est enregistré tant qu'on n'a pas lancé le chrono.
interface Props {
  type: string;
  couleur: string;
  /** Les séances prévues de ce sport (aujourd'hui et à venir), la plus proche d'abord. */
  prevues: Prevue[];
  onFermer: () => void;
  onCommencer: (nom?: string) => void;
}

type Mode = 'menu' | 'capteurs' | 'seances';

function Carte({ titre, texte, onPress, plein, couleur }: { titre: string; texte: string; onPress: () => void; plein?: boolean; couleur: string }) {
  const p = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${titre}. ${texte}`} style={({ pressed }) => [styles.carte, { backgroundColor: plein ? couleur : fondCarte(p), opacity: pressed ? 0.85 : 1 }]}>
      <Text style={[styles.titreCarte, { color: plein ? p.encreSurCouleur : p.texte }]}>{titre}</Text>
      <Text style={[typo.petit, { color: plein ? p.encreSurCouleur : p.texteDoux }]}>{texte}</Text>
    </Pressable>
  );
}

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
/** « aujourd'hui », « demain » ou « jeudi 12 » pour un jour AAAA-MM-JJ. */
function jourTexte(date: string, aujourdhuiIso: string): string {
  const d = new Date(`${date.slice(0, 10)}T12:00:00`);
  if (date.slice(0, 10) === aujourdhuiIso) return "aujourd'hui";
  const demain = new Date(`${aujourdhuiIso}T12:00:00`);
  demain.setDate(demain.getDate() + 1);
  if (d.toDateString() === demain.toDateString()) return 'demain';
  return `${JOURS[d.getDay()]} ${d.getDate()}`;
}

export function EcranDepartActivite({ type, couleur, prevues, onFermer, onCommencer }: Props) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const capteurs = useCapteurs();
  const [mode, setMode] = useState<Mode>('menu');
  const titre = mode === 'menu' ? 'Nouvelle activité' : mode === 'capteurs' ? 'Capteurs' : 'Choisir une séance';
  const retour = () => (mode === 'menu' ? onFermer() : setMode('menu'));
  const aujourdhui = new Date();
  const jourIso = `${aujourdhui.getFullYear()}-${String(aujourdhui.getMonth() + 1).padStart(2, '0')}-${String(aujourdhui.getDate()).padStart(2, '0')}`;
  const gps = avecGpsParDefaut(type);

  return (
    <View style={[styles.page, { backgroundColor: p.fond, paddingTop: insets.top }]}>
      <View style={styles.haut}>
        <Pressable onPress={retour} accessibilityRole="button" accessibilityLabel={mode === 'menu' ? 'Fermer' : 'Retour'} style={({ pressed }) => [styles.retour, pressed && { opacity: 0.6 }]}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}>
            <Path d={mode === 'menu' ? 'M6 9l6 6 6-6' : 'M15 6l-6 6 6 6'} stroke={p.texte} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[typo.titre3, { color: p.texte }]}>{titre}</Text>
          <Text style={[typo.petit, { color: p.texteDoux }]}>{nomDuType(type)}</Text>
        </View>
      </View>

      {mode === 'menu' ? (
        <View style={styles.cartes}>
          <Carte plein couleur={couleur} titre="Commencer" texte={gps ? 'Le chrono et le GPS partent tout de suite.' : 'Le chrono part tout de suite.'} onPress={() => onCommencer()} />
          <Carte
            couleur={couleur}
            titre="Capteurs"
            texte={capteurs.connectes.length ? `${capteurs.connectes.length} capteur${capteurs.connectes.length > 1 ? 's' : ''} relié${capteurs.connectes.length > 1 ? 's' : ''} : ${capteurs.connectes.map((c) => c.nom).join(', ')}.` : 'Ceinture cardio, capteur de puissance, de cadence… relie ce que tu as.'}
            onPress={() => {
              setMode('capteurs');
              if (!capteurs.connectes.length) void chercherCapteurs();
            }}
          />
          <Carte couleur={couleur} titre="Choisir une séance" texte="Tu pars sur une séance prévue dans ton calendrier." onPress={() => setMode('seances')} />
        </View>
      ) : null}

      {mode === 'capteurs' ? (
        <>
          <ScrollView contentContainerStyle={styles.liste}>
            <PanneauCapteurs couleur={couleur} />
          </ScrollView>
          <View style={[styles.bas, { paddingBottom: Math.max(insets.bottom, espace.e3) }]}>
            <BoutonNatif taille="grand" libelle="Commencer" accessibilityLabel="Commencer l'activité : le chrono démarre" onPress={() => onCommencer()} teinte={couleur} />
          </View>
        </>
      ) : null}

      {mode === 'seances' ? (
        <ScrollView contentContainerStyle={styles.liste}>
          {prevues.length === 0 ? (
            <Text style={[typo.corps, { color: p.texteDoux, textAlign: 'center', paddingVertical: espace.e5 }]}>Aucune séance prévue pour ce sport. Tu peux en ajouter dans le calendrier.</Text>
          ) : null}
          {prevues.map((s) => {
            const infos = [jourTexte(s.date, jourIso), s.duration ? `${s.duration} min` : null, s.km ? `${s.km} km` : null].filter(Boolean).join(' · ');
            const nom = s.name?.trim() || `${nomDuType(type)} prévu`;
            return (
              <Pressable key={s.id} onPress={() => onCommencer(nom)} accessibilityRole="button" accessibilityLabel={`${nom}, ${infos}. Commencer`} style={({ pressed }) => [styles.ligne, { backgroundColor: fondCarte(p), opacity: pressed ? 0.85 : 1 }]}>
                <View style={[styles.accent, { backgroundColor: couleur }]} />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={[typo.corpsFort, { color: p.texte }]}>{nom}</Text>
                  <Text style={[typo.petit, { color: p.texteDoux }]}>{infos}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  haut: { flexDirection: 'row', alignItems: 'center', gap: espace.e2, paddingHorizontal: espace.e2, paddingVertical: espace.e2 },
  retour: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cartes: { flex: 1, justifyContent: 'center', padding: espace.e4, paddingBottom: espace.e6, gap: espace.e3 },
  carte: { minHeight: 132, borderRadius: rayon.bloc, padding: espace.e4, justifyContent: 'flex-end', gap: espace.e1 },
  titreCarte: { fontFamily: police.titre800, fontSize: 22, lineHeight: 26 },
  liste: { padding: espace.e4, paddingBottom: espace.e5, gap: espace.e3 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, minHeight: 72, borderRadius: rayon.carte, paddingHorizontal: espace.e4, paddingVertical: espace.e3 },
  accent: { width: 4, height: 22, borderRadius: 2 },
  bas: { paddingHorizontal: espace.e4, paddingTop: espace.e3 },
});
