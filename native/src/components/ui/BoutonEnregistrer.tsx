import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BoutonNatif } from '@/components/ui/BoutonNatif';
import { usePalette } from '@/theme/usePalette';

// Le bouton « Enregistrer » de toute l'app. Il remplace le bouton + la phrase verte :
//  - repos : « Enregistrer » (grisé tant que rien n'a changé) ;
//  - en cours : « Enregistrement… » ;
//  - réussi : il devient vert avec une coche et « Enregistré » (0,3 s), puis la page se ferme.
// `onEnregistrer` rend true si c'est enregistré (sinon le bouton redevient normal et l'écran montre son erreur).
export const DELAI_FERMETURE_MS = 300;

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
  // Page ouverte depuis l'Accueil (paramètre `depuis=accueil`) : on y retourne directement, pas à la liste des Paramètres
  const { depuis } = useLocalSearchParams<{ depuis?: string }>();
  const [fait, setFait] = useState(false);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (minuteur.current) clearTimeout(minuteur.current);
  }, []);

  async function appuyer() {
    if (fait || envoi || inactif) return;
    if (!(await onEnregistrer())) return;
    setFait(true);
    if (fermer) minuteur.current = setTimeout(() => (depuis === 'accueil' ? router.dismissTo('/') : router.canGoBack() ? router.back() : setFait(false)), DELAI_FERMETURE_MS);
    else minuteur.current = setTimeout(() => setFait(false), DELAI_FERMETURE_MS * 2);
  }

  // Le vrai bouton d'Apple (verre iOS 26) via BoutonNatif ; une pastille ronde et lisible ailleurs. Au repos neutre (texte du thème), vert une fois enregistré.
  const grise = (inactif || envoi) && !fait;
  return (
    <BoutonNatif
      taille="grand"
      libelle={fait ? '✓ Enregistré' : libelle}
      accessibilityLabel={fait ? 'Enregistré' : libelle}
      onPress={() => void appuyer()}
      teinte={fait ? p.ok : p.texte}
      couleurTexte={fait ? p.encreSurCouleur : p.fond}
      desactive={grise}
      enCours={envoi && !fait}
    />
  );
}
