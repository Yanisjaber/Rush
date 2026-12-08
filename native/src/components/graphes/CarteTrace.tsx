import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Polyline } from 'react-native-svg';
import type { PointCarte, RegionCarte } from '@/data/calendrier/apercu-import';
import { fleches as flechesDuTrace, reperesKm, type Zone } from '@/data/calendrier/carte-reperes';
import { rayon } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { RepliSiErreur } from '@/components/ecrans/RepliSiErreur';
import { useSchemaClair } from '@/theme/schema';

// La carte d'un parcours : Apple Plans sur iPhone (react-native-maps), avec la trace dans la couleur du sport, un point de départ et un point d'arrivée.
// Le module natif est chargé au moment d'afficher la carte : tant que l'app n'a pas été reconstruite avec lui, on dessine la trace seule (sans fond de carte).
interface Props {
  trace: PointCarte[];
  region: RegionCarte;
  couleur: string;
  hauteur?: number;
  /** La carte remplit tout son parent (plein fond, sans coins arrondis), au lieu d'avoir une hauteur. */
  plein?: boolean;
  /** Un point à montrer sur la trace (le curseur du profil d'altitude). */
  curseur?: PointCarte | null;
  /** La distance réelle de la sortie (km) : les repères de kilomètre s'y calent (sinon, la longueur du tracé GPS). */
  distanceKm?: number | null;
  /** Ce qui masque la carte en haut (en-tête) et en bas (feuille), en pixels : la trace est cadrée entière dans la zone libre. */
  marges?: { haut: number; bas: number };
}

export function CarteTrace(props: Props) {
  const p = usePalette();
  const { hauteur = 240, plein } = props;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Carte du parcours" style={plein ? [StyleSheet.absoluteFill, { backgroundColor: p.surface2 }] : [styles.cadre, { height: hauteur, backgroundColor: p.surface2 }]}>
      <RepliSiErreur repli={<TraceSeule {...props} />}>
        <CarteNative {...props} />
      </RepliSiErreur>
    </View>
  );
}

function CarteNative({ trace, region, couleur, curseur, marges, plein, distanceKm }: Props) {
  const p = usePalette();
  const sombre = !useSchemaClair();
  const [cartes, setCartes] = useState<typeof import('react-native-maps') | null | false>(null);
  const [zone, setZone] = useState<Zone | null>(null); // la zone visible : les flèches de sens n'apparaissent qu'en zoomant
  const reperes = useMemo(() => reperesKm(trace, distanceKm), [trace, distanceKm]);
  // L'étendue de la trace (en degrés) : tant que la carte montre à peu près toute la trace, pas de flèches ; elles viennent quand on zoome
  const etendue = useMemo(() => {
    const lats = trace.map((t) => t.latitude);
    const lons = trace.map((t) => t.longitude);
    return Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lons) - Math.min(...lons));
  }, [trace]);
  // Une flèche tous les ~50 points d'écran : le pas en mètres suit la hauteur de la carte visible
  const fleches = useMemo(() => (zone && etendue > 0 && zone.latitudeDelta < etendue * 0.6 ? flechesDuTrace(trace, zone, (zone.latitudeDelta * 111320) / 16) : []), [trace, zone, etendue]);
  const carte = useRef<{ fitToCoordinates: (points: PointCarte[], options: { edgePadding: { top: number; right: number; bottom: number; left: number }; animated: boolean }) => void } | null>(null);
  // Cadre toute la trace dans la zone libre (sous l'en-tête, au-dessus de la feuille) : au chargement de la carte, puis quand la trace ou les marges changent
  const ajuster = () => {
    if (!marges || !carte.current || trace.length < 2) return;
    carte.current.fitToCoordinates(trace, { edgePadding: { top: marges.haut + 24, bottom: marges.bas + 24, left: 32, right: 32 }, animated: false });
  };
  useEffect(ajuster, [trace, marges?.haut, marges?.bas, cartes]); // eslint-disable-line react-hooks/exhaustive-deps
  // Au chargement, la carte et la feuille du bas n'ont pas encore leur taille définitive (le profil arrive après) : un premier cadrage trop tôt laissait la trace décentrée ou cachée.
  // On recadre donc quand la mise en page s'est posée, tant que la personne n'a pas touché la carte.
  const touchee = useRef(false);
  useEffect(() => {
    if (!marges || !cartes) return;
    const minuteurs = [150, 500, 1200].map((ms) =>
      setTimeout(() => {
        if (!touchee.current) ajuster();
      }, ms),
    );
    return () => minuteurs.forEach(clearTimeout);
  }, [trace, marges?.haut, marges?.bas, cartes]); // eslint-disable-line react-hooks/exhaustive-deps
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
  if (cartes === false) throw new Error('react-native-maps indisponible'); // → le garde-fou affiche la trace seule
  if (!cartes) return null;
  const { default: MapView, Polyline: Ligne, Marker } = cartes;
  const point = (fond: string) => <View style={[styles.point, { backgroundColor: fond, borderColor: p.fond }]} />;
  return (
    <MapView
      ref={(m) => {
        carte.current = m as typeof carte.current;
      }}
      onMapReady={ajuster}
      onLayout={() => {
        if (!touchee.current) ajuster();
      }}
      onPanDrag={() => {
        touchee.current = true;
      }}
      onRegionChangeComplete={(r) => setZone({ latitude: r.latitude, longitude: r.longitude, latitudeDelta: r.latitudeDelta, longitudeDelta: r.longitudeDelta })}
      style={StyleSheet.absoluteFill}
      initialRegion={region}
      userInterfaceStyle={sombre ? 'dark' : 'light'}
      // La carte se déplace et se zoome au doigt (la trace est cadrée au départ). Le retour en arrière se fait par le bord gauche de l'écran, géré par iOS avant la carte.
      scrollEnabled
      zoomEnabled
      rotateEnabled={false}
      pitchEnabled={false}
      showsUserLocation={false}
      toolbarEnabled={false}
    >
      <Ligne coordinates={trace} strokeColor={couleur} strokeWidth={4} lineCap="round" lineJoin="round" />
      <Marker coordinate={trace[0]} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} accessibilityLabel="Départ">
        {point(p.texte)}
      </Marker>
      <Marker coordinate={trace[trace.length - 1]} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} accessibilityLabel="Arrivée">
        {point(couleur)}
      </Marker>
      {reperes.map((r, i) => (
        <Marker key={`km${i}`} coordinate={r.point} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} accessibilityLabel={`Repère ${r.texte}`}>
          <View style={styles.plaque}>
            <Text style={[typo.micro, styles.texteRepere]}>{r.texte}</Text>
          </View>
        </Marker>
      ))}
      {fleches.map((f) => (
        // La clé suit la position et le cap : le marqueur n'est pas redessiné (tracksViewChanges), il faut donc un nouveau marqueur quand la flèche change
        <Marker key={`fl${f.point.latitude},${f.point.longitude},${Math.round(f.cap)}`} coordinate={f.point} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} accessible={false}>
          <Svg width={22} height={22} viewBox="-11 -11 22 22">
            {/* Une flèche fine, tournée selon le cap (Apple Plans ne tourne pas les marqueurs) : liseré sombre dessous pour rester lisible sur la trace */}
            <G rotation={f.cap}>
              <Path d="M0 7 V-6 M-5 -1 L0 -6 L5 -1" fill="none" stroke="#0b0c10" strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M0 7 V-6 M-5 -1 L0 -6 L5 -1" fill="none" stroke="#fff" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
            </G>
          </Svg>
        </Marker>
      ))}
      {curseur ? (
        <Marker coordinate={curseur} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false} accessibilityLabel="Position sur le profil" zIndex={10}>
          <View style={[styles.curseur, { backgroundColor: p.texte, borderColor: couleur }]} />
        </Marker>
      ) : null}
    </MapView>
  );
}

// Repli : la trace seule, projetée à plat (la longitude est raccourcie selon la latitude pour que la forme reste juste).
function TraceSeule({ trace, region, couleur }: Props) {
  const p = usePalette();
  const L = 320;
  const H = 240;
  const k = Math.cos((region.latitude * Math.PI) / 180);
  const x = (lon: number) => (lon - region.longitude) * k;
  const y = (lat: number) => -(lat - region.latitude);
  const xs = trace.map((t) => x(t.longitude));
  const ys = trace.map((t) => y(t.latitude));
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const echelle = Math.min((L - 32) / Math.max(maxX - minX, 1e-9), (H - 32) / Math.max(maxY - minY, 1e-9));
  const ox = (L - (maxX - minX) * echelle) / 2 - minX * echelle;
  const oy = (H - (maxY - minY) * echelle) / 2 - minY * echelle;
  const pts = xs.map((px, i) => `${(px * echelle + ox).toFixed(1)},${(ys[i] * echelle + oy).toFixed(1)}`);
  const [dx, dy] = pts[0].split(',').map(Number);
  const [fx, fy] = pts[pts.length - 1].split(',').map(Number);
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${L} ${H}`}>
        <Polyline points={pts.join(' ')} fill="none" stroke={couleur} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={dx} cy={dy} r={6} fill={p.texte} stroke={p.fond} strokeWidth={2} />
        <Circle cx={fx} cy={fy} r={6} fill={couleur} stroke={p.fond} strokeWidth={2} />
      </Svg>
      <Text style={[typo.micro, styles.note, { color: p.texteMuet }]}>Trace sans fond de carte</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: { borderRadius: rayon.bloc, overflow: 'hidden' },
  point: { width: 16, height: 16, borderRadius: 8, borderWidth: 3 },
  curseur: { width: 22, height: 22, borderRadius: 11, borderWidth: 5 },
  note: { position: 'absolute', left: 12, bottom: 8 },
  // Le repère de kilomètre : une plaque sombre à fin liseré blanc (maquette 6 du 8 déc. 2026)
  plaque: { backgroundColor: '#0b0c10', borderColor: '#fff', borderWidth: 1.2, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  texteRepere: { color: '#fff', fontFamily: police.texte600, fontSize: 11, lineHeight: 14, textTransform: 'none', letterSpacing: 0 },
});
