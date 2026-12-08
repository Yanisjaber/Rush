import { FondDegrade } from '@/components/ui/FondDegrade';
import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChampTexte } from '@/components/champs/ChampTexte';
import { connexion } from '@/stores/auth';
import { useParcoursDev } from '@/stores/apercu-dev';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { useToastErreur } from '@/stores/toast';
import { BoutonNatif } from '@/components/ui/BoutonNatif';

// Écran de connexion : e-mail et mot de passe.
// Le mot de passe n'est jamais journalisé ni gardé ailleurs que dans le champ : il part directement à Supabase.
export default function Connexion() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const parcoursDev = useParcoursDev();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  useToastErreur(erreur);
  const [nonActive, setNonActive] = useState(false); // compte créé mais jamais activé par le code
  const [envoi, setEnvoi] = useState(false);
  const champMdp = useRef<ComponentRef<typeof TextInput>>(null);

  async function valider() {
    if (envoi) return;
    setErreur('');
    setNonActive(false);
    setEnvoi(true);
    const r = await connexion(email, motDePasse);
    setEnvoi(false);
    if (!r.ok) {
      setErreur(r.message);
      setNonActive(!!r.nonActive);
    }
    // En cas de succès, le changement de session fait basculer l'app vers l'Accueil tout seul
  }

  // Pas de « padding » sur la vue : le ScrollView gère seul le clavier (automaticallyAdjustKeyboardInsets), en suivant son animation. Les deux ensemble faisaient sauter le champ.
  return (
    <KeyboardAvoidingView style={[styles.page, { backgroundColor: 'transparent' }]}>
      <FondDegrade />
      <ScrollView
        contentContainerStyle={[styles.contenu, { paddingTop: insets.top + espace.e5, paddingBottom: insets.bottom + espace.e5 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        automaticallyAdjustKeyboardInsets
      >
        <Text accessibilityRole="header" style={[styles.titre, { color: p.texte }]}>
          Rush
        </Text>
        {parcoursDev ? (
          <Text style={[typo.petit, { color: p.alerte, marginBottom: espace.e4 }]}>{"Aperçu (développement) : rien n'est créé. « Se connecter » avec n'importe quoi te rend ton compte."}</Text>
        ) : null}

        {/* Les mêmes champs que partout dans l'app (pastille centrée) */}
        <View style={{ gap: espace.e4 }}>
          <ChampTexte
            etiquette="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="toi@exemple.fr"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="username"
            keyboardType="email-address"
            returnKeyType="next"
            onSubmitEditing={() => champMdp.current?.focus()}
            accessibilityLabel="Adresse e-mail"
          />
          <ChampTexte
            ref={champMdp}
            etiquette="Mot de passe"
            value={motDePasse}
            onChangeText={setMotDePasse}
            placeholder="Ton mot de passe"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={valider}
            accessibilityLabel="Mot de passe"
          />
        </View>

        
        {nonActive ? (
          <Pressable
            onPress={() => router.push({ pathname: '/inscription', params: { email: email.trim(), etape: 'code' } })}
            accessibilityRole="link"
            style={styles.lien}
          >
            <Text style={[typo.corpsFort, { color: p.texte, textDecorationLine: 'underline' }]}>Entrer mon code d'activation</Text>
          </Pressable>
        ) : null}

        {/* Les deux boutons natifs (verre liquide sur iOS 26), collés l'un à l'autre : se connecter, ou créer un compte */}
        <View style={{ marginTop: espace.e5, gap: espace.e2 }}>
          <BoutonNatif taille="grand" libelle="Se connecter" teinte={p.texte} couleurTexte={p.fond} enCours={envoi} onPress={valider} />
          <BoutonNatif taille="grand" libelle="Créer un compte" teinte={p.surface2} couleurTexte={p.texte} desactive={envoi} onPress={() => router.push('/inscription')} />
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  contenu: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: espace.e5, maxWidth: 520, width: '100%', alignSelf: 'center' },
  titre: { fontFamily: police.titre800, fontSize: 56, lineHeight: 56, marginBottom: espace.e6, textAlign: 'center' },
  lien: { minHeight: 44, justifyContent: 'center' },
});
