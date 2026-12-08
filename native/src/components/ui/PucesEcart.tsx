import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Bloc } from '@/components/feuilles/Bloc';
import type { PuceEcart } from '@/data/calendrier/donnees-ecartees';
import { espace } from '@/theme/couleurs';
import { police, typo } from '@/theme/typo';
import { usePalette } from '@/theme/usePalette';
import { useToastErreur } from '@/stores/toast';

// « Compte dans mes calculs » : un mini tableau (maquette 8 du 8 déc. 2026, choisie par Yanis) : une ligne par donnée de l'activité, sa valeur, et un interrupteur.
// Interrupteur allumé : la donnée compte partout. Éteint : elle est écartée de tous les calculs (forme, niveau, records, charge, totaux), mais gardée en base.
interface Props {
  puces: PuceEcart[];
  /** La couleur du sport de l'activité. */
  couleur: string;
  /** Touche d'une ligne : écarte la donnée, ou la remet. */
  onBasculer: (puce: PuceEcart) => void;
  erreur?: string;
}

export function PucesEcart({ puces, couleur, onBasculer, erreur }: Props) {
  const p = usePalette();
  useToastErreur(erreur);
  return (
    <Bloc titre="Compte dans mes calculs">
      <View>
        <View style={styles.entete}>
          <Text style={[typo.micro, styles.colDonnee, { color: p.texteMuet }]}>DONNÉE</Text>
          <Text style={[typo.micro, styles.colValeur, { color: p.texteMuet }]}>VALEUR</Text>
          <Text numberOfLines={1} style={[typo.micro, styles.colCompte, { color: p.texteMuet, textAlign: 'right' }]}>COMPTE</Text>
        </View>
        {puces.map((puce) => (
          // Toute la ligne se touche (cible de 52 pt) ; l'interrupteur n'est là que pour montrer l'état
          <Pressable
            key={puce.cle}
            onPress={() => onBasculer(puce)}
            accessibilityRole="switch"
            accessibilityState={{ checked: !puce.ecartee }}
            accessibilityLabel={`${puce.libelle}, ${puce.valeur}, ${puce.ecartee ? 'écartée de tes calculs' : 'compte dans tes calculs'}`}
            style={[styles.ligne, { borderTopColor: p.trait }]}
          >
            <Text style={[typo.corpsFort, styles.colDonnee, puce.ecartee ? { color: p.texteMuet, textDecorationLine: 'line-through' } : { color: p.texte }]}>{puce.libelle}</Text>
            <Text style={[typo.corps, styles.colValeur, { color: p.texteDoux }, puce.ecartee ? { textDecorationLine: 'line-through' } : null]}>{puce.valeur}</Text>
            <View style={styles.colCompte} pointerEvents="none">
              <Switch style={styles.interrupteur} value={!puce.ecartee} trackColor={{ true: couleur, false: p.traitFort }} ios_backgroundColor={p.traitFort} accessible={false} />
            </View>
          </Pressable>
        ))}
      </View>
      {erreur ? null : <Text style={[typo.petit, { color: p.texteDoux, marginTop: espace.e2 }]}>Écarte une donnée fausse (GPS faussé, montre oubliée) : elle ne compte plus dans tes calculs.</Text>}
    </Bloc>
  );
}

const styles = StyleSheet.create({
  entete: { flexDirection: 'row', alignItems: 'center', paddingBottom: 6 },
  ligne: { minHeight: 52, flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth },
  colDonnee: { flex: 1, fontFamily: police.texte600 },
  colValeur: { width: 92 },
  colCompte: { width: 72, alignItems: 'flex-end' },
  // L'interrupteur du système fait 51 pt de large : on le réduit pour qu'il reste dans la carte
  interrupteur: { transform: [{ scale: 0.85 }], marginRight: -4 },
});
