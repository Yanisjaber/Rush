import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { rayon } from '@/theme/couleurs';
import { police } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Le bouton « Enregistrer » de toute l'app. Il remplace le bouton + la phrase verte :
//  - repos : « Enregistrer » (grisé tant que rien n'a changé) ;
//  - en cours : « Enregistrement… » ;
//  - réussi : il devient vert avec une coche et « Enregistré » (0,9 s), puis la page se ferme.
// `onEnregistrer` rend true si c'est enregistré (sinon le bouton redevient normal et l'écran montre son erreur).
export const DELAI_FERMETURE_MS = 900;

interface Props {
  onEnregistrer: () => Promise<boolean>;
  envoi?: boolean;
  /** Rien à enregistrer : le bouton est grisé */
  inactif?: boolean;
  libelle?: string;
  /** Ferme la page après l'enregistrement (par défaut oui) */
  fermer?: boolean;
}

export function BoutonEnregistrer({ onEnregistrer, envoi = false, inactif = false, libelle = 'Enregistrer', fermer = true }: Props) {
  const p = usePalette();
  const router = useRouter();
  const [fait, setFait] = useState(false);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (minuteur.current) clearTimeout(minuteur.current);
  }, []);

  async function appuyer() {
    if (fait || envoi || inactif) return;
    if (!(await onEnregistrer())) return;
    setFait(true);
    if (fermer) minuteur.current = setTimeout(() => (router.canGoBack() ? router.back() : setFait(false)), DELAI_FERMETURE_MS);
    else minuteur.current = setTimeout(() => setFait(false), DELAI_FERMETURE_MS * 2);
  }

  const grise = (inactif || envoi) && !fait;
  const texte = fait ? '✓ Enregistré' : envoi ? 'Enregistrement…' : libelle;
  return (
    <Pressable
      onPress={() => void appuyer()}
      disabled={grise || fait}
      accessibilityRole="button"
      accessibilityState={{ disabled: grise }}
      accessibilityLabel={fait ? 'Enregistré' : texte}
      accessibilityLiveRegion="polite"
      style={({ pressed }) => [styles.bouton, { backgroundColor: fait ? p.ok : p.texte, opacity: grise ? 0.45 : pressed ? 0.7 : 1 }]}
    >
      <Text style={[styles.texte, { color: fait ? p.encreSurCouleur : p.fond }]}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: { minHeight: 44, paddingHorizontal: 12, borderRadius: rayon.base, alignItems: 'center', justifyContent: 'center' },
  texte: { fontFamily: police.texte600, fontSize: 14, lineHeight: 20 },
});
