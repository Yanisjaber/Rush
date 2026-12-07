import type { Palette } from '@/theme/couleurs';
import { espace } from '@/theme/couleurs';

// L'en-tête de toutes les pages poussées de l'app, réglé à UN seul endroit : flèche de retour native en haut à gauche (sans texte), titre au centre
// en Bricolage 700, pas d'ombre. Les écrans ne le recopient plus : ils appellent `optionsEntete(palette, 'Titre')`.
//
// `transparent` : le fond de l'écran passe derrière l'en-tête (les Paramètres, dont le dégradé ne doit pas être coupé par un bandeau).

/** La marge latérale des pages (contenu défilant) : la même sur tous les écrans. */
export const MARGE_PAGE = espace.e4;
/** L'espace entre l'en-tête (ou la barre du haut) et le premier bloc d'une page. */
export const HAUT_PAGE = espace.e4;

export function optionsEntete(p: Pick<Palette, 'fond' | 'texte'>, titre?: string, transparent = false) {
  return {
    headerShown: true,
    ...(titre ? { title: titre } : {}),
    headerStyle: { backgroundColor: transparent ? 'transparent' : p.fond },
    ...(transparent ? { headerTransparent: true } : {}),
    headerTintColor: p.texte,
    headerTitleStyle: { fontFamily: 'BricolageGrotesque_700Bold' },
    headerBackButtonDisplayMode: 'minimal' as const,
    headerShadowVisible: false,
  };
}
