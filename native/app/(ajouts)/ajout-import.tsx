import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ApercuImport } from '@/components/calendrier/ApercuImport';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { EcranAjout } from '@/components/ecrans/EcranAjout';
import { apercuImport, type ApercuImport as Apercu } from '@/data/calendrier/apercu-import';
import { nomDuType } from '@/data/sports/catalogue-sports';
import { formulaireSortieVide, refChargeDe, validerSortie } from '@/data/calendrier/ajouts';
import { formatDateCourte, dateIsoLocale } from '@/data/outils/format';
import { donneesAEcrire, lireActivite, TAILLE_MAX_IMPORT, versChamps, type ActiviteImportee, type ChampsImport, type DonneesImport } from '@/data/calendrier/import-activite';
import { nomDeFichier } from '@/data/outils/gpx';
import { useAjouts } from '@/hooks/useAjouts';
import { useReferences } from '@/hooks/useReferences';
import { garderImport, viderImport } from '@/stores/import-en-attente';
import { useMenu } from '@/stores/menu';
import { useDateAjout } from '@/hooks/useDateAjout';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Importer une activité déjà faite depuis un fichier .fit, .gpx ou .tcx (montre, Garmin Connect, Strava, Wahoo…). On lit le fichier, puis on ouvre « Activité faite »
// avec les champs remplis : l'utilisateur relit, corrige si besoin, et enregistre. Rien n'est écrit tant qu'il n'a pas validé.
export default function EcranAjoutImport() {
  const p = usePalette();
  const router = useRouter();
  const dateDepart = useDateAjout();
  const { creerSortie } = useAjouts();
  const { filtre, familles } = useMenu();
  const references = useReferences(); // la FTP et le seuil cardio du profil : la charge de l'activité importée se calcule avec
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);
  // Le fichier lu, en attente d'un choix dans la fenêtre d'aperçu (Enregistrer, Modifier ou Annuler)
  const [lu, setLu] = useState<{ activite: ActiviteImportee; donnees: DonneesImport; date: string; champs: ChampsImport; type: string; apercu: Apercu } | null>(null);
  const [erreurApercu, setErreurApercu] = useState('');
  const [enregistrement, setEnregistrement] = useState(false);

  // Le sélecteur de fichiers du système. Le module est chargé au moment du choix : tant que l'app n'a pas été reconstruite avec, on le dit clairement.
  async function choisir() {
    setErreur('');
    let selecteur: typeof import('expo-document-picker');
    try {
      selecteur = await import('expo-document-picker');
    } catch {
      return Alert.alert('Nouvelle version nécessaire', "Le choix d'un fichier demande de reconstruire l'app avec son module natif.");
    }
    setEnCours(true);
    try {
      const r = await selecteur.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true, multiple: false });
      if (r.canceled || !r.assets?.length) return;
      const fichier = r.assets[0];
      if (fichier.size != null && fichier.size > TAILLE_MAX_IMPORT) return setErreur('Le fichier est trop gros (5 Mo maximum).');
      const octets = new Uint8Array(await (await fetch(fichier.uri)).arrayBuffer());
      const lecture = lireActivite(octets);
      if (!lecture.ok) return setErreur(lecture.erreur);
      const { date, champs } = versChamps(lecture.activite);
      const donnees = donneesAEcrire(lecture.activite, nomDeFichier(fichier.name));
      garderImport(donnees); // utile si on choisit « Modifier » : l'écran de saisie les reprend
      const type = champs.type ?? formulaireSortieVide(filtre, familles).type; // sport du fichier, sinon celui de la barre du haut
      setErreurApercu('');
      setLu({ activite: lecture.activite, donnees, date: date ?? dateDepart, champs, type, apercu: apercuImport(lecture.activite, type) });
    } catch {
      setErreur('Impossible de lire ce fichier.');
    } finally {
      setEnCours(false);
    }
  }

  const nomSport = nomDuType;

  // « Enregistrer » dans la fenêtre : la même vérification et la même écriture que la saisie à la main
  async function enregistrer() {
    if (!lu || enregistrement) return;
    const formulaire = { ...formulaireSortieVide(filtre, familles), ...lu.champs, type: lu.type };
    const r = validerSortie(formulaire, lu.date, dateIsoLocale(new Date()), nomSport(lu.type), lu.donnees, refChargeDe(references));
    if (!r.ok) return setErreurApercu(r.erreur);
    setEnregistrement(true);
    const e = await creerSortie(r.ligne);
    setEnregistrement(false);
    if (e) return setErreurApercu(e);
    viderImport();
    router.back();
  }

  // « Modifier » : le formulaire « Activité faite », rempli. « replace » : en revenant en arrière on retombe sur le calendrier, pas sur ce choix de fichier.
  const modifier = () => lu && router.replace({ pathname: '/ajout-sortie', params: { date: lu.date, import: '1', ...lu.champs } });
  // « Annuler » jette le fichier lu : on demande d'abord confirmation
  const annuler = () =>
    Alert.alert('Abandonner l\'import ?', 'Le fichier lu ne sera pas enregistré.', [
      { text: 'Continuer', style: 'cancel' },
      {
        text: 'Abandonner',
        style: 'destructive',
        onPress: () => {
          viderImport();
          router.back();
        },
      },
    ]);

  return (
    <EcranAjout bouton="Choisir un fichier" boutonFixe enCours={enCours} erreur={erreur} onValider={async () => false} action={() => void choisir()}>
      {/* Un grand titre et une seule ligne (maquette 7 du 8 déc.) : le reste de l'explication est inutile, le bouton parle de lui-même */}
      <View style={styles.accueil}>
        <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>
          Un fichier,{'\n'}une activité.
        </Text>
        <Text style={[typo.corps, { color: p.texteDoux }]}>.fit, .gpx ou .tcx</Text>
      </View>
      {lu ? (
        <ApercuImport
          ouvert
          apercu={lu.apercu}
          sport={lu.type}
          nomSport={nomSport(lu.type)}
          quand={`${formatDateCourte(lu.date)}${lu.champs.heure ? ` · ${lu.champs.heure}` : ''}`}
          km={lu.activite.distanceKm}
          enCours={enregistrement}
          erreur={erreurApercu}
          onEnregistrer={() => void enregistrer()}
          onModifier={modifier}
          onAnnuler={annuler}
        />
      ) : null}
    </EcranAjout>
  );
}

const styles = StyleSheet.create({
  // Le titre est posé au tiers de la page, pas collé en haut
  accueil: { gap: 12, paddingTop: 120, paddingHorizontal: 6 },
  titre: { fontFamily: police.titre700, fontSize: 38, lineHeight: 42, letterSpacing: -0.5 },
});
