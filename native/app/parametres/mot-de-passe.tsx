import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { Bouton } from '@/components/ui/Bouton';
import { EcranSection } from '@/components/ecrans/EcranSection';
import { Bloc } from '@/components/feuilles/Bloc';
import { changerMotDePasse } from '@/data/acces/api';
import { evaluerMotDePasse } from '@/data/acces/mot-de-passe';
import { useAuth } from '@/stores/auth';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';

// Changer mon mot de passe, dans l'app : ancien (revérifié), nouveau avec jauge et règles en direct, confirmation.
export default function MotDePasse() {
  const p = usePalette();
  const { session } = useAuth();
  const email = session?.user.email ?? '';
  const [ancien, setAncien] = useState('');
  const [nouveau, setNouveau] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [afficher, setAfficher] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [fait, setFait] = useState(false);

  const evaluation = evaluerMotDePasse(nouveau, email);
  const differentAncien = nouveau.length > 0 && nouveau !== ancien;
  const identiques = confirmation.length > 0 && confirmation === nouveau;
  const pret = ancien.length > 0 && evaluation.valide && differentAncien && identiques && !enCours;

  async function enregistrer() {
    if (!pret) return;
    setEnCours(true);
    setErreur('');
    const r = await changerMotDePasse(email, ancien, nouveau);
    setEnCours(false);
    if (r.erreur) return setErreur(r.erreur);
    setAncien('');
    setNouveau('');
    setConfirmation('');
    setFait(true);
  }

  const regles = [...evaluation.regles, { id: 'different-ancien', texte: "Différent de l'ancien", ok: differentAncien }];

  return (
    <EcranSection>
      <Bloc titre="Changer mon mot de passe">
        {fait ? (
          <View accessibilityLiveRegion="polite" style={{ gap: espace.e2 }}>
            <Text style={[typo.corpsFort, { color: p.ok }]}>✓ Mot de passe changé</Text>
            <Text style={[typo.petit, { color: p.texteDoux }]}>Utilise-le dès ta prochaine connexion.</Text>
          </View>
        ) : (
          <View style={{ gap: espace.e3 }}>
            <ChampTexte etiquette="Ancien mot de passe" sur="surface" value={ancien} onChangeText={setAncien} secureTextEntry={!afficher} autoCapitalize="none" autoCorrect={false} autoComplete="current-password" textContentType="password" />
            <ChampTexte etiquette="Nouveau mot de passe" sur="surface" value={nouveau} onChangeText={setNouveau} secureTextEntry={!afficher} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" />

            {/* La jauge et les règles se cochent en tapant */}
            <View accessibilityLiveRegion="polite" style={{ gap: espace.e2 }}>
              <View style={styles.jauge} accessible accessibilityLabel={`Solidité du mot de passe : ${evaluation.force} sur 4`}>
                {[1, 2, 3, 4].map((i) => (
                  <View key={i} style={[styles.segment, { backgroundColor: i <= evaluation.force ? p.ok : p.trait }]} />
                ))}
              </View>
              {regles.map((r) => (
                <Text key={r.id} style={[typo.petit, { color: r.ok ? p.ok : p.texteMuet }]}>
                  {r.ok ? '✓ ' : '○ '}
                  {r.texte}
                </Text>
              ))}
            </View>

            <ChampTexte etiquette="Confirmer" sur="surface" value={confirmation} onChangeText={setConfirmation} secureTextEntry={!afficher} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" returnKeyType="done" onSubmitEditing={() => void enregistrer()} />
            {confirmation.length > 0 && !identiques ? <Text accessibilityRole="alert" style={[typo.petit, { color: p.danger }]}>Les deux mots de passe ne sont pas identiques.</Text> : null}

            <Pressable onPress={() => setAfficher((a) => !a)} accessibilityRole="button" accessibilityLabel={afficher ? 'Masquer les mots de passe' : 'Afficher les mots de passe'} style={styles.voir}>
              <Text style={[typo.petit, { color: p.texteDoux, fontFamily: police.texte600 }]}>{afficher ? 'Masquer' : 'Afficher'} les mots de passe</Text>
            </Pressable>

            {erreur ? <Text accessibilityRole="alert" style={[typo.petit, { color: p.danger }]}>{erreur}</Text> : null}
            <Bouton onPress={() => void enregistrer()} disabled={!pret}>{enCours ? 'Enregistrement…' : 'Changer mon mot de passe'}</Bouton>
          </View>
        )}
      </Bloc>
    </EcranSection>
  );
}

const styles = StyleSheet.create({
  jauge: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 5, borderRadius: 3 },
  voir: { minHeight: 44, justifyContent: 'center' },
});
