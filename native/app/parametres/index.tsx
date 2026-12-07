import { FondDegrade } from '@/components/ui/FondDegrade';
import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Bouton } from '@/components/ui/Bouton';
import { BoutonRond } from '@/components/ui/BoutonRond';
import { CadreWidget } from '@/components/widgets/CadreWidget';
import { Pastille } from '@/components/ui/Pastille';
import type { Connexion } from '@/data/reglages/parametres';
import { useDossard } from '@/hooks/useDossard';
import { useResumeParametres } from '@/hooks/useResumeParametres';
import { deconnexion, useAuth } from '@/stores/auth';
import { demarrerParcoursDev, modeApercuSuivant, useApercuDev } from '@/stores/apercu-dev';
import { useAvatar } from '@/stores/avatar';
import { definirTheme } from '@/stores/theme';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Mon compte : un en-tête (initiale, titre, e-mail), puis des menus en lignes groupés (profil, connexions, préférences, sécurité, session).
// Les réglages détaillés s'ouvrent dans leur propre écran ; tout se fait dans l'app (mot de passe, export, confidentialité, suppression).
export default function Parametres() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuth();
  const apercu = useApercuDev();
  const { resume: resumeBrut, chargement, erreurProfil, erreurConnexions } = useResumeParametres();
  // Une lecture en erreur n'affiche ni « — » ni « non connecté » : on le dit, sans toucher aux autres lignes
  const connexions = erreurConnexions
    ? { etat: 'absente' as const, note: 'Illisible pour le moment' }
    : chargement
      ? { etat: 'absente' as const, note: 'Chargement…' }
      : resumeBrut.connexions;
  const resume = { ...resumeBrut, connexions };
  const aller = (vers: Href) => router.push(vers);
  const email = session?.user.email ?? null;
  const dossard = useDossard(session?.user.id);
  const photo = useAvatar(); // la photo de profil (lien temporaire) ; sans photo, l'initiale
  const initiale = (resume.prenom || email || 'R').trim().charAt(0).toUpperCase();

  return (
    <View style={{ flex: 1 }}>
      <FondDegrade />
      <ScrollView style={{ backgroundColor: 'transparent' }} contentContainerStyle={[styles.contenu, { paddingTop: insets.top + espace.e4, paddingBottom: insets.bottom + 72 }]}>
        {/* La barre du haut : retour en rond de verre à gauche, titre centré (le vide à droite a la même largeur que le rond) */}
        <View style={styles.barre}>
          <BoutonRond libelle="Retour" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <Text accessibilityRole="header" numberOfLines={1} style={[typo.titre3, styles.titreBarre, { color: p.texte }]}>Mon compte</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* L'identité du compte : avatar, prénom (s'il existe) et e-mail, dans une carte */}
        <View accessible accessibilityLabel={`${resume.prenom || 'Sans prénom'}, ${dossard ? `dossard numéro ${dossard}` : (email ?? '')}`} style={[styles.entete, { backgroundColor: p.surface, borderColor: p.trait }]}>
          {photo ? (
            <Image source={{ uri: photo }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.avatar} resizeMode="cover" />
          ) : (
            <View style={[styles.avatar, { backgroundColor: p.texte }]}>
              <Text style={[styles.initiale, { color: p.fond }]}>{initiale}</Text>
            </View>
          )}
          <View style={{ flex: 1, minWidth: 0 }}>
            {resume.prenom ? <Text numberOfLines={1} style={[typo.titre3, { color: p.texte }]}>{resume.prenom}</Text> : null}
            <Text numberOfLines={1} style={[typo.corps, { color: p.texteDoux }]}>{dossard ? `Dossard n° ${dossard}` : (email ?? '')}</Text>
          </View>
        </View>

        {erreurProfil || erreurConnexions ? (
          <View accessibilityRole="alert" style={[styles.avis, { backgroundColor: p.surface, borderLeftColor: p.alerte }]}>
            <Text style={[typo.petit, { color: p.texte }]}>{[erreurProfil, erreurConnexions].filter(Boolean).join(' ')}</Text>
          </View>
        ) : null}

        <Groupe titre="Mon profil">
          <Ligne icone="profil" titre="Profil" onPress={() => aller('/parametres/profil')} />
          <Ligne icone="physio" titre="Physiologie" onPress={() => aller('/parametres/physiologie')} />
          <Ligne icone="zones" titre="Zones" onPress={() => aller('/parametres/zones')} />
          <Ligne icone="sports" titre="Mes sports" onPress={() => aller('/parametres/sports')} />
        </Groupe>

        <Groupe titre="Connexions">
          <Ligne icone="strava" titre="Connexions" libelle={`Connexions. ${resume.connexions.note || 'Non connecté'}`} droite={<PastilleEtat etat={resume.connexions.etat} />} onPress={() => aller('/parametres/connexions')} />
        </Groupe>

        <Groupe titre="Préférences">
          <Apparence />
        </Groupe>

        <Groupe titre="Sécurité et données">
          <Ligne icone="mdp" titre="Changer mon mot de passe" onPress={() => aller('/parametres/mot-de-passe')} />
          <Ligne icone="exporter" titre="Exporter mes données" onPress={() => aller('/parametres/export')} />
          <Ligne icone="confidentialite" titre="Confidentialité" onPress={() => aller('/parametres/confidentialite')} />
        </Groupe>

        {__DEV__ ? (
          <Groupe titre="Développement (invisible en TestFlight)">
            <Ligne
              icone="sports"
              titre="Aperçu de l'Accueil neuf"
              libelle={`Aperçu de l'Accueil neuf : ${apercu}`}
              droite={<Text style={[typo.petit, { color: p.texteDoux }]}>{{ off: 'Non', onboarding: 'Choix des sports', vide: 'Avec sports', 'vide-sans-sport': 'Sans sport', 'vide-passe': 'Pas maintenant passé' }[apercu]}</Text>}
              onPress={modeApercuSuivant}
            />
            <Ligne icone="profil" titre="Aperçu de l'inscription" libelle="Aperçu de l'inscription : connexion, création de compte, code, bienvenue, sans rien créer" onPress={demarrerParcoursDev} />
          </Groupe>
        ) : null}

        <Groupe titre="Session">
          <Ligne icone="sortir" titre="Se déconnecter" onPress={() => void deconnexion()} />
          <Ligne icone="supprimer" titre="Supprimer mon compte" danger onPress={() => aller('/parametres/compte')} />
        </Groupe>
      </ScrollView>
    </View>
  );
}

// Les icônes des lignes (tracés SVG 24×24, trait fin), une par ligne.
const ICONES = {
  profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6',
  physio: 'M3 12h4l2-6 4 12 2-6h6',
  zones: 'M4 18h4v-5H4zM10 18h4V8h-4zM16 18h4V4h-4z',
  sports: 'M7 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM7 17l4-8h4l2 8M11 9l-1-3h3',
  strava: 'M5 12a7 7 0 0 1 12-5l2-2v5h-5l2-2a5 5 0 1 0 1 7',
  theme: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
  mdp: 'M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3',
  exporter: 'M12 4v11m0 0-4-4m4 4 4-4M5 20h14',
  confidentialite: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  sortir: 'M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9',
  supprimer: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12',
} as const;
type Icone = keyof typeof ICONES;

// Une icône dans un carré de 32 pt (rayon 6), fond neutre : jamais de couleur de sport ici.
function PastilleIcone({ nom, couleur }: { nom: Icone; couleur?: string }) {
  const p = usePalette();
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.icone, { backgroundColor: p.surface2 }]}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Path d={ICONES[nom]} stroke={couleur ?? p.texte} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

// Un groupe de lignes : une étiquette en micro-capitales, puis un bloc de lignes séparées par un trait fin.
function Groupe({ titre, children }: { titre: string; children: ReactNode }) {
  const p = usePalette();
  const lignes = (Array.isArray(children) ? children : [children]).filter(Boolean);
  return (
    <View style={{ gap: espace.e2 }}>
      <Text accessibilityRole="header" style={[typo.micro, { color: p.texteMuet }]}>{titre.toUpperCase()}</Text>
      <View style={[styles.groupe, { backgroundColor: p.surface, borderColor: p.trait }]}>
        {lignes.map((l, i) => (
          <View key={i} style={i > 0 ? { borderTopWidth: 1, borderTopColor: p.trait } : undefined}>{l}</View>
        ))}
      </View>
    </View>
  );
}

// Une ligne de menu : icône, titre seul, puis un chevron (› ouvre un écran, ↗ ouvre le site). Cible de 56 pt au moins.
function Ligne({ icone, titre, onPress, danger, externe, droite, libelle }: { icone: Icone; titre: string; onPress: () => void; danger?: boolean; externe?: boolean; droite?: ReactNode; libelle?: string }) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={libelle ?? titre}
      accessibilityHint={externe ? 'Ouvre le site' : undefined}
      style={({ pressed }) => [styles.ligne, { backgroundColor: pressed ? p.surface2 : 'transparent' }]}
    >
      <PastilleIcone nom={icone} couleur={danger ? p.danger : undefined} />
      <Text numberOfLines={1} style={[typo.corpsFort, { color: danger ? p.danger : p.texte, flex: 1 }]}>{titre}</Text>
      {droite}
      {danger ? null : (
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Path d={externe ? 'M7 17L17 7M9 7h8v8' : 'M9 5l7 7-7 7'} stroke={p.texteMuet} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      )}
    </Pressable>
  );
}

// Apparence : Sombre ou Clair, gardé sur le téléphone. Le bouton actif est celui du thème en cours (celui du téléphone tant que rien n'est choisi).
function Apparence() {
  const p = usePalette();
  const clair = useColorScheme() === 'light';
  return (
    <View style={styles.ligne}>
      <PastilleIcone nom="theme" />
      <Text style={[typo.corpsFort, { color: p.texte, flex: 1 }]}>Apparence</Text>
      <View style={styles.choix} accessibilityRole="radiogroup">
        <Pastille role="radio" nom="Sombre" couleur={p.texte} actif={!clair} onPress={() => definirTheme('sombre')} aide="Thème sombre" />
        <Pastille role="radio" nom="Clair" couleur={p.texte} actif={clair} onPress={() => definirTheme('clair')} aide="Thème clair" />
      </View>
    </View>
  );
}


// La pastille d'état d'une connexion : verte connectée, rouge en erreur, grise absente
function PastilleEtat({ etat }: { etat: Connexion['etat'] }) {
  const p = usePalette();
  const c = etat === 'connecte' ? p.ok : etat === 'erreur' ? p.danger : p.traitFort;
  return <View accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.pastille, { backgroundColor: c }]} />;
}

const styles = StyleSheet.create({
  contenu: { paddingHorizontal: espace.e4, gap: espace.e4 },
  barre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  titreBarre: { flex: 1, textAlign: 'center' },
  entete: { flexDirection: 'row', alignItems: 'center', gap: espace.e3, borderWidth: 1, borderRadius: rayon.bloc, padding: 14 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  initiale: { fontFamily: police.titre800, fontSize: 22, lineHeight: 28 },
  groupe: { borderWidth: 1, borderRadius: rayon.carte, overflow: 'hidden' },
  ligne: { minHeight: 56, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icone: { width: 32, height: 32, borderRadius: rayon.l, alignItems: 'center', justifyContent: 'center' },
  pastille: { width: 14, height: 14, borderRadius: 7 },
  avis: { borderRadius: rayon.base, borderLeftWidth: 4, paddingHorizontal: 14, paddingVertical: 12 },
  choix: { flexDirection: 'row', gap: espace.e2, flexWrap: 'wrap' },
});
