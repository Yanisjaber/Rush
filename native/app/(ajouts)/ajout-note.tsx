import { useRouter } from 'expo-router';
import { useState } from 'react';
import { BOUTON_AJOUT, ChampsNote } from '@/components/champs/ChampsNote';
import { EcranAjout } from '@/components/ecrans/EcranAjout';
import { formulaireNoteVide, validerNote } from '@/data/calendrier/ajouts';
import { useAjouts } from '@/hooks/useAjouts';
import { useDateAjout } from '@/hooks/useDateAjout';
import { useGardeSortie } from '@/hooks/useGardeSortie';
import { dateIsoLocale } from '@/data/outils/format';

// Ajouter une note (une ligne de day_notes) : une note, une maladie, une blessure ou une indisponibilité, avec le détail propre à chaque type et une période.
export default function EcranAjoutNote() {
  const router = useRouter();
  const { creerNote } = useAjouts();
  const [f, setF] = useState(formulaireNoteVide(useDateAjout()));
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);
  const autoriser = useGardeSortie(f);

  const change = (suite: typeof f) => {
    setF(suite);
    setErreur('');
  };

  async function enregistrer(): Promise<boolean> {
    const r = validerNote(f, undefined, dateIsoLocale());
    if (!r.ok) {
      setErreur(r.erreur);
      return false;
    }
    setEnCours(true);
    const e = await creerNote(r.ligne);
    setEnCours(false);
    if (e) {
      setErreur(e);
      return false;
    }
    autoriser();
    return true;
  }

  return (
    <EcranAjout bouton={BOUTON_AJOUT[f.type]} boutonFixe enCours={enCours} erreur={erreur} onValider={enregistrer}>
      <ChampsNote f={f} change={change} />
    </EcranAjout>
  );
}
