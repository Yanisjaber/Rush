import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bouton } from '@/components/ui/Bouton';
import { EcranSection } from '@/components/ecrans/EcranSection';
import { Bloc } from '@/components/feuilles/Bloc';
import { compterDonnees, exporterEtPartager } from '@/data/acces/api/export';
import { CHOIX_EXPORT, type CategorieExport } from '@/data/acces/export-donnees';
import { useAuth } from '@/stores/auth';
import { espace } from '@/theme/couleurs';
import { typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Exporter mes données, dans l'app : on coche ce qu'on veut, le fichier JSON est écrit sur le téléphone puis la feuille de partage iOS s'ouvre.
export default function Export() {
  const p = usePalette();
  const { session } = useAuth();
  const userId = session?.user.id ?? '';
  const email = session?.user.email ?? '';
  const [choisies, setChoisies] = useState<CategorieExport[]>(CHOIX_EXPORT.filter((c) => c.parDefaut).map((c) => c.id));
  const [nombres, setNombres] = useState<Partial<Record<CategorieExport, number>>>({});
  const [enCours, setEnCours] = useState(false);
  const [pct, setPct] = useState(0);
  const [etape, setEtape] = useState('');
  const [erreur, setErreur] = useState('');
  const [avis, setAvis] = useState('');

  useEffect(() => {
    if (!userId) return;
    let actif = true;
    void compterDonnees(userId).then((n) => actif && setNombres(n));
    return () => {
      actif = false;
    };
  }, [userId]);

  const basculer = (id: CategorieExport) => setChoisies((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  async function exporter() {
    if (enCours || !userId || choisies.length === 0) return;
    setEnCours(true);
    setErreur('');
    setAvis('');
    setPct(0);
    const r = await exporterEtPartager(userId, email, choisies, (x, t) => {
      setPct(x);
      setEtape(t);
    });
    setEnCours(false);
    if (!r.ok) return setErreur(r.message);
    if (r.avertissements.length) setAvis(`Export incomplet : ${r.avertissements.join(', ')} n'ont pas pu être lues en entier.`);
  }

  return (
    <EcranSection>
      <Bloc titre="Exporter mes données">
        <Text style={[typo.petit, { color: p.texteDoux, marginBottom: espace.e3 }]}>Un fichier JSON créé sur ton téléphone. Tu choisis ensuite où l'envoyer (Fichiers, AirDrop, mail). Rien n'est envoyé à Rush.</Text>
        <View style={[styles.liste, { borderColor: p.trait }]}>
          {CHOIX_EXPORT.map((c, i) => {
            const on = choisies.includes(c.id);
            const n = nombres[c.id];
            return (
              <Pressable
                key={c.id}
                onPress={() => basculer(c.id)}
                disabled={enCours}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on, disabled: enCours }}
                accessibilityLabel={`${c.titre}. ${c.detail}`}
                style={[styles.ligne, i > 0 && { borderTopWidth: 1, borderTopColor: p.trait }]}
              >
                <View style={[styles.case, { borderColor: on ? p.texte : p.contourChamp, backgroundColor: on ? p.texte : 'transparent' }]}>
                  {on ? <Text style={{ color: p.fond, fontSize: 14, lineHeight: 16 }}>✓</Text> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typo.corpsFort, { color: p.texte }]}>{c.titre}</Text>
                  <Text style={[typo.petit, { color: p.texteMuet }]}>{c.detail}</Text>
                </View>
                {n != null && c.id !== 'streams' ? <Text style={[typo.petit, { color: p.texteMuet }]}>{n}</Text> : null}
              </Pressable>
            );
          })}
        </View>

        {enCours ? (
          <View accessibilityLiveRegion="polite" style={{ gap: espace.e2, marginTop: espace.e3 }}>
            <Text style={[typo.corpsFort, { color: p.texte }]}>{etape}</Text>
            <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }} style={[styles.piste, { backgroundColor: p.trait }]}>
              <View style={{ width: `${pct}%`, height: '100%', backgroundColor: p.texte, borderRadius: 4 }} />
            </View>
            <Text style={[typo.petit, { color: p.texteDoux }]}>Ne ferme pas l'app.</Text>
          </View>
        ) : (
          <View style={{ gap: espace.e3, marginTop: espace.e3 }}>
            {erreur ? <Text accessibilityRole="alert" style={[typo.petit, { color: p.danger }]}>{erreur}</Text> : null}
            {avis ? <Text accessibilityRole="alert" style={[typo.petit, { color: p.alerte }]}>{avis}</Text> : null}
            <Bouton onPress={() => void exporter()} disabled={choisies.length === 0}>Exporter et partager</Bouton>
          </View>
        )}
      </Bloc>
    </EcranSection>
  );
}

const styles = StyleSheet.create({
  liste: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  ligne: { minHeight: 56, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  case: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  piste: { height: 8, borderRadius: 4, overflow: 'hidden' },
});
