// Rush admin : page en LECTURE SEULE.
// - clé publique uniquement (la même que l'app, protégée par la RLS) ;
// - la session reste en mémoire (rien dans le stockage du navigateur) ;
// - tout texte venu du serveur passe par textContent, jamais par innerHTML.
'use strict';

const SUPABASE_URL = 'https://gfavgstyyaaidkpadkxz.supabase.co';
const CLE_PUBLIQUE = 'sb_publishable_vELRpICmyNukrxYCojbsIw_GzxeXGRk';
let jeton = null;

const $ = (id) => document.getElementById(id);
function el(tag, classe, texte) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = String(texte);
  return e;
}
const nombre = (n) => Number(n || 0).toLocaleString('fr-FR');
function depuis(iso) {
  if (!iso) return '—';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 90) return "à l'instant";
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  return `il y a ${Math.round(s / 86400)} j`;
}
const etat = (cls, symbole, mot) => el('span', cls, `${symbole} ${mot}`);

function tableau(entetes, lignes) {
  const t = el('table');
  const tr = el('tr');
  entetes.forEach((h) => tr.append(el('th', '', h)));
  t.append(tr);
  lignes.forEach((l) => {
    const r = el('tr');
    l.forEach((c) => { const td = el('td'); td.append(c instanceof Node ? c : document.createTextNode(String(c))); r.append(td); });
    t.append(r);
  });
  const boite = el('div', 'tab');
  boite.append(t);
  return boite;
}
function remplir(id, noeud) { const b = $(id); b.replaceChildren(noeud); }

async function appeler(chemin, options) {
  const r = await fetch(SUPABASE_URL + chemin, options);
  return { statut: r.status, corps: await r.json().catch(() => ({})) };
}

async function seConnecter(email, mdp) {
  const { statut, corps } = await appeler('/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: mdp }),
  });
  if (statut !== 200 || !corps.access_token) throw new Error('Identifiants refusés.');
  jeton = corps.access_token;
}

const NOMS = { strava: 'Strava', polar: 'Polar', withings: 'Withings', garmin: 'Garmin', whoop: 'Whoop' };
const REFS = [
  ['Supabase Auth', "E-mail de chaque compte (connexion, confirmation)"],
  ['Brevo (SMTP)', "Expéditeur des e-mails de confirmation, modèles dans supabase/email-templates/"],
  ['Strava, Polar, Withings', "Compte tiers de l'athlète, lié à l'e-mail du compte tiers"],
  ['Apple Developer', 'Compte payé (TestFlight)'],
  ['Sentry', "Alertes de crash (à brancher)"],
  ['APP_REDIRECT_URL', "Adresse du site dans les liens des e-mails"],
];

function afficher(d) {
  $('maj').textContent = `Mis à jour ${depuis(d.genere_a)}`;
  const kpis = [
    ['Comptes', nombre(d.comptes.total), `+${d.comptes.nouveaux_7j} cette semaine`],
    ['Actifs 7 j', nombre(d.comptes.actifs_7j), d.comptes.total ? `${Math.round((100 * d.comptes.actifs_7j) / d.comptes.total)} %` : '—'],
    ['Séances importées', nombre(d.seances.total), `+${nombre(d.seances.dernieres_24h)} en 24 h`],
    ['E-mails non confirmés', nombre(d.comptes.non_confirmes), 'à relancer ou ignorer'],
  ];
  $('vue').replaceChildren(...kpis.map(([a, b, c]) => {
    const k = el('div', 'c');
    k.append(el('div', 'm', a), el('div', 'n', b), el('div', 'petit', c));
    return k;
  }));
  const apps = Object.keys(d.services);
  remplir('t-connexions', tableau(['Service', 'Comptes', 'Dernière synchro', 'Err.', 'État'],
    apps.length ? apps.map((a) => {
      const s = d.services[a];
      return [NOMS[a] || a, nombre(s.comptes), depuis(s.derniere_synchro), nombre(s.erreurs),
        s.erreurs ? etat('al', '▲', 'À surveiller') : etat('ok', '●', 'OK')];
    }) : [['Aucune connexion', '', '', '', '']]));
  remplir('t-coach', tableau(['Mesure', 'Valeur'], [
    ['Messages 24 h', nombre(d.coach.messages_24h)],
    ['Messages 30 jours', nombre(d.coach.messages_30j)],
    ['Comptes qui ont écrit (30 j)', nombre(d.coach.comptes_30j)],
    ['Messages au total', nombre(d.coach.messages_total)],
    ['Dépense du mois (USD)', d.coach.depense_mois_usd.toLocaleString('fr-FR', { minimumFractionDigits: 2 })],
  ]));
  remplir('t-comptes', tableau(['E-mail', 'Sources branchées', 'Inscrit', 'Dernière connexion', 'État'],
    d.liste.map((u) => [u.email, u.sources.map((s) => NOMS[s] || s).join(', ') || '—', depuis(u.inscrit), depuis(u.derniere_connexion),
      u.confirme ? etat('ok', '●', 'confirmé') : etat('al', '▲', 'non confirmé')])));
  remplir('t-apis', tableau(['Service', 'Rôle', 'Secrets', 'Joignable', 'Réponse'],
    d.apis.map((a) => [a.nom, a.role,
      a.secrets ? etat('ok', '●', 'posés') : etat('mu', '○', 'absents'),
      a.joignable === null ? etat('mu', '○', 'non testé') : a.joignable ? etat('ok', '●', 'oui') : etat('da', '✕', 'non'),
      a.ms == null ? '—' : `${a.ms} ms`])));
  const f = el('div', 'dm', d.fonctions.join(' · '));
  remplir('t-fonctions', f);
  remplir('t-refs', tableau(['Où', 'Rôle'], REFS));
}

async function charger() {
  const { statut, corps } = await appeler('/functions/v1/admin-stats', {
    method: 'POST',
    headers: { apikey: CLE_PUBLIQUE, Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (statut === 403) throw new Error("Ce compte n'est pas administrateur.");
  if (statut !== 200 || !corps.ok) throw new Error('Impossible de charger les chiffres.');
  afficher(corps);
}

$('form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  $('erreur').textContent = '';
  try {
    await seConnecter($('email').value, $('mdp').value);
    $('mdp').value = '';
    await charger();
    $('connexion').hidden = true;
    $('appli').hidden = false;
  } catch (e) {
    jeton = null;
    $('erreur').textContent = `✕ ${e.message}`;
  }
});
$('rafraichir').addEventListener('click', () => charger().catch((e) => { $('maj').textContent = `✕ ${e.message}`; }));
$('quitter').addEventListener('click', () => { jeton = null; $('appli').hidden = true; $('connexion').hidden = false; });
