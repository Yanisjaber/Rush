import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { SilhouetteCorps } from '@/components/corps/SilhouetteCorps';
import { infoPastille, musclesDeLaSeance } from '@/data/sports/muscles-seance';
import type { ResumeMuscle } from '@/data/sports/muscu';
import type { SerieForce } from '@/data/types';
import { espace, rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// La page 1 d'une séance de musculation : le mannequin de face et de dos, avec les muscles travaillés teintés (le plus sollicité à fond).
// Il prend toute la place libre au-dessus des chiffres : on mesure la zone, puis on prend la taille qui fait tenir les deux silhouettes (chacune est deux fois plus haute que large).
// Toucher un muscle travaillé ouvre une pastille à côté de lui (nom, % d'effort, nombre de séries) et éteint les autres muscles ; la retoucher, ou toucher à côté, la ferme.
const ECART = 8; // le même que celui de SilhouetteCorps
const LEGENDE = 28; // la place du mot « Face » ou « Dos » sous chaque silhouette
const LARGEUR_PASTILLE = 188;
const HAUTEUR_PASTILLE = 62;
const POINTE = 7; // la moitié du carré tourné qui fait la pointe
const ESPACE_POINTE = 16; // entre le doigt et la pastille
const ATTENUATION = 0.3; // les muscles non touchés gardent 30 % de leur teinte

const nombre = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','));

export function MannequinsSeance({ series, chargement, erreur }: { series: SerieForce[]; chargement: boolean; erreur: string }) {
  const p = usePalette();
  const [zone, setZone] = useState({ l: 0, h: 0 });
  const [choix, setChoix] = useState<{ slug: string; x: number; y: number } | null>(null);
  const conteneur = useRef<ComponentRef<typeof View>>(null);
  const muscles = useMemo(() => musclesDeLaSeance(series), [series]);
  const noms = useMemo(() => Object.values(muscles).sort((a, b) => b.pct - a.pct).map((m) => m.nom), [muscles]);
  // Un muscle touché : les autres s'éteignent (teinte réduite), pour voir lequel on regarde
  const affiches = useMemo<Record<string, ResumeMuscle>>(() => {
    if (!choix) return muscles;
    return Object.fromEntries(Object.entries(muscles).map(([slug, m]) => (slug === choix.slug ? [slug, m] : [slug, { ...m, pct: m.pct * ATTENUATION, portions: m.portions.map((q) => ({ ...q, pct: q.pct * ATTENUATION })) }])));
  }, [muscles, choix]);
  const info = choix ? infoPastille(muscles, choix.slug) : null;

  const surMesure = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setZone((z) => (Math.abs(z.l - width) < 1 && Math.abs(z.h - height) < 1 ? z : { l: width, h: height }));
  };
  const largeurFigure = Math.max(0, Math.min((zone.l - ECART) / 2, (zone.h - LEGENDE) / 2));

  const toucher = (slug: string, point: { pageX: number; pageY: number }) => {
    if (choix?.slug === slug) return setChoix(null);
    // L'endroit touché est donné à l'écran : on le ramène dans le repère de la zone pour y poser la pastille
    conteneur.current?.measureInWindow((ox, oy) => setChoix({ slug, x: point.pageX - ox, y: point.pageY - oy }));
  };

  // La pastille au-dessus du doigt (en dessous s'il n'y a pas la place), centrée sur lui mais gardée dans la zone ; la pointe vise le muscle
  const dessus = choix ? choix.y - ESPACE_POINTE - HAUTEUR_PASTILLE >= 4 : true;
  const gauche = choix ? Math.min(Math.max(choix.x - LARGEUR_PASTILLE / 2, 4), Math.max(4, zone.l - LARGEUR_PASTILLE - 4)) : 0;
  const haut = choix ? (dessus ? choix.y - ESPACE_POINTE - HAUTEUR_PASTILLE : choix.y + ESPACE_POINTE) : 0;

  return (
    <View ref={conteneur} onLayout={surMesure} style={styles.zone}>
      {chargement ? (
        <ActivityIndicator color={p.texteDoux} />
      ) : erreur ? (
        <Text accessibilityRole="alert" style={[typo.corps, { color: p.danger }]}>{erreur}</Text>
      ) : !series.length ? (
        <Text style={[typo.corps, { color: p.texteMuet, textAlign: 'center' }]}>Aucune série enregistrée pour cette séance : pas de muscles à montrer.</Text>
      ) : largeurFigure > 0 ? (
        <>
          {/* Toucher à côté d'un muscle ferme la pastille */}
          <Pressable accessible={false} onPress={() => setChoix(null)} style={[styles.fond, { width: largeurFigure * 2 + ECART }]}>
            <SilhouetteCorps muscles={affiches} onMuscle={toucher} etiquette={noms.length ? `Muscles travaillés pendant la séance : ${noms.join(', ')}` : 'Corps humain'} />
          </Pressable>
          {choix && info ? (
            <>
              <View pointerEvents="none" style={[styles.repere, { left: choix.x - 7, top: choix.y - 7, borderColor: p.texte }]} />
              <Pressable
                onPress={() => setChoix(null)}
                accessibilityRole="button"
                accessibilityLabel={`${info.nom} : ${info.pourcent} % d'effort dans la séance, ${nombre(info.series)} série${info.series > 1 ? 's' : ''}. Touche pour fermer.`}
                style={[styles.pastille, { left: gauche, top: haut, width: LARGEUR_PASTILLE, height: HAUTEUR_PASTILLE, backgroundColor: p.surface2, borderColor: p.traitFort }]}
              >
                <Text numberOfLines={1} style={[typo.corpsFort, { color: p.texte }]}>{info.nom}</Text>
                <Text numberOfLines={1} style={[typo.petit, { color: p.texteDoux, fontFamily: police.texte500 }]}>{info.pourcent} % · {nombre(info.series)} série{info.series > 1 ? 's' : ''}</Text>
                {/* La pointe, qui vise le muscle touché */}
                <View
                  style={[
                    styles.pointe,
                    { left: Math.min(Math.max(choix.x - gauche, 18), LARGEUR_PASTILLE - 18) - POINTE, backgroundColor: p.surface2, borderColor: p.traitFort },
                    dessus ? { bottom: -POINTE - 1, borderRightWidth: 1, borderBottomWidth: 1 } : { top: -POINTE - 1, borderLeftWidth: 1, borderTopWidth: 1 },
                  ]}
                />
              </Pressable>
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  zone: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fond: { alignItems: 'center' },
  repere: { position: 'absolute', width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  pastille: { position: 'absolute', borderRadius: rayon.carte, borderWidth: 1, paddingHorizontal: espace.e3, justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  pointe: { position: 'absolute', width: POINTE * 2, height: POINTE * 2, transform: [{ rotate: '45deg' }] },
});
