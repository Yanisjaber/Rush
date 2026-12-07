import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { PointGps } from '@/data/sports/enregistrement-activite';
import { rayon } from '@/theme/couleurs';
import { usePalette } from '@/theme/usePalette';
import { RepliSiErreur } from '@/components/ecrans/RepliSiErreur';
import { useSchemaClair } from '@/theme/schema';

// La carte en direct de l'enregistreur : Apple Plans (react-native-maps) qui suit ta position, avec le parcours déjà fait en couleur du sport.
// Le module natif est chargé à la demande ; s'il manque, `repli` (la trace dessinée seule) prend la place.
interface Props {
  points: PointGps[];
  couleur: string;
  hauteur?: number;
  repli: React.ReactNode;
}

export function CarteDirect({ points, couleur, hauteur = 240, repli }: Props) {
  const p = usePalette();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Carte du parcours en direct" style={[styles.cadre, { height: hauteur, backgroundColor: p.surface2 }]}>
      <RepliSiErreur repli={repli}>
        <Carte points={points} couleur={couleur} />
      </RepliSiErreur>
    </View>
  );
}

function Carte({ points, couleur }: { points: PointGps[]; couleur: string }) {
  const sombre = !useSchemaClair();
  const [cartes, setCartes] = useState<typeof import('react-native-maps') | null | false>(null);
  useEffect(() => {
    let vivant = true;
    import('react-native-maps').then(
      (m) => vivant && setCartes(m),
      () => vivant && setCartes(false),
    );
    return () => {
      vivant = false;
    };
  }, []);
  // Le parcours allégé (un point sur n au-delà de 400) pour que la carte reste fluide sur une longue sortie
  const trace = useMemo(() => {
    const pas = Math.max(1, Math.floor(points.length / 400));
    return points.filter((_, i) => i % pas === 0 || i === points.length - 1).map((q) => ({ latitude: q.lat, longitude: q.lon }));
  }, [points]);
  if (cartes === false) throw new Error('react-native-maps indisponible'); // → le garde-fou affiche la trace seule
  if (!cartes) return null;
  const { default: MapView, Polyline } = cartes;
  const dernier = trace.length ? trace[trace.length - 1] : null;
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={{ latitude: dernier?.latitude ?? 46.6, longitude: dernier?.longitude ?? 2.4, latitudeDelta: dernier ? 0.006 : 8, longitudeDelta: dernier ? 0.006 : 8 }}
      userInterfaceStyle={sombre ? 'dark' : 'light'}
      showsUserLocation
      followsUserLocation
      showsCompass={false}
      rotateEnabled={false}
      pitchEnabled={false}
      toolbarEnabled={false}
    >
      {trace.length >= 2 ? <Polyline coordinates={trace} strokeColor={couleur} strokeWidth={5} lineCap="round" lineJoin="round" /> : null}
    </MapView>
  );
}

const styles = StyleSheet.create({
  cadre: { borderRadius: rayon.bloc, overflow: 'hidden' },
});
