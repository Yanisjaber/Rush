// GÉNÉRÉ par supabase/scripts/generer-connaissances.mjs à partir de docs/ia/connaissances/<sport>/<partie>/*.md : NE PAS MODIFIER À LA MAIN.
// Pour changer une fiche : modifier le .md puis relancer le script.
import type { Fiche } from './connaissances.ts';

export const FICHES: Fiche[] = [
  {
    "id": "affutage",
    "dossier": "commun",
    "theme": "competition",
    "titre": "Affûtage avant une course",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "affûtage",
      "taper",
      "avant la course",
      "veille de course",
      "réduire le volume",
      "fraîcheur",
      "jour J",
      "objectif A"
    ],
    "preuve": "etabli",
    "maj": "2026-11-07",
    "essentiel": "- On **baisse le volume** dans les 1 à 2 semaines avant l'objectif, on **garde l'intensité** et la fréquence. Résultat : on arrive plus frais, sans perdre la forme.",
    "recherche": "- Méta-analyse sur les sportifs d'endurance (Wang et al., *PLOS ONE*, 2023) : une **baisse de volume de 41 à 60 %** améliore le contre-la-montre ; **8 à 14 jours** est la durée la plus efficace en cyclisme et en course.\n- Méta-analyse classique (Bosquet et al., 2007) : optimum de **2 semaines**, volume réduit de façon exponentielle de 41 à 60 %, **intensité et fréquence inchangées** (cette méta-analyse inclut des sprinters, d'où la mise à jour de 2023).\n- Revue narrative sur l'élite : fenêtre plus large de 6 à 28 jours, plutôt 6 à 21 (preuve plus faible).\n- Un affûtage mal exécuté peut annuler des gains d'entraînement.",
    "regles": "- Sur un objectif A (marathon, triathlon long) : démarrer l'affûtage environ **14 jours** avant, en réduisant progressivement ; sur un 10 km ou un format court : **7 à 10 jours** (pratique de terrain).\n- Garder deux ou trois séances avec quelques efforts à allure de course, courtes, pour garder le tonus.\n- **Ne pas** ajouter de nouveauté (matériel, nutrition, séance inconnue).\n- Prévenir que se sentir lourd ou nerveux est normal, et que la forme de fond (CTL) baisse légèrement tandis que la fraîcheur (TSB) monte.\n- Ne jamais proposer de séance de « rattrapage » dans les 7 derniers jours.",
    "pieges": "- Arrêter complètement à J-5.\n- Annoncer un gain précis en pourcentage : les chiffres de blogs ne sont pas vérifiés.",
    "sources": [
      {
        "titre": "Effects of tapering on performance in endurance athletes: a systematic review and meta-analysis (PLOS ONE, 2023)",
        "url": "https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0282838"
      },
      {
        "titre": "Effects of Tapering on Performance: a meta-analysis (Bosquet et al., 2007)",
        "url": "https://www.semanticscholar.org/paper/Effects-of-tapering-on-performance:-a-Bosquet-Montpetit/a41517ab5fa06b92568b861e2b1aa32b3003d214"
      },
      {
        "titre": "The Effects of Tapering on Performance in Elite Endurance Runners: A Systematic Review",
        "url": "https://www.academia.edu/35885593/The_Effects_of_Tapering_on_Performance_in_Elite_Endurance_Runners_A_Systematic_Review"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "allure-course-marathon",
    "dossier": "course",
    "theme": "competition",
    "titre": "Gérer son allure en course (marathon et au-delà)",
    "sports": [
      "course",
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "allure",
      "pacing",
      "negative split",
      "départ trop rapide",
      "marathon",
      "mur",
      "stratégie de course",
      "régularité",
      "jour de course"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Une allure **régulière** est associée aux meilleurs temps au marathon, à tous les niveaux.\n- Le « négatif split » (deuxième moitié plus rapide) est rare chez les amateurs et n'est **pas** automatiquement meilleur.",
    "recherche": "- Analyse à grande échelle des temps de passage (*PLOS ONE*, année non vérifiée) : l'allure **régulière** est la plus liée à de bonnes performances sur tout le spectre des participants. Selon la classification utilisée : 24,0 % des coureurs réguliers, 75,6 % qui ralentissent, **0,4 %** qui accélèrent.\n- Les records mondiaux suivent un profil régulier ou légèrement négatif (revue citée par une source secondaire).\n- Études **observationnelles** : l'allure régulière est associée à de bons temps, pas démontrée comme cause. Les définitions de « régulier » diffèrent selon les études.\n- Je n'ai rien trouvé dans cette recherche sur les allures de Daniels, les kilométrages hebdomadaires de Pfitzinger, ni sur la sortie longue (voir README, lacunes).",
    "regles": "- Conseiller un départ **légèrement prudent** (premiers kilomètres un peu plus lents que l'allure visée), puis régulier ; ne pas chercher à « gagner du temps » en début de course.\n- Ajuster l'allure cible à la **chaleur**, au vent et au dénivelé ; éviter de s'accrocher à un objectif chiffré dans des conditions défavorables.\n- Répéter cette allure à l'entraînement dans des séances spécifiques.\n- Ne pas promettre un temps précis : l'application ne prédit pas encore la performance (cadrage de la prédiction avec fourchette).",
    "pieges": "- Partir sur les allures des premiers kilomètres excités.\n- Faire une grosse séance dure la semaine précédente pour « se tester » (voir [[affutage]]).",
    "sources": [
      {
        "titre": "Pacing strategy patterns and performance outcomes in marathon running (PLOS ONE)",
        "url": "https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0352808"
      },
      {
        "titre": "Même étude (PMC)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13379030/"
      },
      {
        "titre": "The physiology and psychology of negative splits (2025)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12307312/"
      },
      {
        "titre": "Marathon pacing strategies: Is negative splitting really the holy grail?",
        "url": "https://www.statisticsviews.com/article/marathon-pacing-strategies-is-negative-splitting-really-the-holy-grail/"
      }
    ],
    "voirAussi": [
      "affutage"
    ]
  },
  {
    "id": "chaleur-altitude",
    "dossier": "commun",
    "theme": "environnement",
    "titre": "Chaleur et altitude",
    "sports": [
      "course",
      "velo",
      "triathlon",
      "natation"
    ],
    "motsCles": [
      "chaleur",
      "canicule",
      "acclimatation",
      "altitude",
      "stage en altitude",
      "live high train low",
      "sauna",
      "hydratation",
      "coup de chaleur",
      "hypoxie",
      "chaud",
      "chaude",
      "température",
      "soleil",
      "déshydratation"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- **Chaleur** : s'habituer prend environ **5 à 14 jours** d'expositions régulières. Elle aide surtout à courir **dans** la chaleur.\n- **Altitude** : « vivre haut, s'entraîner bas » peut améliorer la performance au niveau de la mer, avec de grandes différences individuelles, et seulement pour des camps de 3-4 semaines à altitude modérée.",
    "recherche": "- Chaleur : méta-analyse d'essais (Guy et al., 2015) : l'optimum semble à **15 jours ou plus**, mais les gains temps-contre-la-montre les plus nets viennent de deux études de 5 jours. Un protocole court de **7 jours ou moins** suffit à adapter. Chez les femmes, 9 jours ont amélioré la performance mais pas 4. Trois séances en chaleur ont aidé en cyclisme dans la chaleur, sans effet par temps tempéré.\n- Décroissance : au moins 5 jours d'acclimatation donnent des adaptations stables de la FC et de la température centrale ; la sudation demande plus longtemps.\n- Chaleur passive (sauna ou bain chaud après l'effort), méta-analyse 2024 : effets **triviaux**.\n- Altitude : Bonetti et Hopkins (2009) rapportent environ 4 % pour vivre haut/s'entraîner bas ; l'étude de coureurs d'élite américains donne +1,1 % sur 3 000 m après 27 jours à 2 500 m. La dose compte : vivre vers 2 085-2 454 m a donné 2 à 3 % sur 3 km, pas à 1 780 ni 2 800 m. Certains athlètes **se dégradent** malgré le stage.\n- Je n'ai pas pu lire les méta-analyses récentes citées par un blog (2023, 2024).",
    "regles": "- Course en climat chaud : proposer 1 à 2 semaines avant, **séances de 60 à 90 minutes dans la chaleur, 5 à 10 jours** (pratique), à allure et FC réduites, avec boisson régulière.\n- **Sécurité** : nausées, vertiges, confusion, arrêt de la sudation, frissons en pleine chaleur = arrêter, se mettre au frais, appeler les secours si ça ne passe pas.\n- Altitude : ne pas conseiller de stage sans avis médical (fer, santé cardiaque) ; ne pas le recommander aux débutants.\n- Ne pas promettre de gain précis.",
    "pieges": "- « Le sauna remplace l'acclimatation » : les effets mesurés sont triviaux.\n- Boire à l'excès : se limiter à la soif et aux conseils adaptés.",
    "sources": [
      {
        "titre": "Physiological Responses to Heat Acclimation: A Systematic Review and Meta-Analysis of RCTs (JSSM)",
        "url": "https://www.jssm.org/reviewjssm-18-316.xml.xml"
      },
      {
        "titre": "Heat Acclimation Decay and Re-Induction: A Systematic Review and Meta-Analysis",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5775394/"
      },
      {
        "titre": "Post-exercise heat exposure (passive heat acclimation) – systematic review and meta-analysis (2024)",
        "url": "https://link.springer.com/article/10.1186/s13102-024-01038-6"
      },
      {
        "titre": "Defining the \"dose\" of altitude training (J Appl Physiol, 2014)",
        "url": "https://journals.physiology.org/doi/full/10.1152/japplphysiol.00634.2013"
      },
      {
        "titre": "\"Living High-Training Low\" altitude training improves sea level performance in elite runners",
        "url": "https://pubmed.ncbi.nlm.nih.gov/11509506/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "charge-forme-fraicheur",
    "dossier": "commun",
    "theme": "charge-suivi",
    "titre": "Charge, forme de fond (CTL), fatigue (ATL), fraîcheur (TSB)",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "CTL",
      "ATL",
      "TSB",
      "TSS",
      "TRIMP",
      "charge",
      "forme",
      "fatigue",
      "fraîcheur",
      "Banister",
      "performance management"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- **TSS** : la charge d'une séance. **CTL** : forme de fond (moyenne lente de la charge). **ATL** : fatigue récente (moyenne rapide). **TSB** : fraîcheur = CTL − ATL (négatif = fatigué).\n- Ce sont des **repères descriptifs**, utiles pour suivre une tendance. Ce ne sont pas des prédicteurs fiables de la performance ni du risque de blessure.\n- Dans l'application : TSS (puissance) d'abord, sinon TRIMP (cardio), sinon effort ressenti × durée. **Le code calcule ces chiffres, le coach les lit.**",
    "recherche": "- Ces indicateurs viennent du modèle « fitness-fatigue » de Banister. Les critiques sont sérieuses : paramètres difficiles à estimer, statistiques fragiles, et le terme de fatigue n'améliore pas toujours la prédiction par rapport à la seule forme (étude 2025). Le modèle suppose un seul temps de réaction alors que les adaptations (cœur, mitochondries) n'ont pas la même durée.\n- Des défenseurs rappellent que les alternatives (apprentissage automatique) sont moins lisibles.\n- Le TSS corrige certaines limites du TRIMP, car la FC est un marqueur d'intensité imparfait. Il dépend toutefois d'un FTP à jour.\n- Aucune étude trouvée ne valide directement CTL/ATL/TSB comme outil de prédiction de performance.\n- Convention de TrainingPeaks (connaissance générale, non rechargée) : CTL sur environ 42 jours, ATL sur environ 7 jours.",
    "regles": "- Parler de **tendance** : « ta forme de fond monte depuis trois semaines », pas de prédiction : « tu seras prêt le jour J ».\n- TSB : très négatif = fatigue marquée, prudence ; proche de zéro ou positif = frais. Les seuils exacts ne sont pas établis, ne pas les présenter comme des lois.\n- Ne **jamais calculer** ni recalculer un chiffre. Citer seulement ceux du contexte.\n- Si `qualite.peu_de_donnees` est vrai : le dire et rester prudent.\n- Si le TSS d'une séance paraît bizarre (FTP périmé, capteur), le dire plutôt que d'en tirer une conclusion.",
    "pieges": "- Présenter le TSB comme un score de « readiness » médical.\n- Comparer le CTL de deux personnes : il dépend du FTP, du capteur et du sport.",
    "sources": [
      {
        "titre": "The Use of Fitness-Fatigue Models for Sport Performance Modelling (Machine-Learning, 2022)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8894528/"
      },
      {
        "titre": "Statistical flaws of the fitness-fatigue sports performance prediction model",
        "url": "https://www.researchgate.net/publication/388488104_Statistical_flaws_of_the_fitness-fatigue_sports_performance_prediction_model"
      },
      {
        "titre": "Rationale and resources for teaching the mathematical modeling of athletic training (Advances in Physiology Education)",
        "url": "https://journals.physiology.org/doi/pdf/10.1152/advan.00078.2011"
      },
      {
        "titre": "Bayesian inference of the impulse-response model (SportRxiv)",
        "url": "https://sportrxiv.org/index.php/server/preprint/view/246"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "course-5k-10k-plans",
    "dossier": "course",
    "theme": "planification",
    "titre": "Course à pied : préparer un 5 km ou un 10 km",
    "sports": [
      "course"
    ],
    "motsCles": [
      "5 km",
      "10 km",
      "plan 10 km",
      "plan 5 km",
      "préparer un 10 km",
      "objectif chrono",
      "fractionné",
      "VMA",
      "allure de course",
      "tempo",
      "sortie longue",
      "semaine type",
      "séances clés"
    ],
    "preuve": "pratique",
    "maj": "2026-11-09",
    "essentiel": "- Un 10 km se situe **entre la vitesse du 5 km et l'endurance du marathon** : le plan doit développer les deux. Il tient en 4 ingrédients : **footings faciles**, **une séance de vitesse/VO2max**, **une séance de seuil ou d'allure de course**, **une sortie longue**.\n- Phases classiques : **base** (endurance, fartlek), **développement** (VMA, tempo), **spécifique** (répétitions à l'allure de course), **affûtage** (volume réduit, un rappel d'allure).\n- Durée utile d'un plan : 8 à 12 semaines pour un coureur déjà régulier ; moins de 6 semaines suffisent seulement à **améliorer l'exécution**, pas à changer de niveau.\n- Les gains réalistes sont de **l'ordre de 0,5 % par semaine**, jamais des minutes en quelques semaines : le moteur de l'application utilise 0,6 % par semaine (8 % au plus) pour dire si un objectif est jouable.",
    "recherche": "- Les plans de 10 km de coachs et de plateformes (Active.com, TrainingPeaks, Runna) partagent la même structure : 3 à 5 jours de course, un tempo environ **10 à 15 s/mile plus lent que l'allure de course** (soit 6 à 9 s/km), des intervalles à l'allure du 5 km, des footings à 60 à 90 s/mile plus lents que l'allure visée, une sortie longue hebdomadaire. Ce sont des conventions de coachs, pas des résultats d'essais.\n- Séances de référence chez les coureurs de classe mondiale (Haugen et al., 2022) : **intervalles de seuil** de 3 à 15 min autour de l'allure semi (par exemple 10 à 12 × 1000 m avec 1 min de récupération), **intervalles de VO2max** de 2 à 4 min à l'allure 3 à 10 km avec 2 à 3 min de récupération (4 à 7 × 800–1000 m), **côtes** de 30 s à 4 min, **sprints** de 5 à 15 s avec récupération complète. Les amateurs en réduisent le volume proportionnellement.\n- Étude de coureurs récréatifs (Festa et al., 2019, 38 coureurs, 8 semaines) : un modèle polarisé (77 % / 3 % / 20 %, 4 séances par semaine) et un modèle centré sur le moyen (40 / 50 / 10, 3 séances) ont donné des **progrès équivalents** sur un test de 2 km (+3,5 % et +3,0 % de vitesse) ; le second avec 17 % de temps d'entraînement en moins. À court terme et sur ce niveau, les deux marchent.\n- Analyse de 92 plans de marathon : ≈ 5 à 8 % du volume en zones 4 et 5, le reste dominé par la zone 2 : même les plans ambitieux restent très « faciles ».",
    "regles": "(Les dosages ci-dessous sont des **repères de coach** et les choix du moteur de l'application, pas des résultats d'études.)\n- Semaine type à 3 séances : un footing, **une séance de qualité** (la nature suit la phase), une **sortie longue** (45 à 65 min, plafonnée à ≈ 1,6 × la durée de la course) ; à 4 séances, ajouter une seconde qualité (tempo) dès la phase de développement ; à 5 séances, un footing de plus.\n- Qualité par phase : base = fartlek court ; développement = 400 à 800 m à l'allure VMA (6 à 8 × 400 m, 5 à 6 × 600 m, 4 à 5 × 800 m) et tempo en blocs de 8 à 15 min ; spécifique = 1000 à 2000 m à l'allure de course (4 à 5 × 1000 m, 3 à 4 × 1600 m) et tempo continu de 15 à 25 min ; affûtage = rappel d'allure court (3 × 1000 m).\n- Volume : départ un peu au-dessus de ce que la personne fait déjà, +10 % par semaine environ, semaine plus légère toutes les 4 semaines, dernière semaine allégée à ≈ 55 % et avant-dernière à ≈ 75 %. Ce sont des habitudes de coach, pas des limites.\n- Jour de la course : aucune séance ; veille : rien de dur, footing léger de 20 min au plus.\n- Toujours écrire le but de la séance et l'allure chiffrée.",
    "pieges": "- Viser un chrono sans tenir compte du niveau actuel : voir [[course-vdot-allures]] et [[course-tests-terrain]].\n- Remplir la semaine de séances dures : sur un plan court, la fatigue masque le gain.\n- Négliger la sortie longue sous prétexte que « c'est un 10 km ».",
    "sources": [
      {
        "titre": "Effects of Different Training Intensity Distribution in Recreational Runners (Festa et al., 2019)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7739641/"
      },
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      },
      {
        "titre": "10K Intermediate Training Plan, 10 weeks (Active.com, plan de coach)",
        "url": "https://www.active.com/running/articles/10k-intermediate-training-plan-10-weeks"
      },
      {
        "titre": "Quantitative Analysis of 92 12-Week Sub-elite Marathon Training Plans",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11065819/"
      }
    ],
    "voirAussi": [
      "course-vdot-allures",
      "course-tests-terrain"
    ]
  },
  {
    "id": "course-blessures-progression",
    "dossier": "course",
    "theme": "sante",
    "titre": "Course à pied : blessures, règle des 10 %, progression de la charge, prévention",
    "sports": [
      "course"
    ],
    "motsCles": [
      "blessure",
      "10 pour cent",
      "progression",
      "volume hebdomadaire",
      "pic de charge",
      "Nielsen",
      "Buist",
      "prévention",
      "renforcement",
      "étirements",
      "première blessure",
      "pic d'une séance",
      "ACWR",
      "périostite",
      "tendinopathie"
    ],
    "preuve": "debattu",
    "maj": "2026-11-09",
    "essentiel": "- La **règle des 10 %** (ne pas augmenter le volume de plus de 10 % par semaine) est une **convention**, pas un seuil démontré. L'essai le plus connu n'a trouvé **aucune différence de blessures** entre +10,5 % et +23,7 % par semaine chez des débutants.\n- Ce qui semble plus lié aux blessures : un **gros saut dans une seule séance** (une sortie nettement plus longue que la plus longue des 30 derniers jours), **avoir déjà été blessé**, et chez les débutants un **programme improvisé** plutôt que structuré.\n- La **force** réduit nettement les blessures sportives en général (risque environ divisé par 3 pour les blessures de sport, presque par 2 pour les blessures de surcharge), les **étirements** n'ont pas montré de bénéfice. Chez les **coureurs**, les essais sont peu nombreux.\n- Le coach **ne diagnostique ni ne soigne** : toute douleur qui persiste est renvoyée vers un professionnel.",
    "recherche": "- **Buist et al. (2008)** : essai randomisé sur des débutants, progression +10,5 % par semaine contre +23,7 % : taux de blessures **semblables** (rapporté de seconde main).\n- **Nielsen et al.** : chez les débutants, le **volume hebdomadaire** n'est pas lié à la blessure ; le risque vient des **hausses de plus de 10 % sur une seule sortie** par rapport à la plus longue des 30 jours précédents (rapporté de seconde main).\n- **Marathoniens amateurs** : ni le volume ni la sortie longue ne sont associés à plus de blessures (étude néerlandaise). **Premiers marathoniens de New York** : le risque pendant l'entraînement est associé à l'absence d'expérience de semi et à **4 sorties ou plus par semaine** ; des sorties longues plus longues vont avec moins de blessures le jour de la course.\n- **Débutants (Royaume-Uni)** : ceux qui s'entraînent selon un programme **improvisé** se blessent plus que ceux qui suivent un programme structuré ; une blessure antérieure multiplie par ≈ 7,6 le risque d'une nouvelle blessure dans un programme « Couch to 5K » ; seuls 27 % le terminent.\n- **Ultras** : un volume faible va avec plus de blessures (Comrades, 106 coureurs) ; la **fréquence** d'entraînement pèse plus que les variations de charge.\n- **Prévention** : méta-analyse de **Lauersen et al.** (2014) : la **force** réduit les blessures de sport de plus des deux tiers (RR ≈ 0,32) et les blessures de surcharge de presque la moitié ; les étirements : pas de bénéfice. Une méta-analyse de 2024 sur les coureurs d'endurance trouve une certitude modérée à élevée mais un **risque de biais élevé**, et seulement quatre études à contenu de force.\n- Revue des paramètres d'entraînement et blessures de course : conclusions **hétérogènes** ; aucune règle chiffrée simple (je n'ai pas pu lire le texte complet).",
    "regles": "- Progression : **monter environ 5 à 10 % par semaine**, avec une semaine plus légère toutes les 3–4 semaines, mais **ne jamais allonger la plus longue sortie de plus de 10 % d'un coup** par rapport à celle des 30 derniers jours.\n- Avertir si la personne a déjà été blessée (réduire la montée, plus de force, plus de jours faciles).\n- Après un arrêt ou une blessure : voir [[reprise-apres-arret]] et [[course-reprise-debutants]].\n- **Douleur** : arrêter la séance, ne jamais « courir à travers » ; si elle persiste plus de quelques jours, orienter vers un professionnel (garde-fou santé).\n- Ne jamais présenter la règle des 10 % comme une loi.",
    "pieges": "- Appliquer 10 % mécaniquement à de très petits volumes (10 % de 10 km, c'est 1 km, mais un saut de 5 km en une sortie est un pic).\n- Croire que stretching ou « bonne foulée » protègent des blessures.",
    "sources": [
      {
        "titre": "The 10% Rule : does it hold true? (PogoPhysio, synthèse de l'essai de Buist)",
        "url": "https://www.pogophysio.com.au/blog/the-10-rule-does-it-hold-true/"
      },
      {
        "titre": "The 10% rule in running (Marathon Handbook, synthèse de Nielsen)",
        "url": "https://marathonhandbook.com/the-10-rule-new-study-suggests-weve-been-doing-it-wrong-this-whole-time/"
      },
      {
        "titre": "The effectiveness of exercise interventions to prevent sports injuries (Lauersen et al., 2014)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/24100287/"
      },
      {
        "titre": "Do Exercise-Based Prevention Programs Reduce Injury in Endurance Runners? (2024)",
        "url": "https://link.springer.com/article/10.1007/s40279-024-01993-7"
      },
      {
        "titre": "Factors associated with injuries in first-time marathon runners (New York City)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33750264"
      },
      {
        "titre": "Running with injury : UK novice and recreational runners",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29853263/"
      },
      {
        "titre": "Couch-to-5k or Couch to Ouch : who takes part and non-completion",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37681822/"
      },
      {
        "titre": "Training for a (half-)marathon : volume and longest run related to performance and injuries",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7496388/"
      }
    ],
    "voirAussi": [
      "reprise-apres-arret",
      "course-reprise-debutants"
    ]
  },
  {
    "id": "course-chaussures-cadence",
    "dossier": "course",
    "theme": "materiel",
    "titre": "Course à pied : chaussures à plaque carbone, cadence, foulée",
    "sports": [
      "course"
    ],
    "motsCles": [
      "chaussures",
      "plaque carbone",
      "super shoes",
      "cadence",
      "fréquence de foulée",
      "foulée",
      "attaque du pied",
      "talon",
      "avant-pied",
      "économie de course",
      "technologie des chaussures",
      "usure"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Les **chaussures à plaque carbone et mousse très amortissante** réduisent le coût de la course d'environ **2 à 3 %** en moyenne (méta-analyse d'essais croisés), donc améliorent un peu le chrono à effort égal. La part due à la plaque seule est **incertaine** (la mousse y contribue).\n- La **cadence** (pas par minute) : l'augmenter de **5 à 10 %** réduit les forces à chaque appui, mais **rien ne prouve** que cela diminue les blessures ; il n'y a **pas de cadence idéale universelle**.\n- La technique de foulée (talon ou avant-pied) n'est **pas** un facteur prouvé de performance ou de blessure : ne pas la changer sans raison.",
    "recherche": "- **Chaussures** (méta-analyse de 2026, essais croisés) : coût métabolique réduit de **2,75 % en moyenne** (de −0,99 % à −4,47 %) avec plaque carbone ; les auteurs notent que d'autres caractéristiques (mousse, géométrie) contribuent et que la causalité ne peut pas être attribuée à la seule plaque. Pour la **course en montagne**, aucun bénéfice clair ; sur trail, des chaussures rigides ont même un peu augmenté le coût en montée.\n- **Cadence** (méta-analyse de 2022 sur la modification du nombre de pas) : augmenter la cadence **réduit les charges** à la cheville, au genou et à la hanche ; la preuve est **insuffisante** pour conclure sur les **blessures** et la **performance**, et la plupart des études ne portent que sur l'effet immédiat. Une revue de 2025 indique que la hausse de 5–10 % **n'augmente pas** le coût métabolique et le réduit parfois ; une revue narrative de 2026 conteste l'idée qu'augmenter la cadence à vitesse fixe réduit systématiquement les blessures.\n- La cadence **augmente avec la vitesse** de façon naturelle ; chez les amateurs, 160 à 190 pas par minute selon la vitesse et la taille (repère de terrain, pas un critère).",
    "regles": "- Chaussures : dire que les modèles à plaque carbone donnent un **petit avantage** en course sur route ; qu'elles se choisissent surtout au **confort** ; qu'aucune chaussure ne remplace la progressivité de la charge.\n- Cadence : si la personne se plaint de douleurs d'impact et court avec une foulée très longue, **tester +5 %** en séances faciles, sans en faire une obligation ; sinon, ne pas toucher à la foulée.\n- Ne jamais promettre qu'un changement de foulée ou de chaussure « évite les blessures ».\n- Pour un diagnostic ou une douleur qui persiste : orienter vers un kinésithérapeute ou un médecin du sport.",
    "pieges": "- Passer d'un coup à des chaussures très différentes (drop, amorti) sur une sortie longue.\n- Corriger la foulée au lieu de la charge d'entraînement quand une blessure survient.",
    "sources": [
      {
        "titre": "Metabolic effects of carbon-plated running shoes : systematic review and meta-analysis",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12827780/"
      },
      {
        "titre": "What is the Effect of Changing Running Step Rate on Injury, Performance and Biomechanics? Systematic review and meta-analysis",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9441414/"
      },
      {
        "titre": "The Influence of Running Cadence on Biomechanics and Injury Prevention : systematic review (2025)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40964543/"
      },
      {
        "titre": "A review of uphill and downhill running (Frontiers, 2025)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12592170/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "course-distribution-intensite",
    "dossier": "course",
    "theme": "intensite",
    "titre": "Course à pied : répartition de l'intensité (polarisé, pyramidal, seuil) chez les coureurs",
    "sports": [
      "course"
    ],
    "motsCles": [
      "polarisé",
      "pyramidal",
      "80/20",
      "distribution d'intensité",
      "zones",
      "seuil",
      "séances dures par semaine",
      "coureurs",
      "Seiler",
      "Esteve-Lanao",
      "temps facile",
      "intensité modérée"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Chez les coureurs de demi-fond et de fond, les modèles **polarisé** (≈ 80 % facile, ≈ 20 % dur, peu de moyen) et **pyramidal** (beaucoup de facile, un peu de moyen, un peu de dur) donnent en général de **meilleurs gains** que le modèle centré sur le **seuil**.\n- Aucun essai ne tranche clairement entre polarisé et pyramidal. Pour un amateur, ce qui compte : **beaucoup de facile, 1 à 3 séances de qualité** par semaine selon le volume, et ne pas passer toutes les sorties dans la zone « moyenne ».\n- Les coureurs d'élite font **au moins 80 % de leur volume à intensité faible** toute l'année ; le modèle des 1500 m est plutôt pyramidal (≈ 90/10), celui des 800 m plus polarisé.",
    "recherche": "- **Esteve-Lanao et al. (2007)** : 12 coureurs de bon niveau, 5 mois, modèle polarisé (≈ 75–80 % facile) contre modèle centré sur le seuil : le groupe polarisé a mieux progressé sur 10 km (environ −2,6 min contre −2,0 min dans le tableau d'une revue ; petits groupes, chiffres à vérifier dans l'article).\n- **Revue systématique de 2018** (16 études) : les modèles pyramidal et polarisé sont plus efficaces que le seuil, même si certains marathoniens de haut niveau s'entraînent plutôt au seuil. Zones à définir par rapport à l'allure de course.\n- **Revue de 2022** (demi-fond et fond) : un volume élevé à intensité faible (≈ 70 %) avec un volume faible de seuil et de haute intensité (≈ 30 %) est nécessaire pour optimiser les adaptations ; les études à plus fort volume facile obtiennent de plus gros gains. D'autres revues rapportent que l'avantage du polarisé pourrait se limiter aux interventions courtes et aux athlètes très entraînés (méta-analyse de 2024 citée de seconde main, non vérifiée).\n- **Coureurs récréatifs (Festa et al., 2019)** : modèle polarisé (4 séances) et modèle centré sur l'intensité moyenne (3 séances) ont donné des gains **équivalents** sur 2 km en 8 semaines ; le second demandait 17 % de temps en moins. Les auteurs ne peuvent pas recommander un modèle plutôt qu'un autre pour les amateurs.\n- **Marathoniens et coureurs sous-élite** : environ 65 % du volume en zone 2 et 5 à 8 % en zones 4–5 (analyse de 92 plans) : très loin d'un « 80/20 » strict, tout en restant dominés par le facile.\n- **Seiler** : le 80/20 décrit l'entraînement d'athlètes qui s'entraînent 10 à 13 fois par semaine (observationnel) ; il n'est pas une prescription pour un amateur qui court 3 fois.",
    "regles": "- À 3 séances par semaine : **1 séance de qualité**, le reste facile ; à 4–5 : jusqu'à **2 séances de qualité**, dont une peut être au seuil ; jamais deux séances dures la veille de la suivante.\n- Le temps « moyen » (tempo) a sa place, surtout en phase spécifique, mais il ne remplace pas le facile.\n- Si la personne dit « je cours toujours à fond » ou « toujours tranquille », proposer d'introduire ou de limiter la qualité, avec la raison.\n- Voir aussi [[intensite-distribution]], [[zone-2]], [[methode-norvegienne]].",
    "pieges": "- Prendre un pourcentage « 80/20 » en temps ou en séances comme une règle absolue.\n- Sous-estimer le facile : il est ce qui permet de faire la qualité sans se blesser.\n- Mesurer les zones sur la fréquence cardiaque en côte ou par chaleur (la FC dérive).",
    "sources": [
      {
        "titre": "Impact of training intensity distribution on performance in endurance athletes (Esteve-Lanao et al., 2007)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/17685689/"
      },
      {
        "titre": "Training-intensity distribution in middle- and long-distance runners: a systematic review (2018)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29182410/"
      },
      {
        "titre": "Training-intensity distribution on middle- and long-distance runners: a systematic review (2022)",
        "url": "https://lida.sport-iat.de/ta/Record/4075045"
      },
      {
        "titre": "Effects of Different Training Intensity Distribution in Recreational Runners (Festa et al.)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7739641/"
      },
      {
        "titre": "Training Intensity Distribution in Endurance Sports (Loughborough)",
        "url": "https://www.lboro.ac.uk/sport/news/2020/may/training-intensity-distribution"
      }
    ],
    "voirAussi": [
      "intensite-distribution",
      "zone-2",
      "methode-norvegienne"
    ]
  },
  {
    "id": "course-ecoles-coaching",
    "dossier": "course",
    "theme": "planification",
    "titre": "Course à pied : les grandes écoles (Lydiard, Canova, Norvégiens, Daniels, Hansons) et ce qu'elles ont en commun",
    "sports": [
      "course"
    ],
    "motsCles": [
      "Lydiard",
      "Canova",
      "blocs spéciaux",
      "endurance spécifique",
      "périodisation",
      "base aérobie",
      "pyramide",
      "école de coaching",
      "Pfitzinger",
      "Hansons",
      "Daniels",
      "méthode norvégienne",
      "seuil double"
    ],
    "preuve": "pratique",
    "maj": "2026-11-09",
    "essentiel": "- **Lydiard** (Nouvelle-Zélande, années 1960) : une **pyramide construite à reculons depuis la course** : d'abord une longue **base aérobie**, puis des **côtes**, puis du travail **anaérobie**, puis la **coordination** (rythme de course), puis l'**affûtage**. Les sources secondaires s'accordent sur l'ordre, pas sur la durée des phases.\n- **Canova** (Italie) : on travaille **la spécificité à l'envers** : au lieu de monter le volume à l'allure de course, on varie autour d'elle (≈ 90 % et 110 % de l'allure marathon pendant la phase « spéciale »), avec tous les 3 à 4 semaines un **bloc spécial** très chargé suivi de 5 à 7 jours sans qualité.\n- **Norvégiens** (Bakken, Ingebrigtsen) : beaucoup de volume facile, **3 à 4 séances de seuil par semaine** pilotées à la **lactatémie** (2 à 4,5 mmol/L), en intervalles courts, plus une séance de VO2max : voir [[course-seuil-norvegien]] et [[methode-norvegienne]].\n- **Daniels** : tout est calé sur le VDOT, avec cinq allures et deux séances de qualité par semaine ([[course-vdot-allures]]). **Hansons** : fatigue cumulée, trois séances clés par semaine, sortie longue plafonnée ([[course-marathon-methodes]]).\n- Point commun : **majorité facile, un peu de qualité bien dosée, une progressivité de la spécificité, un affûtage**.",
    "recherche": "- Ces écoles sont des **systèmes de coaching** : aucune n'a été comparée aux autres dans un essai contrôlé. Les revues scientifiques décrivent surtout leurs points communs (volume facile dominant, 15 à 20 % de travail au seuil et plus intense).\n- La revue de l'élite (Haugen et al., 2022) note que les séances de seuil et de VO2max des champions ressemblent à celles de Daniels et des Norvégiens, et que les plans de marathon avancent soit en allongeant la durée à l'allure d'objectif, soit en augmentant le volume intense puis en accélérant lentement.\n- Les sources trouvées sur Lydiard et Canova sont des **sites de coachs et des blogs** ; les livres d'origine (Lydiard ; Arcelli et Canova, *Marathon Training: A Scientific Approach*, 1999) n'ont pas été lus. Les chiffres (100 miles par semaine chez Lydiard, 45 à 60 km par jour en bloc chez Canova) sont **à prendre avec prudence**.",
    "regles": "- Si la personne parle d'une méthode, **la nommer correctement** et dire qu'elle est un cadre de coach, pas une preuve.\n- Pour les amateurs, **piocher les idées** plutôt que d'appliquer une école entière : base facile (Lydiard), travail à l'allure de course par morceaux (Canova, Hansons), seuil en intervalles (Norvégiens), allures calculées (Daniels).\n- Ne jamais promettre qu'une méthode « garantit » un chrono.",
    "pieges": "- Mélanger deux écoles dans la même semaine sans voir la charge totale.\n- Appliquer les volumes d'un champion (160 à 220 km par semaine) à un amateur.",
    "sources": [
      {
        "titre": "Lydiard Foundation : principes",
        "url": "https://www.lydiardfoundation.org/about"
      },
      {
        "titre": "Les bases de l'entraînement à la Lydiard : phases de la pyramide (Athletics Illustrated)",
        "url": "https://athleticsillustrated.com/the-basics-of-training-the-arthur-lydiard-way-phases-of-the-pyramid/"
      },
      {
        "titre": "Canova's Special Block Training (RunnersConnect, blog de coach)",
        "url": "https://runnersconnect.net/special-block-training/"
      },
      {
        "titre": "Building Special Blocks (FastRunning, source secondaire)",
        "url": "https://fastrunning.com/training/marathon-training/building-special-blocks/33861"
      },
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      }
    ],
    "voirAussi": [
      "course-seuil-norvegien",
      "methode-norvegienne",
      "course-vdot-allures",
      "course-marathon-methodes"
    ]
  },
  {
    "id": "course-force-economie",
    "dossier": "course",
    "theme": "force",
    "titre": "Course à pied : musculation, pliométrie et économie de course",
    "sports": [
      "course"
    ],
    "motsCles": [
      "musculation coureur",
      "pliométrie",
      "économie de course",
      "charges lourdes",
      "squat",
      "sauts",
      "force maximale",
      "1RM",
      "renforcement",
      "step-down",
      "excentrique",
      "séances de force",
      "coureurs"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- La **force** améliore la **performance sur chrono** des coureurs de demi-fond et de fond, surtout avec des **charges lourdes** (≥ 80 % du 1RM) ou une **combinaison de méthodes**. Elle améliore aussi l'**économie de course** (environ 5 % dans des études courtes).\n- Les gains **ne viennent pas** d'une hausse de VO2max : les méta-analyses la trouvent trivialement modifiée.\n- **2 séances par semaine** en préparation, **0 à 1** en période de compétition : c'est ce que font les élites (Haugen et al., 2022) ; les durées de programme étudiées vont de 6 à 40 semaines.",
    "recherche": "- **Méta-analyse de 2024** (Llanos-Lagos et al., 38 études, 894 coureurs, 6 à 40 semaines, 1 à 4 séances par semaine) : charges lourdes **g = −0,47** (modéré), méthodes combinées **g = −1,04** (grand), pliométrie seule **−0,21** (non significatif) sur la performance (chrono ou temps limite) ; pas d'effet sur VO2max, vVO2max, vitesse de sprint. Niveau de preuve **très faible à modéré** (GRADE).\n- **Méta-analyse de 2023** : charges lourdes, pliométrie et méthodes combinées améliorent toutes l'économie de course par rapport au contrôle ; la **pliométrie** semble mieux aux **vitesses lentes** (≤ 12 km/h), les **charges lourdes** mieux chez les coureurs à VO2max élevée et à vitesse plus haute.\n- **Charges lourdes contre pliométrie** (méta-analyse de 2022) : les charges **proches du maximum** (≥ 90 % du 1RM ou ≤ 4RM) et les programmes de **≥ 10 semaines** semblent les plus efficaces.\n- Les revues d'**élite** rapportent 2 séances par semaine de force et de pliométrie (sauts, bonds, circuits au poids du corps) en début et milieu de préparation ; la charge de ces séances est mal décrite.\n- **Prévention** : la force est la forme d'exercice qui réduit le plus les blessures de sport en général (voir [[course-blessures-progression]]), mais peu d'essais concernent des coureurs.",
    "regles": "- Proposer **2 séances de force de 20 à 40 min** par semaine en base et développement, **1 séance de maintien** en phase spécifique, **aucune lourde** la semaine avant la course.\n- Contenu type : squat ou fentes, soulevé de terre jambes tendues, montées sur banc, mollets, gainage ; en pliométrie : sauts sur place, bonds, escalier. Charges **progressives**, techniques propres d'abord.\n- Les séances de force ne remplacent pas une séance de course et ne se font pas la veille d'une séance de qualité.\n- Voir [[force-pour-endurants]], [[entrainement-concurrent]], [[musculation-bases]].",
    "pieges": "- Séances lourdes juste avant une course ou un test.\n- Croire que la force « augmente la VMA » : elle améliore plutôt l'économie et la tolérance à l'effort.\n- Négliger la technique avec des charges proches du maximum, sans coach.",
    "sources": [
      {
        "titre": "Effect of Strength Training Methods on Middle- and Long-Distance Runners' Performance : systematic review with meta-analysis (2024)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11258194/"
      },
      {
        "titre": "Effect of Strength Training Programs on Running Economy at Different Speeds : meta-analysis (2023)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11052887/"
      },
      {
        "titre": "Heavy Resistance Training Versus Plyometric Training for Improving Running Economy and Time Trial Performance (2022)",
        "url": "https://link.springer.com/article/10.1186/s40798-022-00511-1"
      },
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      }
    ],
    "voirAussi": [
      "course-blessures-progression",
      "force-pour-endurants",
      "entrainement-concurrent",
      "musculation-bases"
    ]
  },
  {
    "id": "course-marathon-methodes",
    "dossier": "course",
    "theme": "planification",
    "titre": "Course à pied : préparer un marathon (volumes, sortie longue, méthodes)",
    "sports": [
      "course"
    ],
    "motsCles": [
      "marathon",
      "plan marathon",
      "Pfitzinger",
      "Hansons",
      "Daniels",
      "sortie longue marathon",
      "32 km",
      "volume hebdomadaire marathon",
      "allure marathon",
      "semaines de préparation",
      "premier marathon"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Le marathon se joue sur le **volume**, la **sortie longue** et l'**allure spécifique**. Les études sur marathoniens amateurs associent un volume plus élevé et une sortie longue de 30 à 35 km à de meilleurs chronos ; au-delà de 35 km, aucun bénéfice net.\n- Les trois grandes méthodes de terrain : **Pfitzinger** (volume élevé, sortie « moyenne-longue » en milieu de semaine, séances au seuil), **Hansons** (fatigue cumulée : trois séances clés par semaine, sortie longue plafonnée à 16 miles), **Daniels** (allures VDOT, deux séances de qualité par semaine).\n- Pour un premier marathon, l'objectif est de **finir en bonne santé** : régularité, progression lente, sortie longue qui monte à 28–32 km au plus.",
    "recherche": "- Analyse de **92 plans de marathon de 12 semaines** de niveau sous-élite (2024), par volume de pointe : fort (> 90 km, cible médiane 3:15), moyen (65–90 km, 3:52), faible (< 65 km, 4:30). Moyennes sur les 12 dernières semaines : 107,7 / 58,5 / 42,9 km par semaine ; **4,1 à 6,8 séances par semaine** ; sortie longue moyenne 27,4 / 23,0 / 19,9 km ; sortie la plus longue du plan 35,2 / 32,5 / 30,9 km ; jours de repos 0,1 / 1,3 / 2,0 par semaine. Montée de **3 km par semaine** environ (+5 à 9 %), pic **3,6 à 4,4 semaines avant la course**, baisse de 22 à 31 % entre le pic et la semaine précédant la course, puis **−46 à −54 %** la dernière semaine. Répartition d'intensité : zone 2 ≈ 63 à 68 %, zone 3 ≈ 10 à 18 %, zones 4 et 5 ≈ 5 à 8 %.\n- Cohorte néerlandaise : au marathon, **moins de 40 km/semaine** = environ 6 min plus lent, **plus de 65 km** = environ 14 min plus rapide que 40–65 km ; sortie longue **sous 25 km** = environ 13 min plus lent que 30–35 km ; **au-delà de 35 km, pas de gain**. Pas d'association avec les blessures.\n- Marathoniens amateurs : la vitesse de course corrèle avec le seuil lactique et avec le nombre de séances par semaine (étude sur 97 coureurs, 2017) ; ≈ 158 000 marathoniens : un **affûtage strict de 3 semaines** va avec environ 5,5 min de gain médian par rapport à un affûtage minimal (observationnel).\n- Pfitzinger (sources secondaires) : séance de seuil hebdomadaire, sortie longue de 22 à 35 km avec segments à allure marathon, sortie moyenne-longue de 21 à 27 km **facile**, 40 à 70 miles par semaine selon le plan, affûtage de 3 semaines. Hansons (blogs de coachs) : trois séances « de substance » (vitesse, tempo à l'allure marathon, sortie longue), la sortie longue plafonnée à 16 miles (≈ 26 km) et faite sur jambes fatiguées, volume de 60 à 63 miles par semaine dans les semaines de pointe ; le plafond de 16 miles est justifié par l'idée qu'au-delà de 3 h l'épuisement du glycogène fait plus de mal que de bien (argument de terrain).",
    "regles": "- Premier marathon : 3 à 4 séances par semaine, volume de pointe adapté à l'historique (jamais un gros saut), sortie longue maximale de 28 à 32 km, 3 semaines d'affûtage (voir [[affutage]]).\n- Marathon visé en moins de 4 h : 4 à 5 séances, 50 à 65 km par semaine en pointe, un tempo ou une séance à l'allure marathon par semaine.\n- Les 12 semaines avant la course : montée de **5 à 10 % par semaine**, semaine plus légère toutes les 3 à 4 semaines, sortie longue maximale environ 4 semaines avant la course.\n- Rappeler qu'aucune méthode n'est prouvée supérieure et expliquer pourquoi celle-ci est choisie.\n- Voir aussi [[allure-course-marathon]] (allure et stratégie de course) et [[nutrition-glucides]].",
    "pieges": "- Courir des sorties de plus de 35 km « pour être sûr » : la recherche n'y voit pas de bénéfice.\n- Copier le volume d'un plan « fort » avec un historique de 30 km par semaine.\n- Comparer les méthodes entre elles : les données viennent de plans et de cohortes, pas d'essais comparatifs.",
    "sources": [
      {
        "titre": "Quantitative Analysis of 92 12-Week Sub-elite Marathon Training Plans",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11065819/"
      },
      {
        "titre": "Training for a (half-)marathon: training volume and longest endurance run related to performance and running injuries",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7496388/"
      },
      {
        "titre": "Physiological and training characteristics of recreational marathon runners",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29200895/"
      },
      {
        "titre": "Training-related determinants and taper in recreational marathoners (Frontiers, 2021)",
        "url": "https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2021.735220/full"
      },
      {
        "titre": "Pfitzinger Marathon Plan : points forts et limites (blog, source secondaire)",
        "url": "https://runningwithrock.com/pfitzinger-marathon-plan/"
      },
      {
        "titre": "Hansons Marathon Method : la sortie de 16 miles (blog de coach, source secondaire)",
        "url": "https://lukehumphreyrunning.com/hansons-marathon-method-the-16-miler/"
      }
    ],
    "voirAussi": [
      "affutage",
      "allure-course-marathon",
      "nutrition-glucides"
    ]
  },
  {
    "id": "course-monotonie-variation",
    "dossier": "course",
    "theme": "charge-suivi",
    "titre": "Course à pied : monotonie, variété du plan et fenêtres de 7 jours glissants",
    "sports": [
      "course"
    ],
    "motsCles": [
      "monotonie",
      "Foster",
      "variété",
      "plan répétitif",
      "même séance chaque semaine",
      "mêmes jours",
      "ondulé",
      "linéaire",
      "variabilité de la charge",
      "7 jours glissants",
      "fenêtre glissante",
      "semaine glissante",
      "tension"
    ],
    "preuve": "debattu",
    "maj": "2026-11-09",
    "essentiel": "- La **monotonie** de Foster est le rapport entre la charge moyenne quotidienne et son écart-type sur une semaine : plus on fait des jours tous semblables, plus elle monte. La **tension** est la monotonie multipliée par la charge de la semaine.\n- Dans l'étude d'origine (Foster, 1998), une monotonie et une tension élevées allaient avec plus d'**infections bénignes** et de surentraînement. Les **revues récentes** jugent le lien **faible et contradictoire** : les indicateurs de variation de la charge aiguë et de la charge chronique sont mieux soutenus que la monotonie. Le seuil de 2,0 souvent cité est une **convention**, pas un résultat.\n- Le **signal le mieux établi** sur les blessures de course est ailleurs : une **séance isolée** bien plus longue que la plus longue des 30 derniers jours (voir [[course-blessures-progression]]).\n- **Varier** la charge n'est pas une règle prouvée, mais un petit essai sur des coureurs récréatifs favorise une charge **ondulée** (jours durs et jours faciles, baisse de volume toutes les quelques semaines). Un plan où toutes les semaines sont identiques ne donne **aucun stimulus nouveau** et ne ressemble pas à ce que font les coachs.\n- Les **fenêtres glissantes de 7 jours** sont ce qu'utilise la recherche sur la charge (une semaine calendrier est arbitraire) : Rush compte les semaines du plan à partir du **premier jour du plan**, et calcule le volume de départ sur les **7 derniers jours glissants**.",
    "recherche": "- **Foster (1998)**, rapporté par les revues : la charge d'entraînement (moyenne glissante sur 6 semaines), la monotonie (moyenne quotidienne divisée par l'écart-type) et la tension étaient associées aux infections bénignes (mesure de charge : séance × effort perçu).\n- **Revue systématique d'études longitudinales** (*Sports Medicine*, 2016) : une seule étude antérieure associe monotonie et tension à la maladie ; ses auteurs écrivent que les résultats montrent des preuves **contradictoires** et que le rôle de ces indicateurs n'est **pas soutenu** par la littérature pour surveiller les blessures ; les variations de charge aiguë et chronique sont mieux soutenues.\n- **Jeunes athlètes** (synthèse des meilleures preuves) : peu d'études, estimation de monotonie et maladie non significative (OR 2,52, IC 0,79 à 8,08).\n- **Coureurs de trail** (petite étude) : les coureurs blessés montraient, dans les 3 semaines avant la blessure, des hausses de charge aiguë, de ratio aigu/chronique, de monotonie et de tension, avec une grande variabilité d'un coureur à l'autre.\n- **5 200 coureurs** : pas d'association (voire association inverse) entre le ratio aigu/chronique ou les changements hebdomadaires progressifs et la blessure ; le facteur de risque est une **séance d'au moins 10 % plus longue que la plus longue des 30 derniers jours**.\n- **Ultramarathoniens** : un volume plus faible et une fréquence d'entraînement plus faible vont avec plus de blessures ; les variations brutales de charge pèsent peu.\n- **Charge ondulée contre linéaire** (essai randomisé, hommes coureurs récréatifs) : la charge **ondulée au jour le jour** a donné de meilleurs gains aérobies ; la charge linéaire est associée à de moins bons marqueurs de récupération ; les marqueurs de lésion musculaire étaient plus bas avec des baisses de volume toutes les 4 semaines. Ce n'est **pas** une mesure de blessure réelle. Une méta-analyse en musculation ne trouve **aucune différence** entre linéaire et ondulé pour la force, avec l'idée que la **nouveauté** aide peut-être. Aucune étude trouvée sur l'**adhésion** ni sur la blessure de course.",
    "regles": "- **Varier sans bricoler** : jours qui changent d'une semaine à l'autre, nombre de séances qui baisse d'une en semaine de récupération (à partir de 4 séances), footings qui alternent (simple, progressif), qualité qui alterne (VMA puis tempo) et qualité légère en semaine de récupération, sortie longue qui finit plus vite une semaine sur deux, sortie longue le week-end en alternant samedi et dimanche.\n- **Jamais deux séances dures collées**, même d'une fenêtre de 7 jours à la suivante.\n- Dire honnêtement que la monotonie de Foster est un indicateur **discuté** : on s'en sert comme idée (alterner jour dur et jour facile), pas comme alarme.\n- Une personne qui préfère toujours **les mêmes jours** (travail, famille) : le lui permettre. La régularité du rythme aide sans doute l'adhésion (aucune étude trouvée) ; on peut garder les mêmes jours et varier **le contenu**.\n- Pour une semaine **glissante** : toujours les 7 derniers jours à partir d'aujourd'hui, jamais « depuis lundi ».\n- Voir [[periodisation]], [[charge-forme-fraicheur]], [[course-periodisation-recuperation]].",
    "pieges": "- Présenter la monotonie ou le ratio aigu/chronique comme un test de risque de blessure.\n- Varier pour varier : changer l'allure ou le volume d'un coup est plus risqué que de répéter une séance.\n- Confondre « jours différents » et « charge différente » : la variété qui compte est celle de **l'effort**, pas du calendrier.",
    "sources": [
      {
        "titre": "Training Load and Fatigue Marker Associations with Injury and Illness : systematic review of longitudinal studies",
        "url": "https://link.springer.com/article/10.1007/s40279-016-0619-5"
      },
      {
        "titre": "Methods of Monitoring Internal and External Loads and Their Relationships with Injury or Illness in Adolescent Athletes",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10356657/"
      },
      {
        "titre": "Variations of Workload Indices Prior to Injuries : a study in trail runners",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7312824/"
      },
      {
        "titre": "How much running is too much? Identifying high-risk running sessions in a 5200-person cohort study",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12421110/"
      },
      {
        "titre": "Assessing the relationship between training load and injury in ultramarathon runners",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12327882/"
      },
      {
        "titre": "Effects of undulatory, staggered and linear load manipulations in aerobic training in male recreational runners (essai randomisé)",
        "url": "https://link.springer.com/article/10.1186/s40798-019-0200-5"
      },
      {
        "titre": "Comparison of linear and undulating periodization resistance training : systematic review and meta-analysis",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12999919/"
      }
    ],
    "voirAussi": [
      "course-blessures-progression",
      "periodisation",
      "charge-forme-fraicheur",
      "course-periodisation-recuperation"
    ]
  },
  {
    "id": "course-nutrition-hydratation",
    "dossier": "course",
    "theme": "nutrition",
    "titre": "Course à pied : glucides pendant l'effort, hydratation, sodium (semi, marathon, ultra)",
    "sports": [
      "course"
    ],
    "motsCles": [
      "glucides",
      "gels",
      "60 g par heure",
      "90 g par heure",
      "entraînement de l'intestin",
      "hydratation",
      "boire à la soif",
      "hyponatrémie",
      "sodium",
      "ravitaillement",
      "marathon",
      "ultra",
      "carburant"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- **Glucides pendant l'effort** : vers **30 à 60 g par heure** au-delà d'une heure ; **jusqu'à 90 g par heure** au-delà de 2 h 30 à 3 h (mélange glucose et fructose, environ 2:1), avec **entraînement de l'intestin** à l'entraînement. Au-dessus de 90 g par heure, on est dans l'**expérimental**.\n- **Boire à la soif** : le consensus international sur l'hyponatrémie à l'effort recommande de boire **selon la soif**, ni plus ni moins, et non un volume fixe ; **boire le plus possible** est un facteur de risque.\n- La plupart des marathoniens **sous-alimentent** : en moyenne **35 g par heure** dans une étude ; ceux qui restent dans 60–90 g par heure sont plus souvent sous 3 h.",
    "recherche": "- **Recommandations** (ACSM et revues) : 30–60 g/h pour un effort de plus d'une heure ; 60 g/h les 2 h 30 premières, jusqu'à 90 g/h au-delà ; **ratio glucose/fructose ≈ 2:1** pour dépasser 60 g/h.\n- **Entraînement de l'intestin** : les preuves sont surtout **anecdotiques** ; boire des glucides régulièrement augmente peut-être la capacité d'absorption.\n- **Trail marathon** (coureurs d'élite déjà habitués) : **120 g/h** a donné **moins de lésions musculaires** et une meilleure récupération que 60–90 g/h (petite étude préliminaire). Sur 120 km d'ultra, l'apport allait de 22 à 63 g/h : les auteurs insistent sur l'individualisation.\n- **Hyponatrémie** : facteurs de risque = boire plus de 3 à 3,5 L pendant la course, gain de poids pendant l'effort, durée longue, sexe féminin, indice de masse corporelle extrême, anti-inflammatoires ; **5 à 15 %** des marathoniens peuvent en présenter un degré dans certaines séries. Sur un trail et un Ironman, le boire à la soif avec ravitaillements bien placés a presque supprimé l'hyponatrémie sans effet sur le temps. Les règlements de course peuvent imposer un schéma de boisson.\n- Les résultats sur le **sodium ajouté** n'ont pas été couverts par cette recherche.",
    "regles": "- Pour un semi : un gel ou 30 g de glucides vers 45 min si l'objectif dépasse 1 h 30, à tester à l'entraînement ; pour un marathon : **60 g/h** à tester en séances longues, jusqu'à 90 g/h pour les plus de 3 h ; pour un ultra : individualiser, commencer tôt et à intervalles réguliers.\n- Tester **le produit, la quantité et le rythme** sur les sorties longues, **jamais le jour de la course**.\n- **Boire à la soif**, sans forcer ; ne pas conseiller de boire « le plus possible ». Voir [[nutrition-glucides]] et [[chaleur-altitude]].\n- Pas de plan alimentaire détaillé, pas de régime, pas de conseil médical : orienter vers un diététicien du sport si besoin ([[energie-reds]]).",
    "pieges": "- Nouvelle boisson ou gel le jour de l'objectif.\n- Suivre « 500 mL par heure » à la lettre quand on est lent et qu'il fait frais.\n- Compter sur la seule soif pour manger : la sensation de faim arrive tard, la prise de glucides doit être **planifiée**.",
    "sources": [
      {
        "titre": "A Step Towards Personalized Sports Nutrition : Carbohydrate Intake During Exercise",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807/"
      },
      {
        "titre": "Nutritional Intake and Timing of Marathon Runners : Influence on Finishing Time",
        "url": "https://link.springer.com/article/10.1186/s40798-024-00801-w"
      },
      {
        "titre": "Effects of 120 vs. 60 and 90 g/h Carbohydrate Intake during a Trail Marathon",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7400827/"
      },
      {
        "titre": "Exercise-Induced Hyponatremia : international hydration recommendations (Gran Trail de Peñalara, Ironman)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8898836/"
      },
      {
        "titre": "Exercise-Associated Hyponatremia in Marathon Runners",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9699060/"
      }
    ],
    "voirAussi": [
      "nutrition-glucides",
      "chaleur-altitude",
      "energie-reds"
    ]
  },
  {
    "id": "course-pacing-course",
    "dossier": "course",
    "theme": "competition",
    "titre": "Course à pied : stratégie d'allure en course (5 km, 10 km, semi, marathon, cross)",
    "sports": [
      "course"
    ],
    "motsCles": [
      "allure de course",
      "pacing",
      "départ trop rapide",
      "négative split",
      "allure régulière",
      "final",
      "record du monde",
      "5 km",
      "10 km",
      "stratégie de course",
      "première moitié",
      "cross-country"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Sur **5 000 m et 10 000 m**, les records du monde sont courus à **allure presque régulière**, avec un **premier et un dernier kilomètre un peu plus rapides** que le milieu (profil en « U »). Les auteurs lisent la fin rapide comme une **réserve gardée** en milieu de course.\n- En **championnat**, les courses sont plutôt **tactiques** (allure variable, finale rapide) ; en **cross**, l'allure est surtout **décroissante**.\n- Au **marathon**, la quasi-totalité des amateurs ralentissent (**perte d'allure de ≈ 25 %** chez les marathoniens néerlandais étudiés, ≈ 11 % au semi) : partir **un peu trop lentement** coûte moins que partir trop vite.",
    "recherche": "- **Analyse des records du monde masculins** (32 records du 5000 m, 34 du 10 000 m, 1920–2004) : le premier et le dernier kilomètre sont plus rapides que le milieu ; la fin de course est un « sprint » issu d'une réserve.\n- **Revues récentes** : la forme en U apparaît en 1500 m, 5000 m et 10 000 m dans les meetings ; en championnat, un pacing **négatif** avec petites variations ; en cross, positif. La plupart des analyses de records sont **anciennes** ; les records récents peuvent suivre un profil différent.\n- **Marathon** : une analyse de très grandes séries de temps intermédiaires étudie les profils d'allure et leurs effets sur le résultat (je n'ai lu que le résumé) ; cohortes d'amateurs : perte d'allure forte, associée à un volume et une sortie longue plus faibles.",
    "regles": "- **10 km** : départ **à l'allure visée**, jamais plus vite sur le 1ᵉʳ km ; garder un peu de marge jusqu'au km 7 ; accélérer sur les 2 derniers km si les jambes répondent. Prévoir **±3 à 5 s/km** de variation selon le vent et les côtes.\n- **5 km** : départ **légèrement plus rapide** (de 2 à 3 s/km) puis régulier ; finir à fond.\n- **Semi et marathon** : allure régulière ; premier quart **légèrement plus lent** que l'allure visée ; voir [[allure-course-marathon]].\n- Rappeler que **chaleur, vent et côtes** font perdre du temps : adapter l'objectif plutôt que forcer.\n- Donner à l'utilisateur **une phrase de plan de course** (allure de départ, repère au km 5, repère au km 8) calculée à partir de l'objectif du plan.",
    "pieges": "- Partir « porté par la foule » trop vite : le temps perdu à la fin est supérieur au temps gagné au départ.\n- Se fier à la montre en côte : l'allure se juge à l'effort dans les côtes.",
    "sources": [
      {
        "titre": "An analysis of pacing strategies during men's world-record performances in track athletics",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19116437/"
      },
      {
        "titre": "Pacing profiles and tactical behaviors of elite runners",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8500812/"
      },
      {
        "titre": "Pacing strategy patterns and performance outcomes in marathon running : large-scale analysis of split time data",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13379030/"
      },
      {
        "titre": "Training for a (half-)marathon : volume and longest endurance run",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7496388/"
      }
    ],
    "voirAussi": [
      "allure-course-marathon"
    ]
  },
  {
    "id": "course-periodisation-recuperation",
    "dossier": "course",
    "theme": "planification",
    "titre": "Course à pied : périodisation d'une saison, montée du volume, semaines de récupération, calendrier de courses",
    "sports": [
      "course"
    ],
    "motsCles": [
      "périodisation",
      "saison",
      "macrocycle",
      "mésocycle",
      "montée du volume",
      "semaine de récupération",
      "semaine allégée",
      "double périodisation",
      "transition",
      "calendrier de courses",
      "courses préparatoires",
      "récupération après un marathon"
    ],
    "preuve": "pratique",
    "maj": "2026-11-09",
    "essentiel": "- Les coureurs d'élite font en général **une périodisation simple** (piste) ou **double** (deux marathons par an) ; la préparation générale (volume) précède la préparation spécifique (allure de course), et le volume **ne s'effondre pas** pendant la saison.\n- **Montée du volume** (élite) : la première semaine à **40–60 % du pic**, puis **+5 à +15 km par semaine** sur 8 à 12 semaines, d'abord en ajoutant des séances, puis en les allongeant.\n- **Transition** : 1 à 2 semaines de repos ou de footing facile (jusqu'à 4 semaines chez certains) après la saison ; **après un marathon**, 7 à 14 jours de repos complet ou très facile.\n- L'idée d'une **semaine allégée toutes les 3–4 semaines** est une **pratique de coachs**, pas une règle prouvée (aucune étude trouvée) ; elle reste un bon repère pour un amateur.",
    "recherche": "- **Haugen et al. (2022)** : les coureurs de piste font 9 ± 3 courses par an, les marathoniens 6 ± 2 dont 2 ± 1 marathons espacés d'au moins 3 mois ; la dernière course avant l'objectif est 4 ± 2 semaines (piste) ou 10 ± 5 semaines (marathon) avant ; l'affûtage commence **7 à 10 jours** avant l'objectif. Le **pic de volume** peut atteindre 20–30 km de plus que la moyenne, pendant 2–3 semaines seulement ; certains marathoniens utilisent un modèle linéaire inversé (pic de volume tard dans la préparation).\n- **Plans de marathon (92)** : montée d'environ 3 km par semaine (+5 à 9 %), pic 3,6 à 4,4 semaines avant la course, baisse de 22 à 31 % jusqu'à la semaine de course puis −46 à −54 % la dernière semaine.\n- **Affûtage** : voir [[affutage]] ; méta-analyse de Bosquet (2007) : 2 semaines, baisse de 41 à 60 % du volume, intensité inchangée ; une analyse de plus de 158 000 marathoniens amateurs va dans le sens d'un affûtage de **3 semaines**.\n- **Récupération entre séances** : on n'a pas trouvé d'étude sur l'espacement optimal des séances dures ; les courbatures disparaissent **avant** le retour complet de la fonction musculaire après un effort long ; les **footings de récupération** n'ont **aucune preuve** d'accélérer la récupération (leur intérêt est de ne pas gêner la récupération) ; massage, immersion en eau froide, récupération active : **preuves faibles**.\n- **Aucune étude** n'a testé « 3 semaines de charge, 1 allégée » comme règle ; le coach doit nuancer.",
    "regles": "- Structure d'un plan : **base → développement → spécifique → affûtage** ; sur 12 semaines : 2 à 3 semaines de base, 5 à 6 de développement, 2 à 3 de spécifique, 1 à 2 d'affûtage ; plus court : base écourtée.\n- **Une semaine plus légère** (≈ 80 % du volume) toutes les 4 semaines pour un amateur, jamais pendant la dernière phase ; la dire comme une habitude de coach.\n- Ne **jamais placer deux séances dures** à moins de 48 h, ni de séance dure la veille d'une course ; la veille : footing léger ou repos.\n- Après un marathon : **1 à 2 semaines** de repos et de footing facile ; après un 10 km : 2 à 5 jours faciles.\n- Voir aussi [[periodisation]] et [[surentrainement-fatigue]].",
    "pieges": "- Remplir toutes les semaines à 100 % sans respiration.\n- Utiliser un plan d'élite (11 à 14 séances par semaine) comme modèle pour un amateur.\n- Promettre qu'un massage ou un bain froid « fait récupérer plus vite ».",
    "sources": [
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      },
      {
        "titre": "Quantitative Analysis of 92 12-Week Sub-elite Marathon Training Plans",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11065819/"
      },
      {
        "titre": "Effects of tapering on performance : a meta-analysis (Bosquet et al., 2007)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/17762369/"
      },
      {
        "titre": "Effects of tapering on performance in endurance athletes : systematic review and meta-analysis (2023)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37163550/"
      },
      {
        "titre": "Effects of different recovery strategies following a half-marathon on fatigue markers in recreational runners",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6226207/"
      }
    ],
    "voirAussi": [
      "affutage",
      "periodisation",
      "surentrainement-fatigue"
    ]
  },
  {
    "id": "course-principes-generaux",
    "dossier": "course",
    "theme": "planification",
    "titre": "Course à pied : les principes qui tiennent d'un plan à l'autre",
    "sports": [
      "course"
    ],
    "motsCles": [
      "course à pied",
      "plan d'entraînement",
      "principes",
      "endurance",
      "80/20",
      "progressivité",
      "sortie longue",
      "qualité",
      "régularité",
      "comment s'entraîner",
      "5 km",
      "10 km",
      "semi",
      "marathon",
      "trail"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Tous les plans sérieux (Daniels, Pfitzinger, Hansons, Lydiard, Canova, Norvégiens) reposent sur les **mêmes briques** : beaucoup de course **facile**, **une ou deux séances de qualité** par semaine (seuil, VO2max, allure de course), **une sortie longue**, une **montée progressive** de la charge, des **semaines plus légères**, un **affûtage** avant l'objectif.\n- Ce qui change d'une école à l'autre, c'est surtout le **dosage** (volume, nombre de séances dures, place de l'allure de course) et la **spécificité** à mesure que la course approche. Aucune école n'a été prouvée supérieure aux autres par des essais comparatifs.\n- Chez les coureurs d'élite, **au moins 80 % du volume** est à intensité faible, toute l'année (Haugen et al., 2022). Chez les amateurs, la règle utile est la même : la majorité du temps facile, une minorité de qualité bien choisie.\n- La **régularité** compte plus que la séance parfaite : les études sur marathoniens amateurs associent un volume hebdomadaire plus élevé et une sortie longue de 30 à 35 km à de meilleurs chronos, sans lien net avec les blessures (voir [[course-marathon-methodes]]).",
    "recherche": "- Revue des coureurs de classe mondiale (800 m à marathon) : 11 à 14 séances par semaine, 80 % ou plus du volume à intensité faible, 5 à 15 % de séances à l'allure seuil, le reste à haute intensité ; la structure change peu au fil de l'année, c'est la **proportion de travail spécifique** qui augmente (Haugen et al., 2022, revue de la littérature et de la pratique).\n- Revues systématiques sur la distribution d'intensité chez les coureurs de demi-fond et de fond : les approches **polarisée** et **pyramidale** donnent de meilleurs gains que la distribution centrée sur le seuil ; la combinaison « 70 % de volume faible, 30 % de seuil et de haute intensité » est jugée nécessaire (revues de 2018 et 2022). Voir [[course-distribution-intensite]].\n- Les plans de marathon de niveau sous-élite montrent aussi une très grande part de zone 2 (environ 65 % du volume) et seulement 5 à 8 % en zones 4 et 5 (analyse de 92 plans, 2024).",
    "regles": "- Construire tout plan avec : une base facile dominante, une séance de qualité (deux à partir de 4 séances par semaine et hors phase de base), une sortie longue, au moins un jour sans séance par semaine, un affûtage avant la course.\n- Adapter les chiffres au **niveau réel** de la personne (ses sorties récentes), jamais à un plan tout fait : le moteur de l'application calcule les allures, le coach explique.\n- Expliquer le **but** de chaque séance en une phrase (endurance, vitesse, allure de course, solidité).\n- Si une demande va contre ces principes (par exemple enchaîner des séances dures chaque jour), le dire franchement avec la raison, puis faire ce que la personne décide.",
    "pieges": "- Croire qu'une méthode « prouvée » existe : les écoles sont des cadres de coaching, pas des résultats d'essais contrôlés.\n- Copier le volume d'un plan d'élite : 130 à 220 km par semaine chez l'élite ne se transpose pas.\n- Faire toutes les sorties à la même allure moyenne (ni facile, ni dure).",
    "sources": [
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      },
      {
        "titre": "Training-intensity distribution in middle- and long-distance runners: a systematic review (2018)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29182410/"
      },
      {
        "titre": "Training-intensity distribution on middle- and long-distance runners: a systematic review (2022)",
        "url": "https://lida.sport-iat.de/ta/Record/4075045"
      },
      {
        "titre": "Quantitative Analysis of 92 12-Week Sub-elite Marathon Training Plans",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11065819/"
      }
    ],
    "voirAussi": [
      "course-marathon-methodes",
      "course-distribution-intensite"
    ]
  },
  {
    "id": "course-reprise-debutants",
    "dossier": "course",
    "theme": "profils",
    "titre": "Course à pied : débutants, reprise après arrêt, désentraînement et réentraînement",
    "sports": [
      "course"
    ],
    "motsCles": [
      "débutant",
      "couch to 5k",
      "alterner marche et course",
      "reprise",
      "arrêt",
      "désentraînement",
      "perte de niveau",
      "retrouver son niveau",
      "blessé",
      "aqua jogging",
      "vélo",
      "vétérans",
      "masters",
      "premier 5 km"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- **Débutant** : commencer par **alterner marche et course**, 3 séances par semaine, avec une **progression lente** ; les programmes structurés protègent mieux que le « je fais ce que je sens ». Moins d'un tiers des participants à un programme de type « Couch to 5K » le terminent ; avoir déjà été blessé multiplie le risque.\n- **Désentraînement** : la VO2max baisse en quelques jours à semaines (≈ **−7 % en 12 jours**, ≈ **−10 % à 5 semaines**, ≈ **−20 % à 2 mois**), surtout par baisse du volume sanguin ; l'**endurance** (temps jusqu'à l'épuisement) baisse vite aussi (≈ −9 % en 2 semaines). L'**économie de course** baisse moins vite.\n- **Réentraînement** : on récupère **plus vite qu'on ne perd**, souvent en un temps comparable à la durée de l'arrêt chez des athlètes entraînés ; l'économie de course et la masse musculaire reviennent plus lentement.\n- **Partir du principe que le niveau a baissé** : un vieux record ne sert pas de référence.",
    "recherche": "- **Revue sur le désentraînement** (41 études) : VO2max −7 % à 12 jours, −4,7 % à 14 jours, −10,1 % à 5 semaines, ≈ −20 % à 2 mois (long terme > 4 semaines). Le volume sanguin baisse de ≈ 9 % en 2 à 4 semaines d'inactivité complète ; le volume d'éjection baisse (≈ −4 % à 2 semaines, ≈ −14 % à 56 jours) ; la fréquence cardiaque maximale monte de 2 à 9 bpm. L'enzyme mitochondriale (citrate synthase) baisse de 5 % après 6 jours et de ≈ 29 % après 10 jours. **Entraînement réduit** : quatre semaines à faible volume et intensité modérée à élevée maintiennent la VO2max ; **une séance intense par semaine** pendant un arrêt de 8 semaines la préserve, **pas** l'entraînement facile seul ; mais l'endurance peut quand même baisser (−21 % du temps jusqu'à l'épuisement dans un cas).\n- **Athlètes vétérans** : 3 mois d'arrêt = environ **10 % de VO2max perdu**, soit l'équivalent d'un vieillissement d'environ 15 ans ; ces athlètes peuvent retrouver leur VO2max en un temps comparable à la durée de l'arrêt.\n- **Aqua-jogging** (course en eau profonde) : 6 semaines **maintiennent la VO2max** de coureurs entraînés (essai de 16 hommes) ; la VO2max mesurée en eau est de ≈ 75 % de celle sur tapis ; **le vélo** et l'aqua-jogging maintiennent le temps sur 2 miles malgré une petite perte de VO2max (étude de 1993).\n- **Débutants** : les coureurs qui improvisent se blessent plus que ceux qui suivent un programme structuré (étude britannique, observationnelle) ; un programme de graduation seul n'a pas réduit les blessures dans un essai sur des débutants (cité sans texte complet).",
    "regles": "- **Reprise après arrêt** (repères de terrain, non validés par des essais) : si moins de 2 semaines d'arrêt, reprendre à 80–90 % du volume précédent ; **2 à 8 semaines**, reprendre à 60 % et remonter de 10 % par semaine ; plus de 8 semaines, traiter comme un nouveau départ progressif et **utiliser une sortie test**. Jamais d'intensité la première semaine de reprise ; une séance de qualité légère à partir de la 2ᵉ–3ᵉ semaine (voir [[reprise-apres-arret]]).\n- **Débutant** : 3 séances, 20 à 30 min, alternance course/marche (par exemple 1 min de course et 2 min de marche, puis 2/1, 3/1…), un jour de repos entre deux séances, objectif **finir** un 5 km avant de chercher un chrono.\n- Blessé : proposer vélo ou aqua-jogging pour **maintenir la forme**, sans présenter ça comme un équivalent, et **orienter vers un professionnel**.\n- Vétérans et reprise : garder au moins **une séance d'intensité** par semaine dès que la douleur le permet.",
    "pieges": "- Reprendre au volume d'avant l'arrêt.\n- Calibrer un plan sur un chrono ancien (voir [[course-tests-terrain]]).\n- Croire qu'un bon test récent prouve que la forme d'endurance est intacte.",
    "sources": [
      {
        "titre": "Cardiorespiratory and metabolic consequences of detraining in endurance athletes",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10853933/"
      },
      {
        "titre": "The Impact of Training on the Loss of Cardiorespiratory Fitness in Aging Masters Endurance Athletes",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9517884/"
      },
      {
        "titre": "Influence of water run training on the maintenance of aerobic performance",
        "url": "https://pubmed.ncbi.nlm.nih.gov/8871917"
      },
      {
        "titre": "Effect of water running and cycling on maximum oxygen consumption and 2-mile run performance",
        "url": "https://pubmed.ncbi.nlm.nih.gov/8427367/"
      },
      {
        "titre": "Couch-to-5k or Couch to Ouch : non-completion and musculoskeletal injury",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37681822/"
      },
      {
        "titre": "Running with injury : UK novice and recreational runners",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29853263/"
      }
    ],
    "voirAussi": [
      "reprise-apres-arret",
      "course-tests-terrain"
    ]
  },
  {
    "id": "course-semi-marathon",
    "dossier": "course",
    "theme": "planification",
    "titre": "Course à pied : préparer un semi-marathon",
    "sports": [
      "course"
    ],
    "motsCles": [
      "semi-marathon",
      "semi",
      "21 km",
      "21",
      "1 km",
      "plan semi",
      "sortie longue semi",
      "volume hebdomadaire",
      "allure semi",
      "seuil"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Le semi se prépare comme un 10 km **plus endurant** : sortie longue qui dépasse la distance de la course, du travail au **seuil** (autour de l'allure semi) et à l'allure de course, un volume hebdomadaire plus haut.\n- Chez des coureurs amateurs, un **volume hebdomadaire supérieur à 32 km** et une **sortie longue de plus de 21 km** vont avec un chrono plus rapide et une moindre perte d'allure, **sans plus de blessures** dans cette étude observationnelle.\n- L'allure d'entraînement moyenne compte aussi : s'entraîner plus vite en moyenne va avec un meilleur chrono.",
    "recherche": "- Étude néerlandaise (cohorte INSPIRE, 556 semi-marathoniens et 441 marathoniens, entraînement déclaré 2 à 6 semaines avant la course) : au semi, courir plus de 32 km par semaine = environ **4,2 min plus vite** que 20–32 km ; une sortie longue de plus de 21 km = environ **3,9 min plus vite** que 15–21 km ; une allure d'entraînement sous 5:15/km = environ **13,6 min plus vite** qu'une allure autour de 5:15–6:00/km. Aucune de ces habitudes n'a été associée à plus de blessures (48 % de blessés au semi pendant le suivi, 55 % au marathon, tous profils confondus).\n- Limites : données déclarées, pas de mesure d'intensité, coureurs plus expérimentés que les exclus ; ce sont des associations, pas des causes (les coureurs plus rapides s'entraînent aussi plus).\n- Séances types de l'élite pour le demi-fond long (Haugen et al., 2022) : tempo de 20 à 50 min autour de l'allure semi, intervalles de seuil (10–12 × 1000 m récup 1 min), sortie longue progressive de 45 à 90 min qui finit à l'allure semi.",
    "regles": "- Semaine type (3 à 5 séances) : footing, séance de **seuil** (tempo continu de 20 à 35 min ou blocs de 3 × 10 min), séance d'**allure de course** (par exemple 3 × 3 km), sortie longue de 60 à 100 min progressive.\n- Sortie longue : viser autour de la distance de la course (jusqu'à 21 km environ) sans l'imposer à un débutant ; elle ne dépasse pas ≈ 30 à 40 % du volume hebdomadaire (repère de coach, non prouvé).\n- Affûtage de 7 à 10 jours : volume ≈ −40 à −60 %, intensité et fréquence maintenues (voir [[affutage]]).\n- Si la personne court moins de 20 km par semaine, le plan vise d'abord le **finir** et la régularité, pas un chrono.",
    "pieges": "- Interpréter l'étude néerlandaise comme « courir plus vite en entraînement rend plus rapide » : c'est une association.\n- Allonger la sortie longue d'un coup (voir [[course-blessures-progression]] : les pics de séance comptent plus que le total hebdomadaire).",
    "sources": [
      {
        "titre": "Training for a (half-)marathon: training volume and longest endurance run related to performance and running injuries",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7496388/"
      },
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      }
    ],
    "voirAussi": [
      "affutage",
      "course-blessures-progression"
    ]
  },
  {
    "id": "course-seuil-norvegien",
    "dossier": "course",
    "theme": "intensite",
    "titre": "Course à pied : le modèle norvégien (intervalles de seuil guidés par la lactatémie) pour les coureurs",
    "sports": [
      "course"
    ],
    "motsCles": [
      "norvégien",
      "Bakken",
      "Ingebrigtsen",
      "lactate",
      "2 à 4 mmol",
      "double seuil",
      "intervalles de seuil",
      "400 m",
      "1000 m",
      "lactatémie",
      "haut volume faible intensité"
    ],
    "preuve": "debattu",
    "maj": "2026-11-09",
    "essentiel": "- Modèle de coachs norvégiens (Bakken, famille Ingebrigtsen) : **beaucoup de volume facile** (jusqu'à 150–180 km par semaine) et **3 à 4 séances de seuil par semaine** en **intervalles courts**, pilotées par la **lactatémie** (≈ 2 à 4,5 mmol/L), plus **une séance de VO2max**.\n- L'idée : en courant des répétitions courtes (400–1000 m, ou 2000–3000 m) à une allure légèrement plus rapide que le seuil continu, avec une récupération brève (20 s à 1,5 min), on accumule **beaucoup de travail près du seuil avec peu de fatigue**.\n- Ce modèle n'est **pas démontré** : les auteurs eux-mêmes disent qu'aucun essai contrôlé ne l'a testé. Il ne convient pas à un amateur sans suivi de lactate.",
    "recherche": "- Revue de Casado, Foster, Bakken et Tjelta (2023), dont deux auteurs sont liés au modèle : observations de cas et de coachs. Exemples : 20–25 × 400 m en moyenne 64 s avec 30 s de récupération (≈ allure 5000 m à 13:20), 20 × 400 m en 62 s avec 60 s de récupération ; la lactatémie reste sous 4 mmol/L. Sessions de 8 à 12 km au total.\n- Distribution : **pyramidale en préparation, plus polarisée en période de compétition**, avec 2 séances de seuil retirées et une séance sur piste à l'allure de course.\n- Seule donnée expérimentale proche : 8 coureurs de demi-fond, 8 semaines d'un test hebdomadaire de 20 min à 4 mmol/L ; progrès plus grands chez ceux qui gardaient une lactatémie stable (échantillon minuscule).\n- Limites : échantillons de 1500 m et 5000 m, applicabilité au marathon incertaine, risque accru de blessure et de surcharge avec plus de séances intenses.",
    "regles": "- À un amateur : présenter l'idée **sans** l'imposer. On peut s'en inspirer ainsi : **intervalles de seuil courts** (par exemple 6 × 1000 m à l'allure seuil avec 60 s de trot, ou 10 × 400 m avec 30–40 s de trot) à la place d'un tempo continu quand la personne se fatigue trop vite.\n- Sans mesure de lactate, piloter à l'**effort** : « dur mais tenable », jamais à fond ; surveiller que la 10ᵉ répétition ressemble à la première.\n- Ne pas passer à 3–4 séances de seuil par semaine : le dosage d'élite n'est pas transposable.\n- Voir [[methode-norvegienne]] (fiche générale) et [[course-seuil-tempo]].",
    "pieges": "- Copier les volumes de l'élite : le modèle suppose 150–180 km par semaine de facile.\n- Croire à une méthode « prouvée » parce qu'elle a produit des champions (génétique, encadrement et reste de l'entraînement ne sont pas séparables).",
    "sources": [
      {
        "titre": "Lactate-guided threshold interval training within a high-volume low-intensity approach (Casado et al., 2023)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10000870/"
      },
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      }
    ],
    "voirAussi": [
      "methode-norvegienne",
      "course-seuil-tempo"
    ]
  },
  {
    "id": "course-seuil-tempo",
    "dossier": "course",
    "theme": "intensite",
    "titre": "Course à pied : le seuil et le tempo (continu ou par intervalles)",
    "sports": [
      "course"
    ],
    "motsCles": [
      "seuil",
      "tempo",
      "allure seuil",
      "seuil lactique",
      "tempo continu",
      "cruise intervals",
      "intervalles de seuil",
      "allure semi",
      "lactate",
      "20 minutes",
      "séance de seuil"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Le **tempo / seuil** est un effort **soutenu mais contrôlé**, à peu près à l'allure d'un **semi-marathon** pour un coureur entraîné (allure que l'on tiendrait environ une heure). Il repousse le moment où l'on s'essouffle.\n- Deux façons de le faire : **continu** (20 à 40 min d'une traite) ou par **intervalles** (par exemple 3 × 10 min, 4 × 8 min, ou des répétitions plus courtes avec 30 à 90 s de récupération).\n- Chez les coureurs d'élite, le seuil est **fréquent** : de 5 à 15 % du volume d'une préparation, des séances de 30 à 75 min cumulées ; chez les Kényans étudiés, le tempo représenterait environ 20 % du volume annuel.",
    "recherche": "- **Elite** (Haugen et al., 2022) : **tempo continu** autour de l'allure semi, 20 à 50 min, sans fatigue excessive ; **intervalles de seuil** de 3 à 15 min (10–12 × 1000 m avec 1 min de récupération, 4 × 5000 m avec 1000 m de trot), 30 à 75 min au total.\n- **Continu contre intervalles** : sur de courts essais chez des coureurs récréatifs, les deux modes produisent des adaptations et une dépense d'oxygène **semblables** ; le continu couvre environ 10 % de distance en plus sur 20 min. Je n'ai pas trouvé d'essai long comparant l'effet sur le seuil lui-même.\n- **Intervalles de seuil guidés par la lactatémie** (Casado et al., 2023) : des répétitions courtes (400–1000 m, ou 2000–3000 m) permettent de courir **plus vite qu'en continu** avec une lactatémie contenue (2–4 mmol/L), donc d'ajouter des séances sans trop de fatigue ; modèle issu de coachs norvégiens, **aucun essai contrôlé** sur lui : voir [[course-seuil-norvegien]].\n- **Individualisation** : à lactatémie fixe de 2 mmol/L, les réponses individuelles de %VO2max, de FC et d'effort perçu varient beaucoup : les coureurs au seuil élevé doivent choisir leur intensité plus prudemment.",
    "regles": "- Seuil continu dès **15 à 20 min** en phase de développement, jusqu'à **25 à 35 min** en phase spécifique ; par intervalles pour la **première approche** (2 × 8 min, 3 × 8–10 min avec 2 min de récupération trottinée).\n- L'allure seuil est donnée par l'application (≈ 1,04 × l'allure de course dans le moteur de Rush) ; le **tempo** est un peu plus lent (≈ 1,07 ×). Si la personne n'arrive pas à tenir, **ralentir de 5 à 10 s/km** plutôt que raccourcir.\n- Une séance de seuil par semaine (deux au-delà de 4 séances de course), éloignée d'au moins 48 h d'une séance de VO2max.\n- Jamais le dernier jour avant une course.",
    "pieges": "- Courir le tempo trop vite : il devient une séance de VO2max en continu, très fatigante.\n- Croire que le seuil se « mesure » à la sensation seule : un test de terrain (voir [[course-tests-terrain]]) aide à fixer l'allure.\n- Appliquer à un amateur le volume de seuil d'un élite.",
    "sources": [
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      },
      {
        "titre": "Lactate-guided threshold interval training within a high-volume low-intensity approach (Casado et al., 2023)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10000870/"
      },
      {
        "titre": "From incremental test to continuous running at fixed lactate thresholds",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10611166/"
      },
      {
        "titre": "Oxygen uptake in maximal effort constant rate and interval running",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3826314/"
      }
    ],
    "voirAussi": [
      "course-seuil-norvegien",
      "course-tests-terrain"
    ]
  },
  {
    "id": "course-tests-terrain",
    "dossier": "course",
    "theme": "mesure",
    "titre": "Course à pied : tests de terrain (3 km, 30 minutes, vitesse critique) et calibrage d'un plan",
    "sports": [
      "course"
    ],
    "motsCles": [
      "test",
      "sortie test",
      "3 km chrono",
      "test 30 minutes",
      "vitesse critique",
      "VMA",
      "vitesse maximale aérobie",
      "3000 m",
      "calibrer",
      "niveau",
      "chrono récent",
      "estimer son niveau",
      "5 km test",
      "Riegel"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Quand le niveau n'est pas connu (pas de chrono récent), la **bonne méthode** est un **test court** avant de fixer les allures du plan : **3 km chrono** (équivalent de la vitesse maximale aérobie, ≈ 10 à 15 min d'effort) ou **30 minutes à fond régulier** (équivalent du seuil lactique).\n- On convertit ensuite le résultat sur la distance de la course avec la formule de **Riegel** (T2 = T1 × (D2/D1)^1,06) ; elle est **optimiste** pour passer d'un court effort à un 10 km ou plus chez quelqu'un qui manque d'endurance.\n- **Dans Rush** : sans donnée récente, la première séance du plan est un **3 km chrono** ; la personne donne son temps, le coach recalibre **toutes les allures**. Avec des sorties récentes, pas de test.",
    "recherche": "- **Test de 30 min** : sur 27 coureurs et triathlètes, la vitesse moyenne d'un 30 min à fond estimait la vitesse au seuil lactique **sans écart significatif** avec le critère de laboratoire (erreur standard 0,21 m/s), mieux que la méthode VDOT (0,41 m/s).\n- **3000 m** : chez des coureurs universitaires, la vitesse moyenne d'un 3000 m **approchait la vitesse aérobie maximale** mesurée au test progressif (sous-estimation de 0,46 %) : étude unique, un groupe d'athlètes.\n- **Test 9/3 min** (9 min puis 3 min à fond) et **test de 3 min « tout-out »** : méthodes de **vitesse critique** ; le 3 min en dehors du laboratoire **n'estime pas fiablement** le seuil quand le coureur voit le temps et gère son allure. L'estimation de la vitesse critique **dépend de la méthode d'ajustement** : garder la même méthode au fil d'une saison. Les modèles sont moins précis pour des efforts très courts (> 150 % de la vitesse critique).\n- Un 4 min chrono est fiable pour mesurer la performance mais peut **sous-estimer** la VO2max.\n- Aucun test de 3 km n'a été validé **directement** comme estimation du seuil : n'en déduire qu'une **vitesse aérobie**.",
    "regles": "- **Protocole de la sortie test (3 km)** : 12 min d'échauffement facile + 4 lignes droites, **3 km sur piste ou terrain plat**, **départ prudent puis régulier** (viser un 2ᵉ km égal au 1ᵉʳ, finir en accélérant), 10 min de retour au calme. Conditions : en forme, bien reposé, pas par grosse chaleur, pas la veille d'une séance dure.\n- Après le test : demander le **temps exact** (mm:ss), le **ressenti** (RPE sur 10) et les conditions (vent, côte). Convertir avec Riegel ; **ne jamais prendre le chrono d'un test raté** (départ trop rapide, blessure) pour le niveau.\n- Si le chrono est **bien meilleur ou bien plus mauvais** que l'estimation, recalibrer **tout le plan** et le dire.\n- Un test tous les 6 à 8 semaines suffit à recaler les allures ; ne pas en faire plus.\n- Un test n'est **pas** une obligation : si la personne refuse, partir de ses sorties récentes ou d'un temps visé, en le disant.",
    "pieges": "- Test fait fatigué, après une séance dure ou en côte.\n- Départ trop rapide : le 3ᵉ kilomètre s'effondre.\n- Comparer un test de piste à un test de route avec vent.",
    "sources": [
      {
        "titre": "A comparison of methods for estimating the lactate threshold (30 min, VDOT, 3200 m, Conconi)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/16095403/"
      },
      {
        "titre": "3000 m time trial as estimate of maximal aerobic speed in collegiate runners (Frontiers, 2022)",
        "url": "https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2022.1005259/full"
      },
      {
        "titre": "The 9/3 Min Running Test : estimate critical and maximal aerobic power",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11770271/"
      },
      {
        "titre": "A three-minute all-out test performed in a remote setting does not provide a valid estimate of the maximum metabolic steady state",
        "url": "https://link.springer.com/article/10.1007/s00421-022-05020-3"
      },
      {
        "titre": "Applying the Critical Speed Concept to Racing Strategy and Interval Training Prescription",
        "url": "https://pubmed.ncbi.nlm.nih.gov/27197057/"
      },
      {
        "titre": "The Measurement and Application of Critical Speed and D' in Running : a scoping review",
        "url": "https://link.springer.com/article/10.1007/s40279-026-02410-x"
      },
      {
        "titre": "The Reliability and Validity of a Four-Minute Running Time-Trial",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5413511/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "course-trail-ultra",
    "dossier": "course",
    "theme": "planification",
    "titre": "Trail et ultra : dénivelé, descentes, sorties enchaînées, volume, blessures",
    "sports": [
      "course"
    ],
    "motsCles": [
      "trail",
      "ultra",
      "ultra-trail",
      "dénivelé",
      "D+",
      "descente",
      "excentrique",
      "marche rapide",
      "sorties enchaînées",
      "back-to-back",
      "temps sur les jambes",
      "bâtons",
      "50 km",
      "100 km",
      "UTMB",
      "montagne"
    ],
    "preuve": "pratique",
    "maj": "2026-11-09",
    "essentiel": "- En trail, **la pente change le coût de la course** : il augmente à peu près **linéairement en montée** ; **en descente**, il baisse jusqu'à environ **−10 % à −20 %** de pente puis remonte. La descente est aussi une **charge excentrique** (les muscles freinent), qui provoque des courbatures et des pertes de force.\n- La **descente se prépare** : une exposition préalable protège les séances suivantes (**effet de répétition**, jusqu'à plusieurs semaines) ; les coachs recommandent un peu de descente dans la sortie longue et du renfort excentrique si on vit sur du plat.\n- Pour les ultras, **le volume et le temps sur les jambes** comptent, avec des **sorties enchaînées** (deux jours de suite) et du **dénivelé** cumulé ; mais la preuve scientifique directe est **mince**.",
    "recherche": "- **Montée et descente** (revue de 2025, *Frontiers*) : coût énergétique en montée croissant avec la pente ; en descente, minimum autour de −10 à −20 % ; la fréquence cardiaque est un **mauvais guide** en descente (elle monte près du maximum à ≈ 70 % de VO2max). Après une descente, la force des extenseurs du genou chute de 14 à 55 % et celle des fléchisseurs plantaires de 15 à 25 %, jusqu'à **48 h**. L'effet de répétition réduit courbatures et perte de force aux séances suivantes.\n- **Cadence** : une cadence plus haute réduit la charge à chaque pas en montée comme en descente ; **chaussures** : les chaussures à plaque carbone réduisent le coût de la course sur plat, en montée et en descente, avec des résultats variables ; les chaussures de trail très rigides n'ont pas amélioré l'économie à plat et ont légèrement augmenté le coût en montée (≈ 2 %).\n- **Blessures en trail** : environ **10,7 à 19,6 blessures pour 1000 heures d'entraînement**, contre 2,5 à 5,8 sur route (même revue), avec des charges verticales plus fortes en descente.\n- **Ultra** : étude de 106 coureurs préparant les Comrades : un volume faible (moins de 100 km par semaine) va avec **plus** de blessures, un volume d'environ 150 km avec le risque le plus bas ; la **fréquence** d'entraînement compte plus que les variations brutales de charge ; les variations de charge (ACWR) ont peu d'effet (observationnel). Pour les 24 h, les caractéristiques d'entraînement prédisent peu la performance (revue narrative).\n- **Pratique de coachs** (blogs, aucune étude) : 20 à 30 min de descente cumulée dans une séance, 5 à 8 descentes d'1 min en fin de sortie longue, 1500–2000 pieds (≈ 450–600 m) de D+ par jour en moyenne sur de nombreuses semaines pour un ultra de montagne, un stage de 2–3 jours en montagne 4 à 6 semaines avant ; dernière séance excentrique dure environ **2 semaines** avant la course.",
    "regles": "- Préparation trail : monter progressivement le **D+ hebdomadaire** (+10 % environ), faire de la **marche rapide en montée** quand la pente dépasse ce qu'on peut courir sans dépasser l'allure facile ; s'entraîner à la descente à intensité faible d'abord.\n- Sorties enchaînées (samedi + dimanche) **seulement** pour des coureurs expérimentés qui préparent 50 km ou plus, en gardant la 2ᵉ sortie facile.\n- Prévoir des séances de **force** (fentes, step-downs, montées sur banc) : voir [[course-force-economie]] et [[force-pour-endurants]].\n- Pour les ultras : la nutrition fait partie de l'entraînement (voir [[course-nutrition-hydratation]]) ; la chaleur et l'altitude : [[chaleur-altitude]].\n- Ne jamais donner de volume ou de dénivelé inventé : partir de l'historique de la personne.",
    "pieges": "- Chercher le dénivelé et la descente trop vite : courbatures longues, tendinopathies.\n- Mesurer l'intensité à la fréquence cardiaque dans les descentes.\n- Copier un plan d'ultra de coureur d'élite.",
    "sources": [
      {
        "titre": "A review of uphill and downhill running : biomechanics, physiology and modulating factors (Frontiers, 2025)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12592170/"
      },
      {
        "titre": "Biomechanics and Physiology of Uphill and Downhill Running (Sports Medicine, 2017)",
        "url": "https://link.springer.com/article/10.1007/s40279-016-0605-y"
      },
      {
        "titre": "Assessing the relationship between training load and injury in ultramarathon runners",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12327882/"
      },
      {
        "titre": "24-Hour Ultra-Marathon Running : a narrative review of performance factors",
        "url": "https://link.springer.com/article/10.1186/s40798-026-00997-z"
      },
      {
        "titre": "Downhill running training (TrainRight, blog de coach)",
        "url": "https://trainright.com/downhill-running-training-go-faster-hurt-less/"
      },
      {
        "titre": "Maximizing vert (Ultrarunning, article de coach)",
        "url": "https://ultrarunning.com/featured/maximizing-vert/"
      }
    ],
    "voirAussi": [
      "course-force-economie",
      "force-pour-endurants",
      "course-nutrition-hydratation",
      "chaleur-altitude"
    ]
  },
  {
    "id": "course-vdot-allures",
    "dossier": "course",
    "theme": "mesure",
    "titre": "Course à pied : niveau, VDOT, équivalences de chrono et allures d'entraînement",
    "sports": [
      "course"
    ],
    "motsCles": [
      "VDOT",
      "Daniels",
      "allures d'entraînement",
      "allure seuil",
      "allure tempo",
      "allure facile",
      "allure d'intervalle",
      "Riegel",
      "équivalence de temps",
      "prédiction de chrono",
      "VMA",
      "vVO2max",
      "pace",
      "min/km"
    ],
    "preuve": "pratique",
    "maj": "2026-11-09",
    "essentiel": "- Le **VDOT** de Jack Daniels est une « note de forme » déduite d'un chrono récent : elle sert à en déduire des **allures d'entraînement** (facile, marathon, seuil, intervalle, répétition) et des **équivalences** entre distances.\n- Les allures d'entraînement sont des **fractions fixes** d'une vitesse liée au VDOT. Les calculateurs en ligne donnent des pourcentages un peu différents : retenir des **ordres de grandeur**, pas des chiffres au centième.\n- Pour passer d'une distance à l'autre, la formule la plus simple est celle de **Riegel** : T2 = T1 × (D2 / D1)^1,06. Elle est correcte pour des coureurs bien entraînés sur ces distances, et **optimiste** quand on convertit un court effort en 10 km chez quelqu'un qui manque d'endurance.\n- **Dans Rush**, le niveau est estimé avec la formule de Riegel à partir des sorties **récentes** (jamais d'un vieux record), puis les allures sont des **multiples de l'allure de course visée** (voir plus bas). Le coach explique, il ne recalcule pas lui-même.",
    "recherche": "- Base du VDOT : Daniels et Gilbert, *Oxygen Power* (1979) : le coût en oxygène de la course est une fonction de la vitesse, et la fraction de VO2max soutenable dépend de la durée de l'effort. Les calculateurs en ligne reprennent ce modèle ; les coefficients du second terme (fraction de VO2max selon la durée) **diffèrent selon les sources** et je n'ai pas pu les vérifier dans le livre. Le VDOT est jugé fiable pour des efforts d'environ 1,5 à 50 km sur parcours plat.\n- Intensités données par un calculateur (à vérifier dans le livre) : facile ≈ 70 % de la vitesse VDOT, marathon ≈ 80 %, seuil ≈ 88 %, intervalle ≈ 98 %. D'autres sources donnent facile autour de 59 à 74 % et marathon 79 à 84 % : les bornes varient.\n- Rôle des zones (Daniels, tel que repris par les sources secondaires) : **facile** = récupération et endurance, **marathon** = allure de la course, **seuil** = effort « confortablement dur » qui élève le seuil lactique, **intervalle** = effort aérobie rapide qui développe la VO2max, **répétition** = vitesse et économie, avec beaucoup de récupération.\n- Validation d'un test de terrain : une étude sur 27 coureurs a trouvé que la méthode VDOT estime la vitesse au seuil lactique sans écart significatif avec la mesure en laboratoire, mais avec une erreur plus grande (0,41 m/s) que le test de 30 minutes (0,21 m/s) : voir [[course-tests-terrain]].",
    "regles": "- Dire que les allures sont des **repères calculés** à partir du niveau actuel, pas des vérités : après quelques séances, on les ajuste (l'utilisateur peut demander plus doux ou plus vite, et le coach recalcule).\n- Chiffres du moteur de l'application (choix de conception, pas résultats d'étude) : par rapport à l'allure de course visée, VMA ≈ 0,935 ×, allure 5 km ≈ 0,97 ×, seuil ≈ 1,04 ×, tempo ≈ 1,07 ×, footing facile ≈ 1,27 ×, sortie longue ≈ 1,30 × ; le footing est plafonné à l'allure facile réellement courue (+3 %).\n- Sans chrono récent, ne jamais s'appuyer sur un vieux record : proposer une **sortie test** (voir [[course-tests-terrain]]).\n- Ne pas promettre un chrono parce que la formule le « permet » : l'écart entre le niveau actuel et l'objectif doit être dit.",
    "pieges": "- Convertir un 5 km en 10 km (ou en marathon) sans tenir compte de l'endurance : la prédiction est optimiste.\n- Prendre une allure facile calculée plus lente que ce que la personne court vraiment : le plan lui demande alors de ralentir sans raison.\n- Utiliser un chrono couru en côte, par chaleur ou en groupe comme référence.",
    "sources": [
      {
        "titre": "VDOT : méthode et pourcentages (calculateur, source secondaire)",
        "url": "https://runcalcs.pages.dev/training/jack-daniels-vdot-calculator/"
      },
      {
        "titre": "Script de calcul du VDOT, coefficients discutés (forum intervals.icu)",
        "url": "https://forum.intervals.icu/t/script-for-calculating-jack-daniels-vdot/131024"
      },
      {
        "titre": "A comparison of methods for estimating the lactate threshold",
        "url": "https://pubmed.ncbi.nlm.nih.gov/16095403/"
      }
    ],
    "voirAussi": [
      "course-tests-terrain"
    ]
  },
  {
    "id": "course-vitesse-courte-distance",
    "dossier": "course",
    "theme": "intensite",
    "titre": "Course à pied : courte distance (800 m, 1500 m, 3000 m, 5000 m) : vitesse, lactate, côtes, lignes droites",
    "sports": [
      "course"
    ],
    "motsCles": [
      "800 m",
      "1500 m",
      "3000 m",
      "5000 m",
      "demi-fond",
      "vitesse",
      "lignes droites",
      "côtes",
      "sprints",
      "tolérance au lactate",
      "réserve anaérobie",
      "vitesse maximale",
      "spécifique",
      "piste"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Le demi-fond (800–1500 m) demande une **VO2max élevée**, de la **capacité anaérobie** et de la **vitesse** : l'entraînement du **800 m** est plus intense et plus court que celui du **1500 m**, qui reste plutôt pyramidal avec beaucoup de facile.\n- Le **5000 m** ajoute 1 à 2 séances par semaine de **tolérance au lactate** (150 à 600 m à l'allure 800–1500 m avec 1 à 3 min de récupération) en période spécifique.\n- Pour un amateur sur 5 km : **côtes courtes**, une séance de **VMA** et une séance de **seuil**, sans aller chercher les séances d'élite de vitesse maximale.",
    "recherche": "- **Revue des 800/1500 m de classe mondiale** (« Crossing the Golden Training Divide », 2021) : volume en préparation avancée de **70 à 120 km/sem (800 m)** et **120 à 170 km/sem (1500 m)** ; sortie longue de 5–10 km (800 m) et 13–17 km (1500 m) ; 500 à 600 h par an. Les 1500 m font **8 à 11 séances faciles par semaine**, les 800 m 3 à 5. Séances types : seuil (8–12 × 800–1000 m), VO2max (4–7 × 800–1000 m), **tolérance au lactate** (10–16 × 200 m), **production de lactate** (5–7 × 300 m avec 3–5 min de récupération), **côtes** de 15 s à 4 min.\n- **Réserve de vitesse anaérobie** (Sandford) : l'écart entre la vitesse aérobie maximale (MAS) et la vitesse maximale de sprint (MSS) ; le rapport MSS/MAS distingue les profils (800 m ≈ 1,47 à 1,57, 800–1500 m ≈ 1,36 à 1,47). Utile pour choisir le dosage vitesse/endurance : à tester, pas validé pour les amateurs.\n- **Côtes** : un essai randomisé sur des demi-fondeurs montre qu'un entraînement en côte, surtout à pente forte, améliore la vitesse maximale et la performance ; pas d'essai équivalent chez les fondeurs.\n- Aucune étude retrouvée ne montre de gain d'économie de course avec des lignes droites seules ; les gains d'économie viennent de la **force** (voir [[course-force-economie]]).\n- **Détail 5000 m (élite)** : intervalles de seuil, VO2max et lactate tolérance, 10 à 20 km par semaine en zones 5–6 avant les championnats.",
    "regles": "- 5 km amateur : base → développement (VMA 6 à 8 × 400 m, 5 × 600 m) → spécifique (4 à 6 × 1000 m à l'allure 5 km, 3 × 1600 m) → affûtage.\n- Ne proposer de la production de lactate (très rapide, récupération complète) qu'à un coureur expérimenté, en piste ou sur terrain plat sûr, une fois par semaine au plus.\n- Les 800/1500 m amateurs : plus de force et de vitesse, sorties longues plus courtes que sur 10 km.",
    "pieges": "- Séances de vitesse sans échauffement suffisant.\n- Chercher la « vitesse » en négligeant la base d'endurance.\n- Prendre une revue d'élite comme un programme : ces volumes sont inatteignables et dangereux pour un amateur.",
    "sources": [
      {
        "titre": "Crossing the Golden Training Divide : Training 800- and 1500-m Runners",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8363530/"
      },
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      },
      {
        "titre": "The effects of uphill training on the maximal velocity and performance of middle-distance runners (essai randomisé)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12214983/"
      },
      {
        "titre": "Neuromuscular factors determining 5 km running performance and running economy",
        "url": "https://link.springer.com/article/10.1007/s00421-006-0147-3"
      }
    ],
    "voirAussi": [
      "course-force-economie"
    ]
  },
  {
    "id": "course-vo2max-intervalles",
    "dossier": "course",
    "theme": "intensite",
    "titre": "Course à pied : séances de VO2max (VMA) : longueur des répétitions, récupération, dosage",
    "sports": [
      "course"
    ],
    "motsCles": [
      "VO2max",
      "VMA",
      "vVO2max",
      "intervalles",
      "30-30",
      "400 m",
      "800 m",
      "1000 m",
      "3 minutes",
      "temps passé près de la VO2max",
      "récupération",
      "fractionné"
    ],
    "preuve": "probable",
    "maj": "2026-11-09",
    "essentiel": "- Une séance de VO2max vise à passer **le plus de temps possible à haute intensité aérobie** (au-dessus de 90 % de VO2max). Les répétitions de **3 minutes** font mieux que les 30 s intensifiées sur ce critère chez des coureurs de demi-fond bien entraînés.\n- Formats classiques d'élite : **2 à 4 min** à l'allure 3 à 10 km avec 2 à 3 min de récupération (4 à 7 × 800–1000 m, ou 2 × 6 × 400 m), soit environ **15 à 20 min** de travail.\n- Pour un amateur : **6 à 8 × 400 m**, **5 à 6 × 600 m**, **4 à 5 × 800 m** à l'allure de VMA, récupération trottinée proche de la durée de l'effort ou un peu plus, **une séance par semaine** au maximum.",
    "recherche": "- **12 coureurs de demi-fond très entraînés** (étude *Frontiers*, 2024) : 24 × 30 s à vVO2max s'est montré **inférieur** à 4 × 3 min à 95 % de vVO2max pour le temps passé au-dessus de 90 % de VO2max, malgré une fréquence cardiaque plus élevée avec les courtes répétitions ; courir à 105 % de vVO2max avec 30 s/30 s double presque le temps passé près du maximum par rapport à 100 %.\n- **Méta-analyse récente** : temps ≥ 90 % de VO2max d'environ 555 ± 234 s en HIIT à longues répétitions contre 336 ± 273 s en HIIT à courtes répétitions. Pour les adaptations réelles, un essai à vélo montre pourtant un gain de VO2max plus grand avec les courtes répétitions (+6,3 % contre +3,3 %) : **le temps passé près du maximum n'est pas le seul critère**.\n- **Midgley et McNaughton (2006)** : pour maximiser le temps près de VO2max, répétitions de 15 à 30 s à 90–105 % de vVO2max avec récupération de 15–30 s. Les travaux de Billat (30-30 à 100 % de vVO2max, récupération à 50 %) vont dans le même sens, mais ils n'ont pas été retrouvés dans cette recherche.\n- **Revue de l'élite** : les séances de VO2max sont **plus spécifiques aux coureurs de piste** ; les marathoniens en font moins ; les séances de « lactate tolérance » à 150–600 m (par exemple 10 × 200 m, récupération 1 min) concernent surtout les 5000 m.",
    "regles": "- Choisir la durée des répétitions selon l'objectif : **3 à 5 min** pour un 10 km ou un semi ; **400 à 800 m** pour un 5 km ; des 30-30 comme variante amusante pour un débutant (pas plus efficaces que les répétitions de 3 min d'après l'étude de 2024).\n- Une seule séance de VO2max par semaine, jamais en semaine d'affûtage final (remplacée par un rappel court), jamais la veille d'une course.\n- Allure : celle de la VMA donnée par l'application (≈ 0,935 × l'allure de course dans le moteur de Rush). Si la personne ne finit pas les répétitions, **raccourcir ou ralentir** plutôt que d'abandonner la séance.\n- Voir [[intervalles-haute-intensite]] pour les principes généraux.",
    "pieges": "- Courir les premières répétitions trop vite : l'allure doit rester la même de la première à la dernière.\n- Récupération trop courte : la qualité des dernières répétitions s'effondre.\n- Utiliser la fréquence cardiaque pour juger l'intensité sur de courtes répétitions : elle monte trop lentement.",
    "sources": [
      {
        "titre": "Faster intervals, faster recoveries : intensified short VO2max running intervals are inferior to traditional long intervals (Frontiers, 2024)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11743937/"
      },
      {
        "titre": "Time spent at or near VO2max during high-intensity interval training : systematic review and meta-analysis",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13480085/"
      },
      {
        "titre": "The Training Characteristics of World-Class Distance Runners (Haugen et al., 2022)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8975965/"
      },
      {
        "titre": "vVO2max (BrianMac, source secondaire)",
        "url": "https://brianmac.co.uk/vvo2max.htm"
      }
    ],
    "voirAussi": [
      "intervalles-haute-intensite"
    ]
  },
  {
    "id": "cycle-menstruel",
    "dossier": "commun",
    "theme": "profils",
    "titre": "Cycle menstruel et entraînement",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "cycle menstruel",
      "règles",
      "phase lutéale",
      "phase folliculaire",
      "contraception",
      "hormones",
      "syndrome prémenstruel",
      "femmes",
      "aménorrhée",
      "mes règles",
      "menstruations"
    ],
    "preuve": "debattu",
    "maj": "2026-11-07",
    "essentiel": "- Les effets de la phase du cycle sur la performance sont **petits et incohérents** d'une étude à l'autre. Il n'y a **pas de preuve** pour adapter le plan automatiquement à la phase.\n- Le plus utile est de **suivre ses propres symptômes** et d'ajuster selon le ressenti.",
    "recherche": "- Méta-analyses : possibles baisses légères de la performance en **début de phase folliculaire** (règles), preuves de **faible qualité** ; aucune différence nette de VO2max chez des athlètes d'élite entre phases.\n- Force : une revue des revues ne trouve **aucune influence** sur la force aiguë ni les adaptations à la musculation.\n- Les études sont hétérogènes (phases mal confirmées, petits échantillons). Les auteurs réclament de meilleurs protocoles avant toute prescription individualisée.\n- Contraception hormonale : je n'ai pas trouvé de synthèse fiable dans cette recherche.",
    "regles": "- Ne **pas** modifier un plan sur la seule base de la phase du cycle.\n- Si l'utilisatrice suit son cycle et a **autorisé** le partage (catégorie « cycle »), l'utiliser pour **comprendre** ses ressentis : si elle se sent plus fatiguée à certains moments, proposer d'alléger ces jours-là.\n- **Règles absentes ou irrégulières** avec un volume élevé : possible signe d'un manque d'énergie ([[energie-reds]]) : orienter vers un médecin, pas de diagnostic.\n- Douleurs intenses, saignements abondants : avis médical.",
    "pieges": "- « À la phase lutéale, évite l'intensité » : pas démontré.\n- Considérer que toutes les utilisatrices ont un cycle régulier.",
    "sources": [
      {
        "titre": "The Effects of Menstrual Cycle Phase on Elite Athlete Performance: A Critical and Systematic Review",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8170151/"
      },
      {
        "titre": "Menstrual cycle and athletic performance: a systematic review and meta-analysis (Lisbonne)",
        "url": "https://researchportal.ulisboa.pt/en/publications/menstrual-cycle-and-athletic-performance-a-systematic-review-and-/"
      },
      {
        "titre": "The Influence of Menstrual Cycle Phases on Maximal Strength Performance: Systematic Review with Meta-Analysis",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10818650/"
      },
      {
        "titre": "Menstrual Cycle Phases Influence on Cardiorespiratory Response to Exercise in Endurance-Trained Females",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7908534/"
      }
    ],
    "voirAussi": [
      "energie-reds"
    ]
  },
  {
    "id": "energie-reds",
    "dossier": "commun",
    "theme": "nutrition",
    "titre": "Manque d'énergie chronique (REDs)",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "hyrox"
    ],
    "motsCles": [
      "REDs",
      "RED-S",
      "déficit énergétique",
      "manger assez",
      "perdre du poids",
      "maigrir",
      "régime",
      "fracture de fatigue",
      "règles",
      "aménorrhée",
      "alimentation",
      "restriction"
    ],
    "preuve": "etabli",
    "maj": "2026-11-07",
    "essentiel": "- Quand le corps reçoit **moins d'énergie qu'il n'en dépense** sur la durée (volume élevé, recherche de légèreté), la santé et la performance en pâtissent. Le syndrome s'appelle REDs.\n- C'est un sujet de **sécurité** : le coach n'encourage jamais un déficit calorique pendant un entraînement chargé.",
    "recherche": "- Consensus du CIO (*BJSM*, 2023) : le REDs est un syndrome multifactoriel dû à une faible disponibilité énergétique. L'exposition se situe sur un **continuum** entre adaptable et problématique, avec des effets sur la santé (os, règles, système immunitaire, humeur…) et la performance.\n- En endurance, les causes citées : volumes extrêmes, recherche de rapport poids/puissance, désir de minceur excessive.\n- Nouveautés 2023 : un outil d'évaluation gratuit validé (IOC REDs CAT2), le rôle de la **faible disponibilité en glucides** en plus de l'énergie, le recoupement avec le surentraînement et la santé mentale.\n- Critique : la disponibilité énergétique est **impossible à mesurer précisément** hors laboratoire, donc le diagnostic repose sur les symptômes et les facteurs de risque ; la preuve empirique du modèle est limitée.\n- Je n'ai pas lu le texte complet du consensus, seulement les pages qui le résument.",
    "regles": "- Ne **jamais** donner d'objectif de poids, de calories à couper ni de régime. Pas de conseil de perte de poids rapide pendant un bloc d'entraînement.\n- Signes d'alerte à reconnaître : perte de poids non voulue avec un volume élevé, blessures osseuses répétées, règles absentes ou irrégulières (femmes), fatigue chronique, maladies fréquentes, obsession alimentaire ou culpabilité après avoir mangé.\n- Dans ce cas : **ne pas poser de diagnostic**, parler avec bienveillance, orienter vers un médecin ou un diététicien du sport, et proposer d'alléger la charge.\n- Rappeler que manger avant, pendant et après les grosses séances est normal et utile.",
    "pieges": "- Féliciter une perte de poids rapide.\n- Conseiller de s'entraîner à jeun de manière systématique.",
    "sources": [
      {
        "titre": "2023 IOC consensus statement on Relative Energy Deficiency in Sport (REDs)",
        "url": "https://www.researchgate.net/publication/374201706_2023_International_Olympic_Committee's_IOC_consensus_statement_on_Relative_Energy_Deficiency_in_Sport_REDs"
      },
      {
        "titre": "PDF du CIO",
        "url": "https://stillmed.olympics.com/media/Documents/Athletes/Medical-Scientific/Consensus-Statements/REDs/BJSM-IOC-consensus-statement-on-Relative-Energy-Deficiency-in-Sport-REDs.pdf"
      },
      {
        "titre": "2023 IOC Consensus Statement on REDs: What's new?",
        "url": "https://pinesnutrition.org/2023-ioc-consensus-statement-on-reds-whats-new/"
      },
      {
        "titre": "Does REDs Syndrome Exist? (critique)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11561064/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "entrainement-concurrent",
    "dossier": "commun",
    "theme": "force",
    "titre": "Force et endurance dans la même semaine (entraînement concurrent)",
    "sports": [
      "course",
      "velo",
      "triathlon",
      "hyrox",
      "muscu"
    ],
    "motsCles": [
      "concurrent",
      "interférence",
      "force et cardio",
      "même jour",
      "ordre des séances",
      "hybride",
      "jambes",
      "enchaîner",
      "prise de muscle",
      "cardio gâche"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Faire de l'endurance **et** de la force est tout à fait compatible. L'« effet d'interférence » existe mais il est **petit** dans les analyses récentes, et il dépend surtout de l'espacement des séances.",
    "recherche": "- Méta-analyse de Wilson et al. (2012) : enchaîner dans la même séance, surtout avec de la course, réduit un peu les gains de force et de masse par rapport à séparer les séances sur des jours différents.\n- Une méta-analyse indique que les adaptations de force et de puissance sont freinées si moins de **6 heures** séparent les deux séances (citée par une revue secondaire).\n- Ordre dans la séance : faire la **force avant l'endurance** est favorable à la force des jambes, au moins quand l'endurance est de faible intensité.\n- Méta-analyse 2023 (*Sports Medicine*) : petite interférence sur la force des jambes chez les **hommes**, pas chez les **femmes** ; sur la puissance, petite à moyenne interférence chez des sportifs d'endurance entraînés qui débutent la force.\n- D'autres chiffres vus dans des blogs (taille d'effet environ −0,35 chez les entraînés) : non vérifiés.",
    "regles": "- Idéal : séances de force et séances dures d'endurance **sur des jours différents**, ou au moins **6 heures** d'écart.\n- Même séance : **force d'abord**, endurance facile ensuite.\n- Pas de grosse séance de jambes la veille d'une séance de qualité en course ou en vélo.\n- Pour un hybride (Hyrox) : accepter qu'on ne maximise pas chaque qualité, et choisir la priorité du bloc en cours.\n- Cohérent avec [[force-pour-endurants]].",
    "pieges": "- Dire que le cardio « tue les gains » : l'effet est petit et dépend de l'organisation.\n- Placer jambes lourdes et fractionné de course le même matin sans le signaler.",
    "sources": [
      {
        "titre": "Concurrent Training: A Meta-Analysis Examining Interference of Aerobic and Resistance Exercises (Wilson 2012)",
        "url": "https://www.semanticscholar.org/paper/Concurrent-Training:-A-Meta-Analysis-Examining-of-Wilson-Mar%C3%ADn/26fb11d95a94c238a4cd70dd5df04a5bce2aa9ba"
      },
      {
        "titre": "The Role of Intra-Session Exercise Sequence in the Interference Effect (2017)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5752732/"
      },
      {
        "titre": "Concurrent Strength and Endurance Training: Impact of Sex and Training Status (Sports Medicine, 2023)",
        "url": "https://link.springer.com/article/10.1007/s40279-023-01943-9"
      },
      {
        "titre": "Concurrent training (Hughes, 2022)",
        "url": "https://eprints.glos.ac.uk/10611/9/10611-Hughes-(2022"
      }
    ],
    "voirAussi": [
      "force-pour-endurants"
    ]
  },
  {
    "id": "force-pour-endurants",
    "dossier": "commun",
    "theme": "force",
    "titre": "Musculation pour les sportifs d'endurance",
    "sports": [
      "course",
      "velo",
      "triathlon",
      "natation",
      "hyrox"
    ],
    "motsCles": [
      "musculation",
      "renforcement",
      "force",
      "charges lourdes",
      "économie de course",
      "gainage",
      "pliométrie",
      "squat",
      "deadlift",
      "pourquoi se muscler"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Une à deux séances de **force à charges lourdes** par semaine améliorent l'**économie de course** et des performances de contre-la-montre, **sans** faire grossir ni changer la VO2max.",
    "recherche": "- Coureurs : méta-analyse chez des coureurs très entraînés, effet **grand** sur l'économie de course (SMD environ −1,4). Comparaison charges lourdes contre pliométrie : charges lourdes un peu plus efficaces (g −0,32 contre −0,13). Charges proches du maximum (**90 % du 1RM ou moins de 4 répétitions maximum**) et programmes d'au moins **10 semaines** semblent les meilleurs.\n- Revue plus récente (coureurs de demi-fond et fond) : charges lourdes, pliométrie et méthodes combinées améliorent l'économie ; les charges sous-maximales et les isométriques semblent moins efficaces. Pliométrie plus adaptée aux vitesses basses, charges lourdes aux vitesses élevées.\n- Cyclistes : méta-analyse 2025 : la force lourde améliore le temps jusqu'à épuisement et le contre-la-montre ; les effets sur la physiologie sont petits.\n- Duathlètes (femmes bien entraînées) : la force lourde améliore la course et le vélo après un effort prolongé.\n- Limites : essais petits, peu d'effet démontré sur la VO2max, le lactate et la composition corporelle.",
    "regles": "- **1 à 2 séances par semaine**, exercices de base (squat, fentes, soulevé de terre, tirage/poussée), séries lourdes de **3 à 6 répétitions** pour les confirmés. Débutants : 4 à 6 semaines d'apprentissage de la technique avant les charges lourdes.\n- Placer la séance de force **à distance** des séances dures de course ou de vélo (voir [[entrainement-concurrent]]).\n- Réduire (sans arrêter) pendant l'affûtage ; garder une séance par quinzaine pour entretenir.\n- Rassurer : peu de séries lourdes ne font **pas** de masse en excès.\n- Douleur articulaire, antécédent de blessure : orienter vers un professionnel avant les charges lourdes.",
    "pieges": "- Faire des séries en fatigue extrême à la veille d'une sortie clé.\n- Remplacer la course ou le vélo par de la salle.",
    "sources": [
      {
        "titre": "Effects of Strength Training on Running Economy in Highly Trained Runners (méta-analyse)",
        "url": "https://www.academia.edu/33389784/Effects_of_Strength_Training_on_Running_Economy_in_Highly_Trained_Runners_A_Systematic_Review_With_Meta_Analysis_of_Controlled_Trials"
      },
      {
        "titre": "Heavy Resistance Training Versus Plyometric Training for Improving Running Economy… (Sports Medicine – Open, 2022)",
        "url": "https://link.springer.com/article/10.1186/s40798-022-00511-1"
      },
      {
        "titre": "The Effect of Strength Training Methods on Middle-Distance and Long-Distance Runners' Performance (2024)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11258194/"
      },
      {
        "titre": "Heavy strength training effects on physiological determinants of endurance cyclist performance (2025)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12881108/"
      },
      {
        "titre": "Heavy strength training improves running and cycling performance following prolonged submaximal work in well-trained female athletes",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5350167/"
      }
    ],
    "voirAussi": [
      "entrainement-concurrent"
    ]
  },
  {
    "id": "hrv-suivi-recuperation",
    "dossier": "commun",
    "theme": "recuperation",
    "titre": "VFC (HRV), fréquence cardiaque de repos et suivi de la récupération",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "HRV",
      "VFC",
      "variabilité cardiaque",
      "fréquence cardiaque de repos",
      "récupération",
      "readiness",
      "montre",
      "fatigue",
      "Garmin",
      "Whoop"
    ],
    "preuve": "debattu",
    "maj": "2026-11-07",
    "essentiel": "- La VFC et la FC de repos donnent des **indices** sur la fatigue, surtout en **tendance sur plusieurs jours** par rapport au niveau habituel de la personne.\n- Piloter l'entraînement avec la VFC n'est **pas clairement meilleur** qu'un plan fixe pour la performance.",
    "recherche": "- Düking et al. (*JSAMS*, 2021) : 8 études, 198 participants. L'entraînement guidé par la VFC a un effet **moyen** sur des paramètres physiologiques sous-maximaux, mais un effet **petit et non significatif** sur la performance et la VO2peak.\n- Autre méta-analyse (*IJERPH*, 2020) : effet faible sur la VO2max en faveur de la VFC (taille d'effet environ 0,19).\n- Revue méthodologique (2021) : l'entraînement guidé par la VFC peut mieux préserver la VFC vagale avec moins de réponses négatives, mais les bonnes pratiques de mesure (indice choisi, position, référence) restent à établir.\n- Une revue plus tardive conclut que l'approche n'est pas supérieure pour la VO2max.\n- Je n'ai pas cherché de revue plus récente que 2021.",
    "regles": "- La VFC des montres est **bruitée** : ne jamais conclure sur une seule nuit ni sur une seule valeur.\n- Regarder la **tendance sur 7 jours**, le sommeil et le ressenti ensemble. Une FC de repos qui monte et un sommeil qui se dégrade plaident pour du facile.\n- Le coach n'est pas médecin : pas d'interprétation médicale, pas de diagnostic. Le **garde-fou santé** de l'application a le dernier mot sur les séances proposées, et le coach respecte sa consigne sans la discuter.\n- Si l'utilisateur n'a pas autorisé le partage de la santé, ne pas insister.",
    "pieges": "- « Ta VFC est basse donc tu es en surentraînement » : non.\n- Comparer la VFC de deux personnes ou de deux appareils.",
    "sources": [
      {
        "titre": "Monitoring and adapting endurance training on the basis of HRV monitored by wearable technologies (JSAMS, 2021)",
        "url": "https://www.sciencedirect.com/science/article/pii/S1440244021001080"
      },
      {
        "titre": "HRV-Based Training for Improving VO2max in Endurance Athletes (IJERPH, 2020)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7663087/"
      },
      {
        "titre": "HRV-Guided Training for Enhancing Cardiac-Vagal Modulation… (méta-analyse méthodologique, 2021)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8507742/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "hyrox",
    "dossier": "hyrox",
    "theme": "planification",
    "titre": "Hyrox : ce qui fait la performance",
    "sports": [
      "hyrox"
    ],
    "motsCles": [
      "Hyrox",
      "traîneau",
      "sled",
      "wall balls",
      "fentes",
      "skierg",
      "rameur",
      "course entre les stations",
      "compromised running",
      "hybride"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Hyrox est surtout **une course à pied** entrecoupée de huit stations. Le moteur aérobie et le volume d'endurance pèsent plus lourd que la force maximale.\n- Les données sont **peu nombreuses** et transposées depuis le CrossFit, l'entraînement concurrent et la course.",
    "recherche": "- Étude de simulation (*Frontiers in Physiology*, 2025) : le temps de course et le traîneau expliquent **65 à 70 %** du résultat ; en ajoutant fentes et wall balls, **86 à 88 %**.\n- VO2max plus haute, plus grand volume d'endurance et moins de masse grasse vont avec de meilleurs temps. La force maximale (par exemple la poigne) est **faiblement liée** au temps final.\n- Revue de la NSCA (*Strength & Conditioning Journal*) : capacité aérobie, puissance anaérobie et endurance musculaire locale sont les déterminants clés ; la force maximale est probablement utile (économie, résistance à la fatigue) même si aucune station ne la teste directement.\n- Les auteurs mettent en garde : la mécanique des mouvements, le rapport effort/repos et les charges fixes du traîneau peuvent changer l'importance de chaque facteur.",
    "regles": "- Construire d'abord la **base aérobie** et le volume de course, puis la spécificité.\n- 1 à 2 séances par semaine travaillant les **stations** (traîneau, fentes, wall balls, rameur/skierg), et de temps en temps une séance avec **course entre les stations** (course sur jambes fatiguées).\n- Entretenir la force avec 1 à 2 séances de musculation (voir [[force-pour-endurants]] et [[entrainement-concurrent]]).\n- Mettre l'allure de course avant la vitesse de chaque station : partir trop vite sur les premières stations coûte cher plus tard.\n- Rappel : l'application ne propose pas encore de séances Hyrox générées par le coach.",
    "pieges": "- « Hyrox, c'est de la muscu » : les données disent le contraire.\n- Utiliser des chiffres de CrossFit sans les présenter comme tels.",
    "sources": [
      {
        "titre": "Acute physiological responses and performance determinants in Hyrox (Frontiers, 2025)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11994925/"
      },
      {
        "titre": "A Performance Analysis of HYROX: A Review of the Physiologic, Mechanical, and Technical Demands (NSCA)",
        "url": "https://www.ovid.com/jnls/nsca-scj/fulltext/10.1519/ssc.0000000000000913~a-performance-analysis-of-hyrox-a-review-of-the-physiologic"
      },
      {
        "titre": "Frontiers in Physiology, 2025 (article lié)",
        "url": "https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2025.1519240/full"
      }
    ],
    "voirAussi": [
      "force-pour-endurants",
      "entrainement-concurrent"
    ]
  },
  {
    "id": "intensite-distribution",
    "dossier": "commun",
    "theme": "intensite",
    "titre": "Répartition des intensités (polarisé, pyramidal, seuil)",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "polarisé",
      "pyramidal",
      "80/20",
      "seuil",
      "zone 3",
      "ventre mou",
      "répartition",
      "intensité",
      "zones",
      "séances dures"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Le gros du temps d'entraînement se fait en facile (sous le premier seuil, zones 1-2), un peu de dur, et peu de temps « moyen » (zone 3) sauf entraînement spécifique.\n- Entre « polarisé » (facile + très dur, presque rien au milieu) et « pyramidal » (beaucoup de facile, un peu de moyen, un peu de dur), **la recherche ne désigne pas de gagnant net**.\n- Ce qui est fiable : la régularité, un volume facile solide, et une ou deux séances dures bien placées.",
    "recherche": "- Méta-analyse 2024 (*Sports Medicine*, Oliveira et al.) : le polarisé améliore un peu plus la VO2peak que les autres répartitions (effet petit), surtout sur des périodes de **moins de 12 semaines** et chez les sportifs très entraînés. Au-delà de 12 semaines, la VO2peak progresse de façon similaire. **Aucune supériorité démontrée sur les autres mesures de performance.**\n- Une méta-analyse 2025 sur données individuelles, citée par un site secondaire (non vérifiée à la source), ne trouve **pas de différence significative** entre polarisé et pyramidal.\n- La méta-analyse polarisé contre seuil (Rosenblat et al., 2018) existe, mais je n'en ai vu que le titre : ses chiffres ne sont pas repris ici.\n- Connaissance générale (non rechargée dans cette recherche) : l'idée « environ 80 % du temps en facile, 20 % en dur » vient des observations de Stephen Seiler sur des athlètes d'élite.",
    "regles": "- Par défaut, viser **environ trois quarts à quatre cinquièmes du temps en zones 1-2**. Mesurer en **temps**, pas en nombre de séances.\n- Séances dures par semaine : **1** pour un débutant, **1 à 2** pour un confirmé, **2 à 3 au plus** pour un avancé, jamais deux jours de suite.\n- Si la forme est basse ou la fatigue haute, **remplacer une séance dure par du facile** plutôt que de tout décaler.\n- Si l'utilisateur fait tout « à moitié dur », lui expliquer sans moraliser : trop de zone 3 fatigue sans donner le meilleur de chaque côté.\n- Présenter le polarisé et le pyramidal comme **deux bons choix**, pas comme un dogme.",
    "pieges": "- « Le polarisé est prouvé supérieur » : faux, l'effet est petit et limité.\n- Les zones n'ont pas la même définition partout (3 zones, 5 zones, 7 zones) : toujours préciser de quelle échelle on parle, ou utiliser les zones de l'application.",
    "sources": [
      {
        "titre": "Comparison of Polarized Versus Other Types of Endurance Training Intensity Distribution… (Sports Medicine, 2024)",
        "url": "https://link.springer.com/article/10.1007/s40279-024-02034-z"
      },
      {
        "titre": "Même article, texte intégral (PMC)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11329428/"
      },
      {
        "titre": "Polarized vs. Threshold Training Intensity Distribution… (Rosenblat et al., titre seulement)",
        "url": "https://www.researchgate.net/publication/325492365_Polarized_vs_Threshold_Training_Intensity_Distribution_on_Endurance_Sport_Performance_A_Systematic_Review_and_Meta-Analysis_of_Randomized_Controlled_Trials"
      },
      {
        "titre": "fitnessgrid",
        "url": "https://fitnessgrid.app/research/polarized-vs-pyramidal-training-distribution-cycling"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "intervalles-haute-intensite",
    "dossier": "commun",
    "theme": "intensite",
    "titre": "Intervalles de haute intensité (VO2max)",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "HIIT",
      "intervalles",
      "4x4",
      "VO2max",
      "fractionné",
      "15/15",
      "sprint",
      "séance dure",
      "VMA"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Les intervalles **longs (3 à 5 minutes) à intensité dure mais tenable** sont l'outil le plus étudié pour faire monter la VO2max.\n- Les sprints très courts et très intenses sont plus risqués et pas meilleurs pour la VO2max.",
    "recherche": "- Helgerud et al. (2007) : 4 × 4 minutes à 90-95 % de la FC max, récupération 3 minutes active, a augmenté la VO2max de **7,2 %**, contre 5,5 % pour des 15 s/15 s, et moins pour les groupes modérés. Petite étude, menée par les concepteurs du protocole.\n- Essai 2023 sur **81 femmes bien entraînées** (8 semaines) : seuls les 4 × 4 minutes ont fait monter la VO2max (+7,3 %). Les protocoles de sprint (8 × 20 s, 10 × 30 s) ont moins marché, et les 10 × 30 s ont causé **plus de blessures**.\n- Méta-analyse de Milanović (2013, 37 études) : l'entraînement par intervalles améliore la VO2max ; ma recherche n'a pas confirmé sa conclusion sur la durée idéale des intervalles.\n- Aucune méta-analyse trouvée ne compare directement le 4 × 4 aux autres durées d'intervalles.",
    "regles": "- Séance type : échauffement 10 à 15 minutes, **3 à 5 intervalles de 3 à 5 minutes** à intensité « dure, mais je pourrais encore dire quelques mots », récupération facile de 2 à 3 minutes.\n- **1 à 2 séances dures par semaine au maximum**, jamais deux jours de suite.\n- Ne pas proposer de séance dure pendant une maladie, avec une fatigue très haute ou si le garde-fou a limité la journée.\n- Réserver les sprints courts aux avancés en bonne santé, et en prévenir.\n- Le volume facile reste la base : les intervalles s'ajoutent, ils ne le remplacent pas.",
    "pieges": "- Dire que 4 × 4 minutes est « le meilleur protocole » : les preuves viennent surtout d'un groupe de recherche.\n- Chiffrer l'intensité en % de FC max sans prévenir que la FC max varie d'une personne à l'autre.",
    "sources": [
      {
        "titre": "Aerobic High-Intensity Intervals Improve VO2max More Than Moderate Training (Helgerud 2007)",
        "url": "https://www.researchgate.net/publication/6407035_Aerobic_High-Intensity_Intervals_Improve_VO2max_More_Than_Moderate_Training"
      },
      {
        "titre": "Aerobic high-intensity intervals improve VO2max more than supramaximal sprint intervals in females (2023)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37608507/"
      },
      {
        "titre": "VO2max Trainability and High Intensity Interval Training in Humans: A Meta-Analysis (2013)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3774727/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "methode-norvegienne",
    "dossier": "commun",
    "theme": "intensite",
    "titre": "Méthode norvégienne (double seuil)",
    "sports": [
      "course",
      "velo"
    ],
    "motsCles": [
      "norvégienne",
      "double seuil",
      "Ingebrigtsen",
      "lactate",
      "seuil",
      "deux séances par jour",
      "Bakken",
      "LT2"
    ],
    "preuve": "debattu",
    "maj": "2026-11-07",
    "essentiel": "- Beaucoup de volume facile, plus des séances au **seuil, découpées en intervalles** (souvent deux séances le même jour), pilotées par la mesure du lactate.\n- Populaire grâce aux athlètes norvégiens. La preuve scientifique directe reste **mince**.",
    "recherche": "- Il existe une revue systématique de la littérature sur la méthode (2023). Un site de coaching la résume comme « physiologiquement cohérente », je n'ai pas pu vérifier cette formule dans la revue elle-même.\n- Une étude de l'université norvégienne NTNU (petite) : 6 × 10 minutes en une fois contre 2 × 3 × 10 minutes séparées de 6,5 heures. La version séparée donne une FC et un lactate plus bas à la seconde séance, et moins de fatigue le lendemain.\n- La cible lactate rapportée est d'environ **2 à 4 mmol/L** selon les sources.\n- **Aucun grand essai contrôlé** ne compare la méthode au polarisé ou au pyramidal. Les résultats des frères Ingebrigtsen ne prouvent pas la méthode (déductions à partir de l'élite, pas de preuve causale).",
    "regles": "- Ne **jamais** proposer la double journée à un utilisateur loisir sans mesure de lactate : le risque de surcharge est réel.\n- Version accessible : remplacer une séance dure classique par une séance de **seuil en intervalles** (par exemple 4 à 6 × 6 à 10 minutes à intensité « confortablement dure ») une à deux fois par semaine, avec beaucoup de facile autour.\n- Sans lactate, piloter à la sensation et à la fréquence cardiaque, avec marge de prudence.\n- La présenter comme **une méthode de terrain populaire**, pas comme prouvée supérieure.",
    "pieges": "- « La méthode norvégienne a fait les records de Jakob Ingebrigtsen » : c'est une explication parmi d'autres.\n- Les blogs de coaching se contredisent sur qui a conçu quoi.",
    "sources": [
      {
        "titre": "Norwegian double-threshold method in distance running: Systematic literature review (2023)",
        "url": "https://www.researchgate.net/publication/376465773_Norwegian_double-threshold_method_in_distance_running_Systematic_literature_review"
      },
      {
        "titre": "How the \"Norwegian Method\" Is Changing Endurance Training (Outside)",
        "url": "https://www.outsideonline.com/health/training-performance/norwegian-method-jakob-ingebrigtsen/"
      },
      {
        "titre": "From Incremental Test to Continuous Running at Fixed Lactate Thresholds (2023)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10611166/"
      },
      {
        "titre": "The Science of Double Threshold Workouts (résumé secondaire)",
        "url": "https://runnersconnect.net/the-science-of-double-threshold-workouts/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "muscu-alcool",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Alcool et muscle : récupération, synthèse des protéines, force",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "alcool",
      "bière",
      "vin",
      "soirée",
      "boire de l'alcool",
      "éthanol",
      "gueule de bois",
      "verre",
      "apéro",
      "alcoolisme",
      "myopathie alcoolique"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- **Après une séance**, de l'alcool **freine la réponse du muscle** (synthèse de protéines plus basse) dans les petits essais disponibles, même avec des protéines en même temps. L'effet sur la **force à long terme** n'est **pas mesuré**.\n- Un verre occasionnel a probablement **peu d'effet**. La consommation **forte et répétée** abîme le muscle : c'est bien établi.\n- Pour progresser, mieux vaut **espacer et limiter**, surtout **juste après une séance dure** et les soirs avant une séance importante.",
    "recherche": "*(Résumés lus ; essais petits, courts, surtout chez des hommes actifs ; une partie du mécanisme vient du rongeur. Aucun texte intégral lu.)*\n- Revue systématique (2019) sur l'alcool après musculation : pas d'effet sur la créatine kinase, la fréquence cardiaque, le lactate ou la glycémie, mais **synthèse des protéines musculaires plus basse** et **cortisol plus haut**. Les auteurs demandent plus de recherche sur les mécanismes.\n- Essai croisé de 8 hommes actifs : l'alcool **supprime la réponse anabolique** du muscle, même pris avec des protéines.\n- Essai sur l'exercice excentrique : une dose modérée **aggrave la perte de force** (pic à 36 h : 34 à 40 % de perte avec alcool contre 12 à 28 % sans). Un autre essai chez des pratiquants de musculation ne voit **aucun effet** d'une dose faible ou forte sur la récupération de la fonction musculaire ; un troisième note que l'éthanol ne retarde pas la récupération mais **baisse le rapport testostérone/cortisol**. Les résultats sont donc **mitigés**.\n- Revue sur l'alcool et la performance : environ **0,5 g d'alcool par kg** (quelques verres pour une personne de 70 kg ≈ 35 g) est **peu susceptible** de gêner la plupart des aspects de la récupération ; l'effet dépend du moment et d'autres facteurs.\n- Alcool **chronique** : l'alcool aigu et chronique diminue la synthèse des protéines et augmente leur dégradation ; la myopathie alcoolique concernerait 40 à 60 % des gros consommateurs (chapitre de manuel).\n- **Aucune étude longue** ne mesure l'effet de l'alcool sur le gain de muscle : cette partie est **non démontrée**.",
    "regles": "- Ne pas faire la morale : dire que **l'alcool n'aide pas** la récupération, qu'**occasionnel et modéré** a probablement peu d'impact, et que le plus gênant est **souvent le sommeil abîmé** et les repas sautés ([[sommeil]]).\n- Après une séance dure : **manger et boire de l'eau d'abord** ; garder l'alcool pour plus tard.\n- La veille d'une séance lourde ou d'une compétition : **éviter**.\n- Consommation importante ou difficulté à s'arrêter : **orienter vers un médecin** ; le coach n'est pas un soutien médical.\n- Ne pas donner de « quantité sans risque » : les repères officiels de santé s'appliquent.",
    "pieges": "- Dire « un verre ruine tes gains » ou, à l'inverse, « ça ne change rien ».\n- Compter sur l'alcool pour « relâcher » après une séance de force.",
    "sources": [
      {
        "titre": "The Effects of Alcohol Consumption on Recovery Following Resistance Exercise: A Systematic Review",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7739274/"
      },
      {
        "titre": "Alcohol, Athletic Performance and Recovery",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3257708/"
      },
      {
        "titre": "Alcohol: impact on sports performance and recovery in male athletes",
        "url": "https://pubmed.ncbi.nlm.nih.gov/24748461/"
      },
      {
        "titre": "Étude croisée sur l'alcool et la réponse anabolique du muscle (PubMed 24533082)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/24533082/"
      },
      {
        "titre": "Acute alcohol consumption aggravates the decline in muscle performance following strenuous eccentric exercise",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19230764/"
      },
      {
        "titre": "Ethanol does not delay muscle recovery but decreases testosterone/cortisol ratio",
        "url": "https://pubmed.ncbi.nlm.nih.gov/24658221/"
      }
    ],
    "voirAussi": [
      "sommeil"
    ]
  },
  {
    "id": "muscu-amplitude-longueur-muscle",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : amplitude complète, répétitions partielles et muscle étiré",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "amplitude",
      "range of motion",
      "répétitions partielles",
      "muscle étiré",
      "longueur musculaire",
      "leg curl assis",
      "triceps overhead",
      "extension au-dessus de la tête",
      "demi-répétitions",
      "partiels"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- **Amplitude complète** et **partiels en position étirée** (le bas du mouvement, quand le muscle est allongé) marchent tous deux. Les sources **se contredisent** sur lequel est meilleur.\n- Plusieurs essais suggèrent que **travailler le muscle bien étiré** (leg curl assis, extension de triceps bras au-dessus de la tête) fait plus grossir ce muscle. Une méta-analyse récente n'a pas confirmé un avantage général.\n- La combinaison la plus souvent conseillée : **amplitude complète**, en insistant sur le **bas du mouvement** sans le raccourcir par flemme.",
    "recherche": "*(Résumés lus ; un préprint non relu et des essais de petite taille sont signalés.)*\n- Une méta-analyse comparant l'entraînement à **longueur musculaire plus grande** à celui à longueur plus courte trouve **plus d'hypertrophie** avec les longues longueurs (effet de taille 0,283).\n- Une méta-analyse de 2021 de 16 études trouve que l'amplitude **complète** donne de meilleurs résultats que les amplitudes partielles pour la force et l'hypertrophie des **jambes**. Une analyse bayésienne plus prudente juge les partiels efficaces comme variante ou en cas de blessure.\n- Kassiano et coll. (2023) : combiner des partiels sur la première partie du mouvement avec de l'amplitude complète est à envisager.\n- Essais isolés (petits échantillons) : triceps plus gros après l'extension **bras au-dessus de la tête** qu'en position neutre malgré des charges plus légères ; ischio-jambiers plus gros après le **leg curl assis** que couché (environ +14 % contre +9 %). Un autre essai ne voit **pas de différence** entre extension au-dessus de la tête et poulie haute pour la longue portion du triceps.\n- Une méta-analyse de 2024 (préprint, **pas encore relue par des pairs**) conclut qu'une plus grande longueur moyenne du muscle ne produit **pas** plus d'hypertrophie régionale.",
    "regles": "- Par défaut : **amplitude complète et contrôlée**, sans rebond.\n- Proposer le **bas du mouvement étiré** (descendre bas au squat si l'articulation le permet, leg curl assis, extension de triceps overhead) comme **option raisonnable**, pas comme obligation.\n- Les **partiels** conviennent pour varier ou quand une douleur empêche l'amplitude complète.\n- Si une position étirée est douloureuse (épaule, genou), ne pas insister : voir [[muscu-blessures-epaule]].",
    "pieges": "- Dire que les partiels « ne servent à rien » ou qu'ils sont « supérieurs » : ni l'un ni l'autre n'est établi.\n- Tirer des règles universelles d'un petit essai sur un seul muscle.",
    "sources": [
      {
        "titre": "Effects of range of motion on resistance training adaptations: A systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/34170576/"
      },
      {
        "titre": "Which ROMs Lead to Rome? A Systematic Review of the Effects of Range of Motion on Muscle Hypertrophy",
        "url": "https://pubmed.ncbi.nlm.nih.gov/36662126/"
      },
      {
        "titre": "Muscle hypertrophy from partial repetitions at long vs short muscle lengths (Université d'Ulster)",
        "url": "https://pure.ulster.ac.uk/en/publications/muscle-hypertrophy-from-partial-repetition-at-long-vs-short-muscl/"
      },
      {
        "titre": "Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33009197/"
      },
      {
        "titre": "Revue 2026 sur les partiels en position étirée (Sports Medicine and Health Science)",
        "url": "https://www.sciopen.com/local/article_pdf/10.1016/j.smhs.2025.03.001.pdf"
      },
      {
        "titre": "Étude de la longueur musculaire et de l'hypertrophie régionale (PMC7969179)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179"
      }
    ],
    "voirAussi": [
      "muscu-blessures-epaule"
    ]
  },
  {
    "id": "muscu-autoregulation-rpe-vitesse",
    "dossier": "muscu",
    "theme": "charge-suivi",
    "titre": "Régler la charge au ressenti (RPE, RIR) ou à la vitesse de barre plutôt qu'au pourcentage du 1RM",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "autorégulation",
      "RPE",
      "RIR",
      "répétitions en réserve",
      "vitesse de barre",
      "VBT",
      "perte de vitesse",
      "pourcentage du 1RM",
      "charge du jour",
      "fatigue",
      "fixe"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Régler la charge **au ressenti** (RPE/RIR) ou à la **vitesse de la barre** donne en moyenne des **gains de force semblables** à un plan fixe en pourcentage du 1RM.\n- L'intérêt est **pratique** : s'adapter à la forme du jour (sommeil, stress) plutôt que de suivre un chiffre qui ne correspond plus.\n- Une perte de vitesse d'environ **25 % ou moins** dans une série donne de légèrement meilleurs gains de force que de plus grosses pertes, avec un petit effet.",
    "recherche": "*(Résumés lus ; peu d'études, surtout courtes.)*\n- Hickmott et coll. (2022, 15 études, sujets entraînés) : **aucune différence significative** de force entre prescription autorégulée et standard ; seuil de perte de vitesse ≤ 25 % légèrement meilleur (effet de 0,23).\n- Zhang et coll. (2021, athlètes, 166 sujets, 5 à 10 semaines) : l'autorégulation est **plus efficace** que la charge fixe (effet de 0,64), surtout sur des programmes courts ; c'est l'**exception** parmi les revues.\n- Méta-analyse de 2021 (PLoS ONE) sur le **VBT** contre le pourcentage : pas de différence au 1RM du squat (3 kg, intervalle de confiance qui couvre zéro) ; un sous-groupe d'athlètes montre un petit avantage du VBT (0,35), sur environ 139 sujets.\n- Une méta-analyse en réseau montre que la prescription par vitesse n'est pas meilleure que celle par RPE.",
    "regles": "- Utiliser **RIR/RPE** : « il te reste environ 2 répétitions ». Les débutants **sous-estiment** leur marge ; les expérimentés sont plus justes quand la série est proche de l'échec.\n- Si l'utilisateur est fatigué ou a mal dormi, **baisser la charge** plutôt que viser le chiffre du plan.\n- Les capteurs de vitesse sont un **plus** pour les sportifs avancés, pas une nécessité.\n- Voir [[muscu-estimer-1rm-rir]] pour l'estimation du maximum.",
    "pieges": "- Se mentir au RIR (« 2 en réserve » alors qu'on pouvait en faire 6).\n- Utiliser un capteur peu fiable comme vérité absolue.",
    "sources": [
      {
        "titre": "The Effect of Load and Volume Autoregulation on Muscular Strength and Hypertrophy: A Systematic Review and Meta-Analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/35038063/"
      },
      {
        "titre": "Auto-Regulation Method vs. Fixed-Loading Method in Maximum Strength Training for Athletes: A Systematic Review and Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7994759/"
      },
      {
        "titre": "Effects of velocity based training vs. traditional 1RM percentage-based training on improving strength, jump, linear sprint and change of direction speed performance: A Systematic review with meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8601436/"
      },
      {
        "titre": "Méta-analyse de l'entraînement basé sur la vitesse (Sports Medicine – Open, 2021)",
        "url": "https://link.springer.com/doi/10.1186/s40798-021-00404-9"
      },
      {
        "titre": "Méta-analyse de la force maximale par vitesse (Thieme)",
        "url": "https://www.thieme-connect.de/products/ejournals/abstract/10.1055/a-1790-8546?lang=en"
      }
    ],
    "voirAussi": [
      "muscu-estimer-1rm-rir"
    ]
  },
  {
    "id": "muscu-bfr",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation avec restriction du flux sanguin (BFR, bandes occlusives) : à quoi ça sert, quelles limites",
    "sports": [
      "muscu",
      "course",
      "velo"
    ],
    "motsCles": [
      "BFR",
      "restriction du flux sanguin",
      "bandes occlusives",
      "KAATSU",
      "charges légères",
      "blessure",
      "réhabilitation",
      "occlusion",
      "brassard",
      "charge faible"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Le **BFR** consiste à serrer un brassard ou une bande à la racine d'un membre pour limiter le retour sanguin, puis à s'entraîner **avec des charges très légères** (environ 20 à 30 % du 1RM).\n- Il **fait gagner du muscle et de la force** par rapport à la même charge légère **sans** bande. Contre un entraînement lourd classique, la **masse est souvent comparable**, la **force un peu moins bonne**.\n- Utile surtout quand on **ne peut pas lever lourd** (blessure, rééducation, articulation douloureuse). Ce n'est **pas une technique à utiliser seul** et sans explication.",
    "recherche": "*(Résumés lus ; la sécurité à long terme est peu étudiée.)*\n- Une méta-analyse de 2022 : le BFR améliore force, hypertrophie et endurance ; l'entraînement lourd est supérieur au BFR à faible charge pour l'hypertrophie et la force ; les auteurs appellent à mieux connaître le rapport bénéfice-risque.\n- Méta-analyse de 2024 BFR contre charge lourde : les sujets entraînés pourraient gagner autant ou plus avec le BFR ; le statut d'entraînement et la mesure choisie modifient le résultat. Une autre méta-analyse (Lixandrão et coll.) trouvait un gain de masse équivalent et une force meilleure avec la charge lourde.\n- Hommes non entraînés (2024) : la charge lourde fait mieux pour la force, pas de différence significative de masse.\n- Sujets âgés : le BFR basse charge et la marche avec BFR stimulent masse et force.\n- Revues sur athlètes et haut du corps existent ; leurs conclusions n'ont pas pu être lues dans les extraits.",
    "regles": "- Ne pas en proposer à un débutant en bonne santé : **les charges classiques suffisent**.\n- Le BFR peut être cité comme **option pour reprendre après blessure** avec un **kinésithérapeute**, pas à faire seul avec une bande serrée.\n- **Contre-indications à signaler** : antécédent de thrombose, maladie vasculaire, hypertension non contrôlée, grossesse : orienter vers un médecin.\n- Douleur, engourdissement, peau qui bleuit : arrêter immédiatement.",
    "pieges": "- Serrer trop fort avec une bande élastique de fortune.\n- Présenter le BFR comme « aussi bien que lourd » pour la force maximale.",
    "sources": [
      {
        "titre": "Méta-analyse 2022 sur le BFR (force, hypertrophie, endurance), PubMed 36083329",
        "url": "https://pubmed.ncbi.nlm.nih.gov/36083329/"
      },
      {
        "titre": "Potential Moderators of the Effects of Blood Flow Restriction Training on Muscle Strength and Hypertrophy: A Meta-analysis Based on a Comparison with High-Load Resistance Training",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11109065/"
      },
      {
        "titre": "Effects of Blood Flow Restriction Training on Muscle Strength and Hypertrophy in Untrained Males: A Systematic Review and Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11595635/"
      },
      {
        "titre": "Effects of Blood Flow Restriction Training on Muscular Strength and Hypertrophy in Older Individuals",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6349784/"
      },
      {
        "titre": "Effects of upper extremity blood flow restriction training on muscle strength and hypertrophy: a systematic review and meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11743574/"
      },
      {
        "titre": "BFR chez les athlètes : force des jambes, sauts et vitesse (revue systématique)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12339475/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "muscu-blessures-epaule",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Blessures en musculation : fréquence, épaule et développé couché (orientation)",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "blessures",
      "épaule",
      "développé couché",
      "pectoral",
      "rupture",
      "tendinopathie de l'épaule",
      "powerlifting",
      "haltérophilie",
      "prévention",
      "douleur",
      "coiffe des rotateurs",
      "taux de blessure"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- La musculation est **relativement sûre** : les taux de blessure sont **plus bas que dans beaucoup de sports collectifs**. La **musculation classique** est la plus sûre, le **strongman** la plus risquée.\n- Les zones les plus touchées : **épaule, bas du dos, genou, coude**. Les blessures d'épaule représentent environ **un tiers** des blessures chez les haltérophiles.\n- La **prévention** repose sur des avis d'experts et des études d'observation, pas sur des essais solides.",
    "recherche": "*(Résumés lus ; définitions de « blessure » très variables d'une étude à l'autre.)*\n- Keogh et Winwood (revue) : bodybuilding le plus faible (0,24 à 1 blessure par 1 000 heures), strongman 4,5 à 6,1, Highland Games 7,5.\n- Serafim et coll. (2023, 28 études) : la musculation traditionnelle est la plus sûre, le strongman la moins sûre ; la majorité des études portent sur CrossFit.\n- Revue de 2024 : haltérophilie 2,4 à 3,3 blessures par 1 000 heures ; powerlifting 1,0 à 4,4 ; sites : genou, bas du dos, épaule (haltérophilie) ; bas du dos, épaule, coude (powerlifting) ; les troubles du **plancher pelvien** y sont très fréquents.\n- Épaule : une revue indique **36 %** des blessures au niveau de l'épaule chez les haltérophiles ; la rupture du **grand pectoral** est la blessure spécifique du développé couché la plus rapportée ; une étude de modélisation de 2024 dit qu'aucune preuve biomécanique ne permet de réduire le risque ; la largeur de prise et la position des omoplates changent les charges sur l'épaule.",
    "regles": "- Douleur **aiguë**, craquement, perte soudaine de force : **arrêter l'exercice** et orienter vers un médecin ou un kinésithérapeute ([[muscu-tendons]]).\n- Épaule douloureuse au développé couché : **réduire l'amplitude ou la charge**, changer de prise ou de variante (haltères, machine, inclinaison), pas forcer.\n- Charges lourdes : **échauffement, technique, partenaire** ; ne pas augmenter la charge de plus de 5 à 10 % d'une séance à l'autre.\n- Le coach **ne pose pas de diagnostic**.",
    "pieges": "- Continuer « à travers la douleur ».\n- Penser qu'une seule prise ou un seul réglage est « sûr » pour tout le monde.",
    "sources": [
      {
        "titre": "Which resistance training is safest to practice? A systematic review",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37046275/"
      },
      {
        "titre": "Injuries in weightlifting and powerlifting: an updated systematic review",
        "url": "https://pubmed.ncbi.nlm.nih.gov/39650568/"
      },
      {
        "titre": "Revue de Keogh sur les blessures dans les sports de force (BJSM)",
        "url": "https://bjsm.bmj.com/content/51/4/211.full"
      },
      {
        "titre": "Revue d'étendue 2025 sur l'épidémiologie des blessures d'épaule en haltérophilie (PubMed 39552690)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/39552690/"
      },
      {
        "titre": "Bengtsson et coll. : revue narrative des blessures en powerlifting (PMC6059276)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6059276"
      },
      {
        "titre": "Effects of bench press technique variations on musculoskeletal shoulder loads and potential injury risk",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38974522/"
      }
    ],
    "voirAussi": [
      "muscu-tendons"
    ]
  },
  {
    "id": "muscu-cafeine-force",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Caféine avant une séance de musculation : force, endurance musculaire, puissance",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "caféine",
      "pré-workout",
      "avant la séance de musculation",
      "force",
      "répétitions",
      "endurance musculaire",
      "3 à 6 mg par kilo",
      "sommeil"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- La caféine donne un **petit gain** en musculation : un peu plus de **répétitions** (endurance musculaire), de **puissance** et de **vitesse** de barre, et un effet **plus faible sur la force maximale**.\n- L'effet est **plus net pour le haut du corps** que pour les jambes dans une méta-analyse.\n- Elle agit pareil chez les **femmes** ; une partie du bénéfice est liée à l'attente (placebo).",
    "recherche": "*(Résumés lus ; la plupart des études portent sur de jeunes hommes.)*\n- Méta-analyse de 2018 (force et puissance) : bénéfice sur la force du **haut du corps** (SMD 0,21) mais pas du bas du corps (0,15, non significatif).\n- Revue 2025 : améliorations **petites** de la force maximale (effets de 0,17 à 0,20) ; méta-analyse 2025 : la caféine **augmente vitesse et puissance** pendant les exercices, quelle que soit la charge.\n- Méta-analyse chez les **femmes** : effet significatif sur l'endurance musculaire (0,25) et la force (0,18) ; revue de 2021 : effets similaires à ceux des hommes.\n- Revue de revues : les bénéfices de la caféine sur l'endurance musculaire, la force, la puissance anaérobie et l'endurance aérobie sont jugés étayés par des preuves de **qualité modérée**.\n- Un ancien travail ne trouvait pas d'effet sur le 1RM, mais avec seulement 3 études.",
    "regles": "- Repère : **environ 3 à 6 mg de caféine par kg**, **30 à 60 minutes avant** la séance, **à tester à l'entraînement** (jamais pour la première fois un jour important).\n- **Pas de caféine après le début d'après-midi** pour ne pas casser le sommeil ([[sommeil]]).\n- Orienter vers un médecin en cas de problème cardiaque, d'anxiété, de grossesse ou de mineur ; ne pas dépasser les limites usuelles.\n- Voir aussi [[proteines-cafeine]].",
    "pieges": "- Cumuler café, boissons énergisantes et pré-workout fortement dosés.\n- Y voir un substitut au sommeil.",
    "sources": [
      {
        "titre": "Effects of caffeine intake on muscle strength and power: a systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29527137/"
      },
      {
        "titre": "Revue sur la caféine et l'exercice (PMC5839013)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5839013"
      },
      {
        "titre": "Position de l'ISSN sur la caféine (J Int Soc Sports Nutr)",
        "url": "https://link.springer.com/article/10.1186/s12970-018-0216-0"
      },
      {
        "titre": "Effects of Caffeine on Resistance Exercise: A Review of Recent Research",
        "url": "https://pubmed.ncbi.nlm.nih.gov/34291426/"
      },
      {
        "titre": "Revue de revues sur la caféine et la performance (Sports Medicine, 2018)",
        "url": "https://link.springer.com/doi/10.1007/s40279-018-0997-y"
      },
      {
        "titre": "Méta-analyse 2025 sur caféine, vitesse et puissance (Frontiers in Nutrition)",
        "url": "https://www.frontiersin.org/articles/10.3389/fnut.2025.1686283"
      }
    ],
    "voirAussi": [
      "sommeil",
      "proteines-cafeine"
    ]
  },
  {
    "id": "muscu-charge-repetitions",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : charge lourde ou légère, combien de répétitions par série",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "charge",
      "répétitions",
      "pourcentage du 1RM",
      "charges légères",
      "charges lourdes",
      "hypertrophie",
      "force maximale",
      "zone de répétitions",
      "intensité",
      "proche de l'échec"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Pour **gagner du muscle**, une **large plage de charges** marche à peu près pareil, **à condition de s'approcher de l'échec** (séries proches de la limite). Des séries de 5 comme de 20 répétitions peuvent faire grossir.\n- Pour **gagner de la force maximale** (le poids que tu soulèves sur 1 répétition), les **charges lourdes** ont l'avantage.\n- Les charges très légères demandent des séries beaucoup plus longues et plus pénibles pour rester efficaces : c'est le prix à payer.",
    "recherche": "*(Résumés lus via les pages PubMed et PMC ; aucun texte intégral lu. Les données viennent surtout d'hommes jeunes.)*\n- Une méta-analyse de 2017 (charge faible contre charge élevée) conclut que l'hypertrophie peut s'obtenir sur toute une plage de charges, mais que la **force au 1RM** progresse significativement plus avec des charges élevées.\n- Une méta-analyse en réseau de 2021, limitée aux séries menées **jusqu'à l'échec**, ne trouve **aucune différence d'hypertrophie** entre charges faibles, modérées et élevées. Pour la force, les charges **élevées et modérées** font mieux que les faibles. Les effets étaient plus grands chez les non-entraînés.\n- Une méta-analyse sur les **fibres musculaires** (2020) ne trouve pas de différence entre charge faible et élevée sur l'agrandissement des fibres de type I ou II.\n- Une analyse plus ancienne (2016) voyait seulement une tendance non significative en faveur des charges élevées pour la masse.\n- Une revue de 2026 (résumé seulement) soutient qu'opposer « faible » et « élevée » perd de l'information, car la charge est une variable continue.\n- Une méta-analyse classique de la relation dose-réponse (Rhea et coll., 2003) place les gains de force maximaux autour de 60 % du 1RM chez les débutants et 80 % chez les entraînés.",
    "regles": "- Objectif **masse** : proposer de **5 à 30 répétitions** selon l'exercice et les préférences, en précisant que **ce qui compte est de finir chaque série proche de l'échec** (voir [[musculation-bases]]).\n- Objectif **force** : garder une part des séries **lourdes** (environ 1 à 6 répétitions) pour les mouvements de base.\n- Mouvements techniques ou fatigants (squat, soulevé de terre) : charges plus lourdes mais **répétitions plus basses** ; mouvements d'isolation ou articulations sensibles : plutôt **plus de répétitions**.\n- Ne jamais présenter une zone de répétitions comme magique : les chiffres sont des repères, la progression sur la durée compte plus.",
    "pieges": "- « Il faut 8 à 12 répétitions, sinon rien ne pousse » : faux, la zone est large.\n- « Soulever léger ne sert à rien » : faux si les séries sont proches de l'échec.\n- Oublier que charges légères = séries longues et inconfortables, donc moins faciles à tenir.",
    "sources": [
      {
        "titre": "Revue et méta-analyse charge faible contre charge élevée, hypertrophie et force (PubMed 28834797)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28834797/"
      },
      {
        "titre": "Resistance Training Load Effects on Muscle Hypertrophy and Strength Gain: Systematic Review and Network Meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33433148/"
      },
      {
        "titre": "The Effects of Low-Load Vs. High-Load Resistance Training on Muscle Fiber Hypertrophy: A Meta-Analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33312275/"
      },
      {
        "titre": "A Systematic Review of The Effects of Different Resistance Training Volumes on Muscle Hypertrophy",
        "url": "https://pubmed.ncbi.nlm.nih.gov/35291645/"
      },
      {
        "titre": "A meta-analysis to determine the dose response for strength development",
        "url": "https://pubmed.ncbi.nlm.nih.gov/12618576/"
      }
    ],
    "voirAussi": [
      "musculation-bases"
    ]
  },
  {
    "id": "muscu-complements-secondaires",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Autres compléments (citrulline, bêta-alanine, bicarbonate, HMB) : petits effets, peu de certitudes",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "citrulline",
      "bêta-alanine",
      "bicarbonate de sodium",
      "HMB",
      "compléments alimentaires",
      "pré-workout",
      "ergogénique",
      "supplément",
      "BCAA",
      "booster"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- Au-delà de la créatine ([[muscu-creatine]]) et de la caféine ([[muscu-cafeine-force]]), les autres compléments ont des **effets petits, variables ou non prouvés** en musculation.\n- **Citrulline malate** et **bêta-alanine** : petits effets possibles sur les répétitions ou l'effort intense. **Bicarbonate** : effet non confirmé seul. **HMB** : peu utile chez les sportifs entraînés.\n- Aucune méta-analyse n'a été trouvée pour **collagène, vitamine D ou oméga-3** comme compléments de la musculation : **ne pas les promettre**.",
    "recherche": "*(Résumés lus ; plusieurs études viennent du même groupe de recherche, qualité non vérifiée.)*\n- **Citrulline** : méta-analyse de 2019 sur l'effet aigu : petit bénéfice sur force et puissance (effet de 0,20) ; autre revue : petit effet sur les répétitions.\n- **Bêta-alanine** : méta-analyse 2024 chez des hommes jeunes entraînés : effet de 0,39 sur l'exercice de très haute intensité (pas spécifiquement la musculation) ; protocoles conseillés : 4 à 6,4 g/jour **fractionnés** pendant 5 à 8 semaines.\n- **Bicarbonate de sodium** : méta-analyse 2024 : pas d'effet significatif seul ni pour la bêta-alanine seule ; l'ajout du bicarbonate à la bêta-alanine a donné de meilleurs gains que la bêta-alanine seule dans une analyse antérieure.\n- **HMB** : méta-analyse de 2009 : petits gains de force chez des hommes non entraînés, effets triviaux chez les entraînés ; plus récemment, une revue conclut qu'il ne soutient pas l'amélioration de la composition corporelle ou de la force chez des jeunes ; une revue de 2017 sur la forme acide libre est plus positive ; une méta-analyse chez les athlètes (2022) ne trouve pas d'effet significatif.",
    "regles": "- Dire clairement : **priorité à l'alimentation, au sommeil et au programme** avant tout complément.\n- Si l'utilisateur en prend déjà, préciser les **effets modestes** et la **qualité inégale des produits** ; privilégier les labels de contrôle anti-dopage.\n- Ne **pas recommander de dose** de produits peu étudiés ; orienter vers un médecin ou un diététicien du sport.",
    "pieges": "- Empiler cinq compléments « boosters » sans savoir ce qu'ils contiennent.\n- Promettre des gains précis.",
    "sources": [
      {
        "titre": "Méta-analyse de l'effet aigu de la citrulline sur force et puissance (PubMed 30895562)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/30895562/"
      },
      {
        "titre": "Sodium bicarbonate and beta-alanine supplementation: Is combining both better than either alone? A systematic review and meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11167468/"
      },
      {
        "titre": "Dosing strategies for β-alanine supplementation in strength and power performance: a systematic review",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40995761/"
      },
      {
        "titre": "Does HMB Enhance Body Composition in Athletes? A Systematic Review and Meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31868817/"
      },
      {
        "titre": "Méta-analyse de la supplémentation en HMB (PubMed 19387395)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19387395/"
      },
      {
        "titre": "Revue sur l'HMB sous forme d'acide libre (PubMed 29037326)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29037326/"
      }
    ],
    "voirAussi": [
      "muscu-creatine",
      "muscu-cafeine-force"
    ]
  },
  {
    "id": "muscu-courbatures-sommeil-massage",
    "dossier": "muscu",
    "theme": "recuperation",
    "titre": "Courbatures, massage, rouleau de massage et manque de sommeil en musculation",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "courbatures",
      "DOMS",
      "massage",
      "foam roller",
      "rouleau",
      "sommeil",
      "manque de sommeil",
      "récupération musculaire",
      "fatigue",
      "perte de force",
      "percussion",
      "pistolet de massage"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Les **courbatures** sont normales après une séance nouvelle ou plus dure ; elles **ne mesurent pas la qualité** de la séance.\n- Le **massage** a le soutien le plus constant pour **diminuer les courbatures** ; le **rouleau de massage** et le pistolet donnent des résultats **plus incertains**.\n- **Manquer de sommeil** abaisse surtout la **force sur les gros mouvements** après plusieurs mauvaises nuits ; une seule nuit courte a un effet limité ou variable selon les études.",
    "recherche": "*(Résumés lus ; études petites et de qualité inégale. Aucune revue trouvée sur le sommeil et la **masse** musculaire.)*\n- Massage : méta-analyse de 2017 (11 essais, 504 participants) : douleur musculaire réduite à 24 h et 48 h par rapport à l'absence de traitement, créatine kinase plus basse ; une revue de 2018 comparant plusieurs méthodes classe le massage en tête pour réduire courbatures et fatigue perçue.\n- Rouleau de massage : méta-analyse 2024 : effet **préventif** sur les courbatures ; une autre revue (5 études, 151 participants) ne voit pas de différence avec le repos ; un essai récent : le rouleau diminue la raideur mais pas plus que le repos pour la douleur.\n- Sommeil : Knowles et coll. (2018, 17 études) : une privation de sommeil a **peu d'effet** sur la force de la plupart des tests ; des nuits répétitives de sommeil restreint peuvent **réduire la force des mouvements polyarticulaires** (pas des mouvements isolés) ; Easow et coll. (2025, 13 études) concluent à un effet **plutôt négatif** sur force, puissance et endurance musculaire.",
    "regles": "- Courbatures fortes mais **sans douleur articulaire** : bouger doucement, **marche, mobilité**, reprendre la séance suivante en baissant le volume si besoin.\n- Un massage ou un rouleau est **un confort**, pas une obligation.\n- Après plusieurs mauvaises nuits : **diminuer la charge** ou le volume du jour ; ne pas viser un record ([[sommeil]], [[surentrainement-fatigue]]).\n- Douleur vive, gonflement important, urines foncées après un effort extrême : **consulter** (risque de rhabdomyolyse).",
    "pieges": "- Se forcer à « casser » les courbatures avec une séance extrême.\n- Penser que « pas de courbatures » veut dire « séance inutile ».",
    "sources": [
      {
        "titre": "Massage Alleviates Delayed Onset Muscle Soreness after Strenuous Exercise: A Systematic Review and Meta-Analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29021762/"
      },
      {
        "titre": "Revue comparant les méthodes de récupération des courbatures (PubMed 29755363)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29755363/"
      },
      {
        "titre": "Preventive effect of foam rolling on muscle soreness after exercise: A systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/39593540/"
      },
      {
        "titre": "Foam Rolling or Percussive Massage for Muscle Recovery: Insights into Delayed-Onset Muscle Soreness (DOMS)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40700185/"
      },
      {
        "titre": "Inadequate sleep and muscle strength: Implications for resistance training",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29422383/"
      },
      {
        "titre": "Implications of sleep loss or sleep deprivation on muscle strength: a systematic review",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12263768/"
      }
    ],
    "voirAussi": [
      "sommeil",
      "surentrainement-fatigue"
    ]
  },
  {
    "id": "muscu-creatine",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Créatine et musculation : efficacité, dose et sécurité",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "créatine",
      "monohydrate",
      "supplément",
      "force",
      "puissance",
      "dose",
      "3 à 5 g",
      "phase de charge",
      "rétention d'eau",
      "sécurité",
      "reins"
    ],
    "preuve": "etabli",
    "maj": "2026-12-05",
    "essentiel": "- La **créatine monohydrate** est l'un des rares compléments dont l'efficacité est **bien établie** : elle donne un **petit gain de force** et de puissance associé à la musculation.\n- Elle est jugée **sûre et bien tolérée** chez les personnes en bonne santé aux doses usuelles.\n- Les gains sont **modestes** et plus grands chez les **débutants** ; ce n'est pas un produit miracle.",
    "recherche": "*(Résumés lus ; textes intégraux des méta-analyses non lus.)*\n- **Position de l'ISSN (2017)** : la créatine augmente la créatine dans le muscle, ce qui peut expliquer de meilleures performances à haute intensité et de meilleures adaptations ; les auteurs concluent à la **sécurité à court et long terme** (jusqu'à 30 g par jour pendant 5 ans dans les études citées) chez les personnes en bonne santé et dans plusieurs groupes de patients.\n- Méta-analyse de 2025 (*Nutrients*, 69 essais, 1 937 participants) : créatine + musculation donne de **petits mais significatifs** gains au développé couché et au squat, sans effet significatif sur la force de préhension.\n- Méta-analyse 2025 (*PeerJ*) : gains plus grands chez les non-entraînés que chez les entraînés ; des doses faibles à modérées meilleures que de fortes doses ; effet plus grand avec un entraînement de haute intensité ; pas de conclusion nette selon l'âge.\n- Revue de 2025 sur la force et la puissance du haut et du bas du corps : conclusions allant dans le même sens, détails non lus.",
    "regles": "- Dose habituelle : **3 à 5 g de monohydrate par jour**, tous les jours, sans phase de charge obligatoire (la phase de charge est une option).\n- Expliquer une **prise de poids de 1 à 2 kg** possible (eau dans le muscle), pas de la graisse.\n- **Orienter vers un médecin** en cas de maladie rénale, de grossesse ou de prise de médicaments ; **jamais** pour un mineur sans avis médical.\n- Choisir un produit **simple** (monohydrate), contrôlé par un label anti-dopage si possible.",
    "pieges": "- Acheter des « formes améliorées » plus chères sans preuve.\n- Croire qu'elle remplace l'entraînement ou la nourriture.",
    "sources": [
      {
        "titre": "International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine (2017)",
        "url": "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z"
      },
      {
        "titre": "Effects of creatine supplementation on muscle strength gains—a meta-analysis and systematic review (PeerJ, 2025)",
        "url": "https://peerj.com/articles/20380"
      },
      {
        "titre": "The Effects of Creatine Supplementation on Upper- and Lower-Body Strength and Power: A Systematic Review and Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12430374/"
      },
      {
        "titre": "Méta-analyse 2025 de la créatine et de la musculation (Nutrients)",
        "url": "https://www.mdpi.com/2072-6643/17/17/2748"
      },
      {
        "titre": "Méta-analyse de la créatine (PubMed 40944139)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40944139/"
      },
      {
        "titre": "Position de l'ISSN sur la créatine (PubMed 28615996)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28615996/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "muscu-cross-education",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Blessé d'un côté : entraîner l'autre membre limite la perte de force (cross-éducation)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "cross-éducation",
      "membre blessé",
      "immobilisation",
      "plâtre",
      "entraîner l'autre bras",
      "entraînement unilatéral",
      "blessure",
      "rééducation",
      "perte de force",
      "effet croisé"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Entraîner **un membre sain** augmente aussi un peu la force du **membre non entraîné** (**cross-éducation**). En cas d'immobilisation, cela peut **limiter la perte** de force et de muscle du côté bloqué.\n- L'effet est **réel mais modeste** ; les preuves chez de vrais patients sont **minces**.\n- C'est un complément de la **rééducation encadrée**, pas un substitut.",
    "recherche": "*(Résumés lus ; la plupart des études sont chez des volontaires sains.)*\n- Revue de 2012 : l'entraînement du membre sain pourrait aider à maintenir la capacité fonctionnelle du membre immobilisé ; mécanismes nerveux, pas totalement établis.\n- Revue de 2018 : chez des sujets sains immobilisés 3 à 4 semaines, la cross-éducation peut **supprimer complètement** les pertes attendues (environ 13 % de force, 4 % de taille) ; un seul essai randomisé clinique en soutien.\n- Méta-analyse de 2017 (Cirer-Sastre) : effet global de 0,56 ; suggère des séries excentriques rapides à volume modéré ; l'effet dépendrait plus du **volume** que de la charge.\n- Une méta-analyse 2025 sur la cross-éducation, l'imagerie mentale et le retour visuel : résultats non significatifs pour l'amplitude après chirurgie sans immobilisation ; recherches supplémentaires nécessaires.\n- Une méta-analyse de 2021 (effet protecteur controlatéral contre les dommages musculaires répétés) montre des effets selon le délai entre les efforts.",
    "regles": "- Pour un utilisateur plâtré ou à l'arrêt d'un côté : **continuer l'autre côté** avec **séries modérées**, sans douleur et selon l'avis du **médecin ou du kiné**.\n- Le coach **ne gère pas la rééducation** : il peut proposer des exercices **autorisés**, jamais sur la zone blessée.\n- Voir [[muscu-desentrainement-memoire]] pour la reprise.",
    "pieges": "- Surcharger le côté sain jusqu'à le blesser.\n- Penser que ça remplace la rééducation.",
    "sources": [
      {
        "titre": "Cross education and immobilisation: mechanisms and implications for injury rehabilitation",
        "url": "https://pubmed.ncbi.nlm.nih.gov/21924681/"
      },
      {
        "titre": "Contralateral effects of unilateral training: sparing of muscle strength and size after immobilization",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29800529/"
      },
      {
        "titre": "Cirer-Sastre et coll. : méta-analyse de la cross-éducation (J Sports Sci Med, 2017)",
        "url": "https://jssm.org/jssm-16-180.xml-Fulltext"
      },
      {
        "titre": "Étude sur la cross-éducation (PMC5465979)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5465979/"
      },
      {
        "titre": "Revue 2025 sur la cross-éducation et la réhabilitation (Sports Medicine – Open)",
        "url": "https://link.springer.com/article/10.1186/s40798-025-00931-9"
      },
      {
        "titre": "Contralateral protective effect against repeated bout of damaging exercise: A meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/34304646/"
      }
    ],
    "voirAussi": [
      "muscu-desentrainement-memoire"
    ]
  },
  {
    "id": "muscu-desentrainement-memoire",
    "dossier": "muscu",
    "theme": "planification",
    "titre": "Arrêt de la musculation : ce qu'on perd, et la « mémoire musculaire »",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "désentraînement",
      "arrêt",
      "pause",
      "reprise",
      "mémoire musculaire",
      "myonoyaux",
      "perte de force",
      "perte de muscle",
      "vacances",
      "reprendre la salle",
      "retrouver sa forme"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- Après quelques semaines d'arrêt, la **force et la masse baissent**, mais **souvent moins vite qu'on ne le craint**, et on les **retrouve plus vite** qu'au départ.\n- L'idée de « mémoire musculaire » (des noyaux ajoutés dans les fibres, conservés après l'arrêt) est **plausible mais débattue** : forte chez l'animal, partielle chez l'humain.\n- En pratique, ne pas dramatiser une pause de 2 à 4 semaines : **reprendre progressivement**.",
    "recherche": "*(Résumés lus ; la plupart des données mécanistes viennent du rat et de la souris.)*\n- L'hypothèse : les noyaux (myonoyaux) gagnés pendant la prise de masse **restent** pendant l'arrêt, ce qui permet de regrossir plus vite. Chez le rat, certains travaux montrent que ces noyaux sont conservés durablement alors que la masse revient à la normale.\n- Chez la **souris** (2020), des travaux concluent au contraire que ces noyaux sont **perdus** avec le désentraînement ; chez le rat, d'autres muscles reviennent aux valeurs non entraînées après 3 mois.\n- Chez l'humain, une étude de 2024 (*Journal of Physiology*) montre qu'après arrêt, la taille des fibres baisse mais les noyaux restent, avec **33 % de noyaux en plus** dans les fibres de type 2 d'un muscle déjà entraîné ; **une seule étude, petit échantillon**.\n- Une revue de 2020 conclut que plusieurs études humaines peuvent soutenir ou contredire l'hypothèse. Une revue de 2025 suggère qu'elle compte surtout pour la récupération après blessure et le vieillissement, sans que ce soit établi.",
    "regles": "- Après **1 à 3 semaines** d'arrêt : reprendre avec **les charges d'avant moins 10 à 20 %**, volume réduit de moitié la première semaine, puis remonter sur 2 à 3 semaines.\n- Après **plusieurs mois** : traiter comme une reprise de débutant, en s'attendant à **revenir vite**.\n- Ne pas promettre « le muscle revient tout seul » ; dire que c'est **probable mais pas garanti**.\n- Voir aussi [[reprise-apres-arret]] et [[velo-reprise-apres-arret]] pour l'endurance.",
    "pieges": "- Reprendre à la charge d'avant et se blesser (courbatures sévères, tendons).\n- Affirmer comme un fait l'existence de la mémoire musculaire chez l'humain.",
    "sources": [
      {
        "titre": "The concept of skeletal muscle memory: Evidence from animal and human studies",
        "url": "https://pubmed.ncbi.nlm.nih.gov/32175681/"
      },
      {
        "titre": "Étude sur la mémoire musculaire après désentraînement (PMC7317456)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7317456"
      },
      {
        "titre": "Étude 2024 du Journal of Physiology sur les noyaux après désentraînement (PubMed 39159314)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/39159314/"
      },
      {
        "titre": "Revue sur le désentraînement musculaire (PMC9579736)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9579736"
      },
      {
        "titre": "Étude sur le désentraînement et les myonoyaux (PMC7749570)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7749570"
      },
      {
        "titre": "Étude de la mémoire musculaire (PubMed 32881361)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/32881361/"
      }
    ],
    "voirAussi": [
      "reprise-apres-arret",
      "velo-reprise-apres-arret"
    ]
  },
  {
    "id": "muscu-dos-lombaires",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Mal de dos et musculation : renforcer le dos aide plus souvent qu'il ne nuit (orientation)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "mal de dos",
      "lombalgie",
      "douleur lombaire",
      "soulevé de terre",
      "squat",
      "chaîne postérieure",
      "extenseurs du dos",
      "renforcement lombaire",
      "douleur chronique",
      "dos"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Pour un **mal de dos chronique non spécifique** (sans cause grave), la **musculation progressive** aide à réduire la douleur et le handicap, souvent **autant que** les autres exercices.\n- Les programmes de **chaîne postérieure** (fessiers, ischio-jambiers, extenseurs du dos), soulevé de terre inclus, donnent de bons résultats ; **aucune preuve** que le soulevé de terre soit supérieur à des exercices de contrôle moteur plus doux.\n- La qualité des preuves est **faible à très faible** : c'est un domaine à aborder avec **prudence** et un avis de professionnel.",
    "recherche": "*(Résumés lus ; la plupart des essais sont petits.)*\n- Méta-analyse de 2021 : **12 à 16 semaines** de chaîne postérieure battent l'exercice général sur douleur, handicap et force, sans plus d'événements indésirables.\n- Essai/commentaire de 2021 sur un programme avec soulevé de terre : amélioration de la douleur et de la fonction, **sans être plus bénéfique** que des exercices de contrôle moteur à faible charge.\n- Méta-analyse 2025 sur l'extension lombaire isolée : **réduit la douleur**, effet incertain sur le handicap ; certitude très faible.\n- Revue sur la dose : travail des extenseurs du dos à **haute intensité et basse fréquence** réduit douleur et handicap en cas de douleur chronique, preuves faibles.\n- Une revue de 2024 sur les douleurs de jambe d'origine lombaire examine la dose de musculation (résultats non lus).",
    "regles": "- **Signaux d'alerte** : douleur après une chute, fièvre, perte de poids inexpliquée, engourdissement, faiblesse de la jambe, troubles urinaires : **consulter rapidement**.\n- Mal de dos banal : **continuer à bouger**, adapter la charge, privilégier des exercices **tolérés** (pont fessier, rowing, soulevé de terre léger, marche).\n- Pas de diagnostic : **un kinésithérapeute** peut guider la reprise.\n- Voir [[muscu-gainage]] et [[muscu-tension-valsalva]].",
    "pieges": "- Arrêter complètement toute activité plusieurs semaines.\n- Soulever lourd en plein pic douloureux.",
    "sources": [
      {
        "titre": "Posterior-Chain Resistance Training Compared to General Exercise and Walking Programmes for the Treatment of Chronic Low Back Pain in the General Population: A Systematic Review and Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7940464/"
      },
      {
        "titre": "Effect of an Exercise Program That Includes Deadlifts on Low Back Pain",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33626500/"
      },
      {
        "titre": "Méta-analyse 2025 sur l'extension lombaire isolée (PubMed 39984628)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/39984628/"
      },
      {
        "titre": "The Effectiveness and Optimal Dose of Resistance Training in Patients With Subacute and Persistent Low Back-Related Leg Pain: A Systematic Review",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10981532/"
      },
      {
        "titre": "Revue sur la musculation et la lombalgie (Sports Medicine – Open, 2021)",
        "url": "https://link.springer.com/doi/10.1186/s40798-021-00306-w"
      },
      {
        "titre": "Revue sur le dosage du renforcement du dos (PubMed 38559546)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38559546/"
      }
    ],
    "voirAussi": [
      "muscu-gainage",
      "muscu-tension-valsalva"
    ]
  },
  {
    "id": "muscu-dose-minimale-acsm",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : la dose minimale utile et les recommandations officielles (ACSM)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "dose minimale",
      "peu de temps",
      "séance courte",
      "ACSM",
      "recommandations",
      "régularité",
      "un exercice par muscle",
      "minimum efficace",
      "manque de temps",
      "deux séances par semaine"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- **Un peu de musculation vaut beaucoup mieux que rien.** La dose minimale utile existe : une ou deux séances courtes par semaine peuvent déjà améliorer force et fonction.\n- Pour progresser mieux, **plus de séries** (jusqu'à un certain point) aident. Le programme que l'on **tient** bat le programme parfait que l'on abandonne.\n- Les recommandations officielles (ACSM, 2026) insistent sur la **régularité** et disent que la méthode précise compte moins que le fait de s'entraîner.",
    "recherche": "*(Résumés et communiqués lus ; l'article ACSM de 2026 n'a pas pu être lu en entier : les chiffres viennent de pages de presse ou de commentaires.)*\n- Une revue de 2024 (*Sports Medicine*) sur les **doses minimales** retient les séances « week-end warrior » et les **séries uniques** comme les plus soutenues.\n- Un essai de 2025 chez des sujets entraînés : une seule série sur neuf exercices, deux fois par semaine, 8 semaines : **utile** et efficace en temps ; les gains de masse tendaient à favoriser les séries menées à l'échec, avec de petites différences.\n- Pour les **débutants**, une revue de 2023 évoque une séance hebdomadaire sous 50 % du 1RM et moins de 3 séries par exercice polyarticulaire comme minimum pour les 12 premières semaines ; on ne sait pas si c'est suffisant au-delà.\n- Un essai de 2018 sur des hommes entraînés montre une relation **dose-réponse** pour la masse : plus de volume donne plus de gains.\n- **ACSM 2026** (vue d'ensemble de 137 revues, plus de 30 000 personnes) : toute musculation régulière vaut mieux que rien ; échec, type de matériel, périodisation, BFR ne changent pas systématiquement les résultats ; repères cités en presse : environ 80 % du 1RM pour la force, environ 10 séries par muscle et par semaine pour la masse, charges modérées rapides pour la puissance. L'ACSM 2009 conseillait 8 à 12 RM pour les novices et 2 à 3 jours par semaine.",
    "regles": "- Utilisateur pressé ou débutant : **2 séances de 30 à 40 minutes**, 6 à 8 exercices de base, **2 à 3 séries**, 1 à 3 répétitions en réserve.\n- Garder les chiffres en **repères**, pas en lois ([[musculation-bases]]).\n- Si l'utilisateur saute des séances, **réduire le programme plutôt que de le culpabiliser**.",
    "pieges": "- Dire « moins de 3 séances ne sert à rien ».\n- Citer les chiffres de l'ACSM 2026 comme certains alors qu'ils viennent de la presse.",
    "sources": [
      {
        "titre": "Resistance Exercise Minimal Dose Strategies for Increasing Muscle Strength in the General Population: an Overview",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38509414/"
      },
      {
        "titre": "Without Fail: Muscular Adaptations in Single-Set Resistance Training Performed to Failure or with Repetitions-in-Reserve",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40249908/"
      },
      {
        "titre": "Revue sur le minimum efficace (Sports Medicine, 2024)",
        "url": "https://link.springer.com/article/10.1007/s40279-024-02009-0"
      },
      {
        "titre": "ACSM 2009 : Progression models in resistance training for healthy adults",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19204579/"
      },
      {
        "titre": "ACSM 2026 : vue d'ensemble des revues sur la prescription de musculation (PMC12965823)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823"
      },
      {
        "titre": "ACSM : communiqué sur la mise à jour des recommandations de musculation",
        "url": "https://acsm.org/resistance-training-guidelines-update/"
      }
    ],
    "voirAussi": [
      "musculation-bases"
    ]
  },
  {
    "id": "muscu-echauffement-ordre-exercices",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : échauffement, étirements avant la séance et ordre des exercices",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "échauffement",
      "étirements statiques",
      "étirements dynamiques",
      "ordre des exercices",
      "premier exercice",
      "exercices polyarticulaires",
      "mobilité",
      "séries d'approche",
      "ordre dans la séance",
      "fatigue"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Un **échauffement** améliore la performance dans la plupart des cas étudiés et n'est **pas jugé nuisible**.\n- **Seuls des étirements statiques longs** avant l'effort ne sont **pas** une bonne idée (ils peuvent baisser un peu la force et la puissance) ; mieux vaut du **dynamique** et des **séries d'approche**.\n- Les exercices placés **en premier** dans la séance progressent plus en **force**. Pour la masse, l'ordre change peu. On met donc **en premier ce qu'on veut le plus améliorer**.",
    "recherche": "*(Aucune méta-analyse ne cible l'échauffement avant la musculation ; les résultats viennent de la performance sportive en général. Résumés lus.)*\n- Fradkin et coll. (2010) : sur 32 études, l'échauffement améliore la performance dans environ **79 % des critères** examinés ; aucun signal de danger ; il faut plus d'essais randomisés.\n- Une méta-analyse (Simic et coll., 2013) : les étirements statiques ne devraient pas être **la seule activité** de l'échauffement.\n- Une revue sur les étirements dynamiques : alternative adaptée aux statiques pour la mobilité et la puissance ; les étirements « balistiques » sont moins intéressants que les dynamiques contrôlés.\n- Revue sur le haut du corps (2015) : les **échauffements dynamiques à forte charge** améliorent la puissance et la force ; un étirement statique court n'a pas d'effet sur la puissance.\n- Une revue (2011) propose : activité aérobie sous-maximale, puis étirements dynamiques amples, puis gestes spécifiques.\n- **Ordre des exercices** : une méta-analyse de 11 études (2021) trouve que les exercices placés **en début de séance** gagnent le plus de force ; **pas de différence nette** pour l'hypertrophie. En entraînement combiné force + endurance, l'ordre compte peu pour la masse des jambes ; commencer par la force semble un peu meilleur pour la **force des jambes**.",
    "regles": "- Proposer **5 à 10 minutes** : un peu de cardio léger, des mouvements dynamiques des articulations utilisées, puis **2 à 3 séries d'approche** de l'exercice principal avec des charges croissantes.\n- Étirements longs : plutôt **après** la séance ou un autre jour.\n- Mettre **en premier** les mouvements de base et ceux que l'utilisateur veut prioriser.\n- Pour un sportif d'endurance qui fait les deux le même jour : voir [[entrainement-concurrent]].",
    "pieges": "- Passer 20 minutes à s'étirer statique avant un squat lourd.\n- Enchaîner la séance sans aucune série d'approche sur une charge lourde.",
    "sources": [
      {
        "titre": "Effects of warming-up on physical performance: a systematic review with meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19996770/"
      },
      {
        "titre": "Does pre-exercise static stretching inhibit maximal muscular performance? A meta-analytical review",
        "url": "https://pubmed.ncbi.nlm.nih.gov/22316148/"
      },
      {
        "titre": "A systematic review of the effects of upper body warm-up on performance and injury",
        "url": "https://pubmed.ncbi.nlm.nih.gov/25694615/"
      },
      {
        "titre": "Acute Effects of Dynamic Stretching on Muscle Flexibility and Performance: An Analysis of the Current Literature",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29063454/"
      },
      {
        "titre": "A review of the acute effects of static and dynamic stretching on performance",
        "url": "https://pubmed.ncbi.nlm.nih.gov/21373870/"
      },
      {
        "titre": "Méta-analyse 2021 sur l'ordre des exercices en musculation (PubMed 32077380)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/32077380/"
      },
      {
        "titre": "The physiological effects of concurrent strength and endurance training sequence: A systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28783467/"
      }
    ],
    "voirAussi": [
      "entrainement-concurrent"
    ]
  },
  {
    "id": "muscu-equipement-unilateral",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : machines ou poids libres, travail à une jambe/un bras ou à deux",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "machines",
      "poids libres",
      "barre",
      "haltères",
      "unilatéral",
      "bilatéral",
      "une jambe",
      "fentes",
      "squat bulgare",
      "spécificité",
      "câble",
      "choix des exercices"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- **Machines et poids libres** donnent des gains de **masse** et de **force générale** similaires. La force progresse surtout **dans l'exercice qu'on pratique** : celui qu'on s'entraîne à faire.\n- **Unilatéral** (une jambe ou un bras) ou **bilatéral** (les deux) : pas de supériorité globale. Chaque style améliore surtout les tests **qui lui ressemblent**.\n- Le meilleur choix est celui que l'utilisateur **peut faire régulièrement, sans douleur et avec une bonne technique**.",
    "recherche": "*(Résumés lus ; peu d'études par critère.)*\n- Méta-analyse de 2023 (séances d'au moins 6 semaines) : pas de différence directe sur la force, les sauts et l'hypertrophie entre poids libres et machines ; la force **dans un test aux poids libres** progresse plus avec les poids libres, et la force **sur machine** progresse plus avec la machine. Pas de différence en force isométrique.\n- Essai de 8 semaines chez 34 hommes entraînés : à intensité et volume égaux, le choix barre ou machine n'a pas changé les gains de façon notable.\n- **Unilatéral contre bilatéral** : une méta-analyse de 2025 (9 études) ne voit pas de différence de masse ; l'entraînement bilatéral améliore plus la **force bilatérale** et l'unilatéral la **force unilatérale** (spécificité). Une méta-analyse de 2023 (28 articles) trouve de bons résultats pour l'unilatéral, avec un effet sur la force maximale qui paraît **trop grand et imprécis**. Une revue sur 14 études (2021) ne voit pas de différence significative pour la force unilatérale.\n- Les machines sont plus faciles à apprendre pour un débutant (trajet guidé).",
    "regles": "- Débutant : démarrer avec **machines et exercices guidés**, puis introduire peu à peu barre et haltères.\n- Si l'objectif est un **mouvement précis** (squat, développé couché), s'y **entraîner directement** plutôt que seulement sur machine.\n- Pour un sportif de course ou de vélo, **les mouvements à une jambe** (fentes, montées de banc) sont un bon complément : voir [[force-pour-endurants]].\n- Varier au besoin selon l'**équipement disponible** : ne pas dire qu'une salle sans barre est un obstacle.",
    "pieges": "- Croire que les machines ne « construisent pas » de muscle.\n- Se limiter à un seul style et s'étonner de ne pas progresser dans un autre test.",
    "sources": [
      {
        "titre": "Effect of free-weight vs. machine-based strength training on maximal strength, hypertrophy and jump performance – a systematic review and meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10426227/"
      },
      {
        "titre": "Using Machines or Free Weights for Resistance Training in Novice Males? A Randomized Parallel Trial",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7662789/"
      },
      {
        "titre": "Effects of unilateral vs. bilateral resistance training interventions on measures of strength, jump, linear and change of direction speed: a systematic review and meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9331349/"
      },
      {
        "titre": "Effect of unilateral training and bilateral training on physical performance: A meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37123275/"
      },
      {
        "titre": "Méta-analyse 2025 sur l'entraînement unilatéral et bilatéral (PubMed 39794667)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/39794667/"
      },
      {
        "titre": "Moran et coll., Sports Medicine 2020 : bilatéral contre unilatéral",
        "url": "https://repository.essex.ac.uk/28956/1/Moran_et_al_2020_Sports_Med_bilateral_vs_unilateral.pdf"
      }
    ],
    "voirAussi": [
      "force-pour-endurants"
    ]
  },
  {
    "id": "muscu-estimer-1rm-rir",
    "dossier": "muscu",
    "theme": "mesure",
    "titre": "Estimer son maximum (1RM) sans le tester, et juger ses répétitions en réserve",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "1RM",
      "maximum",
      "estimer",
      "formule",
      "répétitions maximales",
      "test de force",
      "charge maximale",
      "RIR",
      "vitesse",
      "profil charge-vitesse",
      "test de 5 répétitions"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- On peut **estimer** son maximum à partir d'une série **à charge sous-maximale** jusqu'à l'échec. L'estimation est **plus juste avec des séries courtes** (autour de 5 répétitions) qu'avec des séries longues (10 à 20).\n- Les profils charge-vitesse **surestiment souvent** le maximum réel, surtout en squat libre.\n- Le plus sûr pour les débutants : **ne pas tester** et progresser avec des séries sous-maximales.",
    "recherche": "*(Résumés lus ; peu d'études, populations réduites.)*\n- Une revue systématique avec méta-analyse de données individuelles (2023) : les prédictions du 1RM par la vitesse **tendent à surestimer** le 1RM réel ; des modèles plus complexes ne l'améliorent pas ; les auteurs recommandent un test direct quand c'est possible.\n- Une revue de 25 études (2022) distingue trois méthodes (vitesse minimale, charge à vitesse nulle, force-vitesse) ; la justesse dépend du nombre de charges, de l'exercice, de la mesure et de l'appareil.\n- Chez de jeunes skieurs, la prédiction par la vitesse sur le développé couché était **sous-estimée** et celle du tirage **surestimée** (erreurs de 10 à 17 kg).\n- Squat libre : erreurs de **29 à 38 kg** de surestimation dans une étude.\n- Formules à base de répétitions : une charge de **5RM** donne une meilleure estimation qu'une charge de 10 ou 20RM.\n- Estimation des RIR par la vitesse : un profil **individuel** (pas général) donne une erreur inférieure à 2 répétitions entre deux séances.",
    "regles": "- Pour estimer un maximum : demander **une série de 3 à 6 répétitions** à l'échec technique (ou presque), avec **un partenaire** si possible, puis calculer.\n- Annoncer clairement que c'est une **estimation**, avec une marge d'erreur de plusieurs kilos.\n- Ne pas demander un 1RM réel à un débutant, à une personne âgée ou à quelqu'un de blessé.\n- Le coach **n'invente pas de chiffre** : utiliser les séries enregistrées dans l'application.",
    "pieges": "- Estimer son maximum à partir d'une série de 20 répétitions.\n- Prendre un appareil de vitesse bon marché pour une mesure parfaite.",
    "sources": [
      {
        "titre": "The Predictive Validity of Individualised Load–Velocity Relationships for Predicting 1RM: A Systematic Review and Individual Participant Data Meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10432349/"
      },
      {
        "titre": "Load-velocity relationships and predicted maximal strength: A systematic review of the validity and reliability of current methods",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9612483/"
      },
      {
        "titre": "Étude sur la prédiction du 1RM et des répétitions en réserve (PMC12036251)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12036251"
      },
      {
        "titre": "Étude de la prédiction du 1RM par la vitesse (PMC9465738)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9465738"
      },
      {
        "titre": "Étude sur la prédiction du 1RM (PMC10901726)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10901726"
      },
      {
        "titre": "Étude de la prédiction du 1RM (PMC8309813)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8309813"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "muscu-etirements-hypertrophie",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Étirements et souplesse : peuvent-ils faire grossir le muscle, et que valent-ils face à la musculation ?",
    "sports": [
      "muscu",
      "course",
      "velo"
    ],
    "motsCles": [
      "étirements",
      "étirement statique",
      "souplesse",
      "mobilité",
      "hypertrophie par étirement",
      "raideur musculaire",
      "amplitude articulaire",
      "stretching",
      "flexibilité"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- Des **étirements statiques longs et répétés** peuvent donner un **petit gain** de force et de masse, **bien plus faible** que la musculation. Ils ne la remplacent pas.\n- Ils servent surtout à **gagner en amplitude** et à diminuer un peu la raideur du muscle.\n- Les gains restent **peu fiables** : la qualité des études est faible et les protocoles varient beaucoup.",
    "recherche": "*(Résumés lus ; selon une des méta-analyses, seules 2 des 43 études incluses étaient de haute qualité méthodologique.)*\n- Warneke et coll. (2024, méta-régression d'essais d'au moins 2 semaines) : l'étirement statique chronique peut être une **alternative possible mais plus faible** à la musculation pour la force et la taille du muscle ; plus de durée, de fréquence et de semaines pourraient aider ; l'entraînement de force est **plus efficace** si on peut le faire.\n- Arntz, Markov, Schoenfeld et coll. (2024, méta-analyse multiniveau) : les gains sont plus grands chez les **sujets entraînés** et avec **plus de temps sous étirement**, mais l'étirement n'est pas très efficace pour la masse sans **grosse durée**.\n- Une méta-analyse (2023) conclut que l'étirement de longue durée **diminue la raideur musculaire**.\n- Chez l'**animal** (16 études), l'étirement de longue durée augmente la masse musculaire ; **non transposable** tel quel à l'humain.",
    "regles": "- À la question « puis-je remplacer la musculation par des étirements ? » : **non**.\n- Pour améliorer la souplesse : **2 à 3 séances par semaine**, étirements de **30 à 60 secondes** ou plus par position, dans un confort sans douleur.\n- Éviter les étirements statiques longs juste **avant** un effort de force ou de vitesse (voir [[muscu-echauffement-ordre-exercices]]).\n- Une douleur vive en étirement : ne pas forcer ; orienter vers un professionnel si elle persiste.",
    "pieges": "- Promettre de « prendre du muscle en s'étirant ».\n- Confondre souplesse et prévention garantie des blessures.",
    "sources": [
      {
        "titre": "Effects of Chronic Static Stretching on Maximal Strength and Muscle Hypertrophy: A Systematic Review and Meta-Analysis with Meta-Regression",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11026323/"
      },
      {
        "titre": "Chronic Effects of Static Stretching Exercises on Skeletal Muscle Hypertrophy in Healthy Individuals: A Systematic Review and Multilevel Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11438763/"
      },
      {
        "titre": "Méta-analyse 2024 sur l'étirement et l'hypertrophie (PubMed 38637473)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38637473/"
      },
      {
        "titre": "Long-term static stretching can decrease muscle stiffness: A systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37231582/"
      },
      {
        "titre": "Étirement de longue durée et masse musculaire chez l'animal (PMC9935669)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9935669"
      }
    ],
    "voirAussi": [
      "muscu-echauffement-ordre-exercices"
    ]
  },
  {
    "id": "muscu-excentrique",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : le travail excentrique (la descente) contre le concentrique (la montée)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "excentrique",
      "négatives",
      "descente contrôlée",
      "concentrique",
      "contraction excentrique",
      "force excentrique",
      "hypertrophie",
      "courbatures",
      "charge supramaximale",
      "isocinétique"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Le muscle peut **résister à plus de charge en descente** qu'en montée. S'entraîner en **excentrique** donne des gains de force, surtout **pour la force excentrique elle-même** (la spécificité joue).\n- Pour la masse, l'excentrique est **au moins aussi bon** que le concentrique, peut-être un peu mieux ; une bonne séance inclut **les deux phases**, ce que fait une répétition normale.\n- L'excentrique intense donne **plus de courbatures** : il faut le dosage progressif.",
    "recherche": "*(Résumés lus ; effets chiffrés tirés des résumés, non revérifiés dans les textes intégraux.)*\n- Schoenfeld et coll. (2017), méta-analyse d'essais randomisés : gain moyen de muscle d'environ **10,0 %** avec l'excentrique contre **6,8 %** avec le concentrique ; les auteurs recommandent d'**inclure les deux** dans un programme d'hypertrophie.\n- Roig et coll. (2009) : quand l'excentrique est fait à intensité plus élevée que le concentrique, les gains de force totale et excentrique sont plus grands, mais plus **spécifiques** à la vitesse et au type de contraction.\n- Revue 2025 en isocinétique : l'entraînement **excentrique seul** améliore nettement plus la force excentrique ; la force concentrique et isométrique progresse **pareil** dans les deux cas.\n- Analyse groupée de 8 essais randomisés (441 participants, 2025) : effets modérés à grands sur la force et l'hypertrophie, surtout chez des patients atteints de BPCO ; peu d'essais et grande hétérogénéité, donc estimation peu fiable.",
    "regles": "- Recommander une **descente contrôlée (2 à 3 s)** plutôt que de laisser tomber la charge ; ne pas prescrire de « négatives » lourdes à un débutant.\n- Introduire les séries excentriques **progressivement** (une ou deux séries en fin de séance) et prévenir de courbatures plus fortes pendant 2 à 3 jours.\n- Pour un sportif d'endurance qui reprend la musculation, **éviter de gros excentriques la semaine avant une course** : voir [[force-pour-endurants]].",
    "pieges": "- Croire que « négatives = plus de muscle » de façon garantie.\n- Enchaîner trop d'excentrique d'un coup : douleurs musculaires importantes et séances suivantes dégradées.",
    "sources": [
      {
        "titre": "Hypertrophic Effects of Concentric vs. Eccentric Muscle Actions: A Systematic Review and Meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28486337/"
      },
      {
        "titre": "Étude de Roig et coll. sur l'excentrique et la force (PubMed 18981046)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/18981046/"
      },
      {
        "titre": "Revue systématique 2025 sur l'excentrique et la force isocinétique (Sports Medicine – Open)",
        "url": "https://link.springer.com/article/10.1186/s40798-025-00887-w"
      },
      {
        "titre": "Analyse groupée d'essais randomisés sur l'excentrique, 2025 (PMC12370621)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12370621/"
      },
      {
        "titre": "Revue sur l'entraînement excentrique (PMC10185641)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10185641"
      },
      {
        "titre": "Revue 2026 sur la phase excentrique (Sports Medicine)",
        "url": "https://link.springer.com/10.1007/s40279-026-02422-7"
      }
    ],
    "voirAussi": [
      "force-pour-endurants"
    ]
  },
  {
    "id": "muscu-femmes-hommes",
    "dossier": "muscu",
    "theme": "profils",
    "titre": "Musculation chez les femmes et les hommes : mêmes méthodes, différences de réponse faibles",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "femmes",
      "hommes",
      "différences hommes femmes",
      "musculation féminine",
      "prise de muscle femme",
      "force relative",
      "gonfler",
      "soulever lourd",
      "genre",
      "sexe"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Femmes et hommes **gagnent du muscle à un rythme proche** (en pourcentage) avec la même musculation. Il n'existe pas de « programme féminin » scientifiquement nécessaire.\n- Les femmes ont en général **moins de masse musculaire absolue** et **moins de force absolue** ; les gains **relatifs** de force du **haut du corps** sont parfois même plus grands chez les femmes novices.\n- Soulever lourd **ne fait pas « gonfler »** une femme comme on l'entend souvent : la prise de muscle est lente pour tout le monde.",
    "recherche": "*(Résumés lus ; hétérogénéité importante sur la force du haut du corps, donc à prendre avec prudence.)*\n- Roberts et coll. (2020, méta-analyse jeunes et adultes) : **aucune différence** significative d'hypertrophie (effet 0,07) ni de gain de force du bas du corps ; la force relative du **haut du corps** est un peu plus favorable aux femmes (hétérogénéité d'environ 72 %).\n- Jones et coll. (2021, personnes âgées) : les femmes âgées gagnent plus de force relative du bas du corps ; **pas de différence** pour la force du haut du corps et la taille du muscle ; les conclusions dépendent du choix entre valeurs **absolues et relatives**.\n- Refalo et coll. (2025, méta-analyse bayésienne) : l'hypertrophie des **fibres de type I** favorise légèrement les hommes ; celle des fibres de type II est similaire.\n- Cycle menstruel, grossesse et ménopause : voir [[cycle-menstruel]] et [[muscu-grossesse]].",
    "regles": "- **Mêmes principes** : surcharge progressive, séries proches de l'échec, volume suffisant ([[musculation-bases]]).\n- Encourager les **charges lourdes** et le **bas du corps** ; rassurer sur la « prise de volume ».\n- Adapter selon les **préférences et le cycle** de l'utilisatrice si elle le souhaite, sans en faire une règle.\n- Penser **énergie suffisante** et fer : voir [[energie-reds]].",
    "pieges": "- Cantonner les femmes aux petites charges et aux séries très longues.\n- Utiliser des normes de force absolues identiques pour tous.",
    "sources": [
      {
        "titre": "Sex Differences in Resistance Training: A Systematic Review and Meta-Analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/32218059/"
      },
      {
        "titre": "Sex differences in absolute and relative changes in muscle size following resistance training in healthy adults: a systematic review with Bayesian meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11869894/"
      },
      {
        "titre": "Revue sur les différences de sexe dans la musculation (PubMed 37507092)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/37507092/"
      },
      {
        "titre": "Revue sur les différences de sexe et l'entraînement de force (PubMed 33332016)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33332016"
      },
      {
        "titre": "Méta-analyse de Roberts et coll. sur les différences de sexe (Sports Medicine, 2020)",
        "url": "https://www.doi.org/10.1007/s40279-020-01388-4"
      },
      {
        "titre": "Jones et coll., 2021 : différences de sexe chez les personnes âgées",
        "url": "https://edisciplinas.usp.br/pluginfile.php/7965310/mod_resource/content/1/jones%202021%20-%20sex%20differences%20in%20adaptations%20in%20muscle%20stregth%20an%20size%20following%20resistance%20training%20in%20older%20adults%20systematic%20review.pdf"
      }
    ],
    "voirAussi": [
      "cycle-menstruel",
      "muscu-grossesse",
      "musculation-bases",
      "energie-reds"
    ]
  },
  {
    "id": "muscu-force-maximale-dose",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Force maximale (squat, développé, soulevé de terre) : quelle dose, quelle intensité",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "force maximale",
      "1RM",
      "powerlifting",
      "charges lourdes",
      "intensité",
      "volume hebdomadaire",
      "dose-réponse",
      "force",
      "squat",
      "développé couché",
      "soulevé de terre"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- La force maximale progresse avec **des charges lourdes** (au-dessus d'environ 80 % du 1RM) et un **volume suffisant**, avec une relation dose-réponse : plus de séries aident, jusqu'à un certain point.\n- Les **débutants** progressent avec des intensités plus modestes ; plus on est entraîné, plus il faut **lourd**.\n- La **durée du programme** compte autant que les détails : la plupart des gains viennent de la régularité sur des semaines et des mois.",
    "recherche": "*(Résumés lus ; chiffres tirés des résumés, parfois anciens.)*\n- Rhea et coll. (2003, 140 études) : gains de force maximaux autour de **60 % du 1RM, 3 jours par semaine, 4 séries par muscle** chez les non-entraînés ; autour de **80 % du 1RM, 2 jours par semaine** chez les entraînés ; **4 séries** par groupe musculaire donnaient les meilleurs gains dans les deux cas.\n- Peterson et coll. (athlètes, 37 études, cité par un résumé de Swinton) : les plus gros effets avec environ **8 séries par muscle à 85 % du 1RM**.\n- Méta-analyse de 2017 sur le volume hebdomadaire : relation graduée entre séries et force ; tendance à **2 à 3 séries par exercice** plutôt qu'une.\n- Swinton et coll. (2024) : la **durée** de l'intervention et l'**intensité** sont les facteurs qui modifient le plus l'ampleur des gains ; la force maximale est maximisée avec les charges les plus lourdes, contrairement à un saut vertical par exemple.\n- Une analyse de la vitesse (perte de vitesse en série) décrit une relation **en U inversé** avec le gain de 1RM.\n- Une revue de 2026 de 157 articles trouve une relation dose-réponse significative pour la force ; résumé seulement.",
    "regles": "- Pour un utilisateur entraîné qui vise la force : **séries de 1 à 6 répétitions** sur les mouvements de base, **3 à 5 séries**, **repos de 2 à 5 minutes**, plusieurs séances par semaine ; progression **lente** de la charge.\n- Les séries sont **loin de l'échec** pour la plupart (technique d'abord) : voir [[muscu-autoregulation-rpe-vitesse]].\n- Test du 1RM : rare et **prudent**, avec un partenaire ; préférer les estimations ([[muscu-estimer-1rm-rir]]).\n- Toujours rappeler l'échauffement et l'arrêt en cas de douleur.",
    "pieges": "- Tester son maximum chaque semaine.\n- Délaisser le volume pour « ne faire que du lourd ».",
    "sources": [
      {
        "titre": "A meta-analysis to determine the dose response for strength development (Rhea et al., 2003)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/12618576/"
      },
      {
        "titre": "Dose-réponse force et volume hebdomadaire (Sports Medicine, 2017)",
        "url": "https://link.springer.com/10.1007/s40279-017-0762-7"
      },
      {
        "titre": "Swinton et coll. : intensité, durée et gains de force (Sports Medicine, 2024)",
        "url": "https://link.springer.com/article/10.1007/s40279-024-02006-3"
      },
      {
        "titre": "Meta-analyse de la dose de musculation et de la force (PubMed 16287373)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/16287373/"
      },
      {
        "titre": "Analyse dose-réponse de la perte de vitesse et du 1RM (PMC11239729)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11239729"
      },
      {
        "titre": "Revue 2026 sur volume, intensité et force (Sports Medicine)",
        "url": "https://link.springer.com/10.1007/s40279-026-02432-5"
      }
    ],
    "voirAussi": [
      "muscu-autoregulation-rpe-vitesse",
      "muscu-estimer-1rm-rir"
    ]
  },
  {
    "id": "muscu-frequence-repos",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : combien de fois par semaine par muscle, et quel temps de repos entre les efforts",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "fréquence",
      "séances par semaine",
      "split",
      "full body",
      "corps entier",
      "une fois par semaine",
      "deux fois par semaine",
      "volume égal"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- À **volume hebdomadaire égal**, la **fréquence** (1, 2 ou 3 séances par muscle) change **peu** de chose. Ce qui compte surtout, c'est le **nombre total de séries** sur la semaine. On choisit la fréquence qui rentre dans sa vie.\n- **Repos entre les séries** : de courts repos (60 s ou moins) et de longs repos marchent tous les deux. Une analyse récente voit un **petit avantage au-delà de 60 s**, et presque rien de plus au-delà de **90 s**.",
    "recherche": "*(Résumés lus via PubMed, PMC et Frontiers ; aucun texte intégral lu.)*\n- **Fréquence** : une méta-analyse de 2016 concluait qu'entraîner un muscle **deux fois par semaine** valait mieux qu'une fois. Une méta-analyse plus récente de 25 études, **à volume égal**, ne trouve **aucune différence significative** ; une revue de 2018 sur les mesures directes du muscle va dans le même sens : une séance par semaine donne une hypertrophie semblable. Pour la force, une méta-analyse de 2018 observe que l'effet de la fréquence est surtout dû au volume.\n- Quand les sources se contredisent, c'est souvent parce que le **volume** n'est pas contrôlé de la même façon.\n- **Repos** : Grgic et coll. (2017) concluent que repos courts et longs peuvent tous deux faire grossir ; les longs seraient peut-être préférables pour les pratiquants expérimentés. Singer et coll. (2024, méta-analyse bayésienne) trouvent un **petit bénéfice au-delà de 60 s**, probablement parce qu'on garde plus de volume avec plus de repos, sans différence nette au-delà de 90 s. Les auteurs jugent les preuves modestes.",
    "regles": "- Débutant : **2 ou 3 séances par semaine** de corps entier suffisent ; l'important est de **tenir dans la durée**.\n- Si l'utilisateur ne peut venir que 2 fois, ne pas l'inquiéter : répartir les séries sur ces 2 séances.\n- Repos conseillé : **environ 1 à 3 minutes** entre séries, plus long (2 à 3 min) sur les gros mouvements lourds ; raccourcir si le temps manque, **sans le présenter comme une faute**.\n- Ne pas compter sur les repos très courts pour « brûler » ou « pomper » plus : ce n'est pas démontré.",
    "pieges": "- Croire que « une fois par semaine par muscle » est forcément insuffisant, ou à l'inverse que « tous les jours » est supérieur.\n- Raccourcir les repos au point de réduire les répétitions faites aux séries suivantes.",
    "sources": [
      {
        "titre": "Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy: A Systematic Review and Meta-Analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/27102172/"
      },
      {
        "titre": "Resistance training frequency and skeletal muscle hypertrophy: A review of available evidence",
        "url": "https://pubmed.ncbi.nlm.nih.gov/30236847/"
      },
      {
        "titre": "Méta-analyse de la fréquence d'entraînement à volume égal (PubMed 30558493)",
        "url": "https://www.pubmed.gov/30558493/"
      },
      {
        "titre": "Fréquence d'entraînement et force : méta-analyse (Sports Medicine – Open, 2018)",
        "url": "https://link.springer.com/doi/10.1186/s40798-018-0149-9"
      },
      {
        "titre": "The effects of short versus long inter-set rest intervals in resistance training on measures of muscle hypertrophy: A systematic review (Grgic et al., 2017)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28641044/"
      },
      {
        "titre": "Give it a rest: a systematic review with Bayesian meta-analysis on the effect of inter-set rest interval duration on muscle hypertrophy (2024)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11349676/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "muscu-froid-anti-inflammatoires",
    "dossier": "muscu",
    "theme": "recuperation",
    "titre": "Bain froid et anti-inflammatoires après la musculation : un possible frein à la progression",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "bain froid",
      "glace",
      "immersion en eau froide",
      "anti-inflammatoires",
      "ibuprofène",
      "aspirine",
      "AINS",
      "hypertrophie",
      "récupération",
      "courbatures",
      "douche froide"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- Un **bain froid juste après la séance** peut **réduire un peu** les gains de masse et de force, surtout pour les jambes. Utile entre deux efforts rapprochés, pas pour progresser.\n- Les **anti-inflammatoires à forte dose** (ibuprofène) peuvent **freiner** gains de force et de masse chez les jeunes ; à dose faible ou occasionnelle, pas d'effet clair.\n- Le froid et ces médicaments soulagent la douleur, mais le **signal d'adaptation** du muscle a besoin d'une part d'inflammation.",
    "recherche": "*(Résumés lus ; essais petits, surtout masculins.)*\n- Piñero, Schoenfeld et coll. (2024, méta-analyse, environ 116 sujets) : **petite réduction de l'hypertrophie** après un bain froid post-séance.\n- Méta-analyse de 2023 (10 études) : le bain froid atténue les gains de **force** chez les hommes, surtout en immersion d'un seul membre.\n- Essai croisé (2019, 11 hommes) : le froid retarde la hausse de la testostérone libre et de certaines cytokines après une séance de jambes ; mécanisme possible.\n- **Ibuprofène** : essai randomisé : les doses maximales en vente libre **atténuent** force et hypertrophie après 8 semaines ; 400 mg par jour n'a eu aucun effet sur la masse ou la force en 2008, avec moins de courbatures la première semaine ; chez les personnes âgées, pas de perte de gain à dose modérée ; revue de 2023 : fortes doses = moins de synthèse protéique, faibles doses = peu ou pas d'effet.",
    "regles": "- Pour progresser : **éviter le bain froid juste après la musculation** ; si l'utilisateur en veut, le **décaler de plusieurs heures** ou le réserver à l'entre-deux d'une compétition ([[velo-froid-recuperation]]).\n- Pour la douleur : **pas d'ibuprofène en routine** pour les courbatures ; en cas de douleur forte, **demander un avis médical** plutôt que de se soigner seul.\n- Le coach **ne prescrit pas de médicament**.",
    "pieges": "- Prendre des anti-inflammatoires avant chaque séance « par prévention ».\n- Croire que le froid « répare mieux » que le repos et le sommeil.",
    "sources": [
      {
        "titre": "Throwing cold water on muscle growth: A systematic review with meta-analysis of the effects of postexercise cold water immersion on resistance training-induced hypertrophy",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11235606/"
      },
      {
        "titre": "Effects of post-exercise cold-water immersion on resistance training-induced gains in muscular strength: a meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/35068365/"
      },
      {
        "titre": "Cold-water immersion blunts and delays increases in circulating testosterone and cytokines post-resistance exercise",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31222379/"
      },
      {
        "titre": "High doses of anti-inflammatory drugs compromise muscle strength and hypertrophic adaptations to resistance training in young adults",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28834248/"
      },
      {
        "titre": "The effects of ibuprofen on muscle hypertrophy, strength, and soreness during resistance training",
        "url": "https://pubmed.ncbi.nlm.nih.gov/18461099/"
      },
      {
        "titre": "Revue 2023 sur les anti-inflammatoires et l'adaptation musculaire",
        "url": "https://link.springer.com/article/10.1007/s40141-023-00381-y"
      }
    ],
    "voirAussi": [
      "velo-froid-recuperation"
    ]
  },
  {
    "id": "muscu-gainage",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Gainage et renforcement du tronc : ce qu'il apporte vraiment",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "gainage",
      "tronc",
      "core",
      "abdominaux",
      "planche",
      "stabilité",
      "abdos",
      "ceinture abdominale",
      "performance sportive",
      "instabilité"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Le gainage **améliore la force du tronc** de façon fiable. Les effets sur la **performance sportive** (sauts, équilibre, lancers) existent mais sont **variables et plus petits**.\n- Il ne remplace **pas** le squat ou le soulevé de terre, qui sollicitent déjà fortement le tronc.\n- Quelques minutes bien placées suffisent ; il n'y a pas de preuve qu'il faille y consacrer une séance entière.",
    "recherche": "*(Résumés lus ; aucune méta-analyse n'isole la planche seule.)*\n- Prieske et coll. (2016) : l'entraînement du tronc donne de **grands effets sur la force du tronc** et des effets **petits à moyens** sur la forme physique et les mesures de performance.\n- Une revue de 2012 : l'entraînement de stabilité du tronc n'apporte que des bénéfices **marginaux** à la performance athlétique.\n- Une méta-analyse de 2025 (BMC Sports Science, Medicine and Rehabilitation) : il améliore les qualités athlétiques de base ; l'effet sur la performance spécifique à un sport est **variable**, avec une forte hétérogénéité.\n- Une méta-analyse de 2023 sur la performance spécifique : conclusions non constantes ; il faudrait des programmes plus élaborés.\n- Une méta-analyse de 2025 suggère que le travail sur surface instable améliore plus la force du tronc et le sprint que le gainage classique ; effets non vérifiés.\n- Une méta-analyse chez des sujets sains trouve des gains d'équilibre, de lancer et de sauts verticaux et horizontaux.",
    "regles": "- Proposer **5 à 10 minutes** de gainage (planches, dead bug, pallof press, portés) **en fin de séance**, 2 à 3 fois par semaine.\n- Insister sur la **qualité** (respiration, dos neutre), pas sur la durée record.\n- Pour un coureur ou un nageur, gainage utile en **complément** : voir [[force-pour-endurants]].\n- Douleur de dos pendant l'exercice : arrêter et voir [[muscu-dos-lombaires]].",
    "pieges": "- Passer plus de temps sur les abdos que sur les gros mouvements.\n- Penser que les abdos « brûlent le gras du ventre » : non.",
    "sources": [
      {
        "titre": "The impact of core training on overall athletic performance in different sports: a comprehensive meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40319291/"
      },
      {
        "titre": "The effects of isolated and integrated 'core stability' training on athletic performance measures: a systematic review",
        "url": "https://pubmed.ncbi.nlm.nih.gov/22784233/"
      },
      {
        "titre": "Effects of Trunk Muscle Training on Athletic Performance (Prieske et al., Sports Medicine, 2016)",
        "url": "https://www.uni-potsdam.de/fileadmin/projects/trainingswissenschaft/ATB-Ver%C3%B6ffentlichungen/Prieske_Muehlbauer_et_al_2016_SM.pdf"
      },
      {
        "titre": "Revue sur l'entraînement du tronc (Sports Medicine, 2021)",
        "url": "https://link.springer.com/article/10.1007/s40279-021-01637-0"
      },
      {
        "titre": "Méta-analyse 2025 sur l'entraînement du tronc (PMC12048976)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12048976"
      },
      {
        "titre": "Méta-analyse de la stabilité du tronc sur surface instable (PeerJ 2025)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12574590"
      }
    ],
    "voirAussi": [
      "force-pour-endurants",
      "muscu-dos-lombaires"
    ]
  },
  {
    "id": "muscu-grossesse",
    "dossier": "muscu",
    "theme": "profils",
    "titre": "Musculation pendant la grossesse : généralement possible, avec avis médical (orientation)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "grossesse",
      "enceinte",
      "femme enceinte",
      "postnatal",
      "musculation enceinte",
      "trimestre",
      "contre-indications",
      "allongée sur le dos",
      "hypertension gestationnelle",
      "accouchement"
    ],
    "preuve": "pratique",
    "maj": "2026-12-05",
    "essentiel": "- Pour une **grossesse sans complication**, la musculation est généralement considérée comme **sûre et utile** (forme physique, bien-être), avec des **adaptations**.\n- Les recommandations officielles ont longtemps **insisté sur le cardio** et peu sur la musculation ; les revues récentes plaident pour l'**inclure**.\n- **Chaque grossesse est différente** : l'**accord du médecin ou de la sage-femme** passe avant tout programme.",
    "recherche": "*(Résumés lus ; ce sont surtout des revues narratives et des pages d'information, pas de grandes études comparatives.)*\n- Revue de 2024 (*International Journal of Women's Health*) : la musculation est **sûre et efficace** pour maintenir la forme physique pendant la grossesse ; les professionnels de santé devraient la recommander.\n- Chapitre de 2023 : musculation possible en prénatal et postnatal avec **exercices adaptés** ; **précautions** en cas de placenta prævia après 26 semaines, de menace d'accouchement prématuré, de rupture des membranes ou d'hypertension de la grossesse.\n- ACOG (opinion de 2020) : a ajouté des recommandations de musculation ; je n'ai pas relu le texte actuel.\n- Conseils pratiques d'une revue de 2011 : **plus de répétitions**, **éviter l'échec**, éviter les exercices à plat dos **après le premier trimestre** (conseil de plusieurs pays).\n- Une revue de 2015 juge que beaucoup de recommandations antérieures étaient **trop prudentes et peu fondées**.",
    "regles": "- Dire **d'abord** : « demande l'accord de ton médecin ou de ta sage-femme ».\n- Si l'accord est donné : **charges modérées, 12 à 15 répétitions, 2 à 3 répétitions en réserve**, éviter l'échec, la manœuvre de Valsalva et la position à plat dos après le premier trimestre ; **arrêter** en cas de saignement, douleur, étourdissement, essoufflement important ou contractions.\n- Après l'accouchement : reprise **progressive**, avis médical ; plancher pelvien à surveiller.\n- Voir [[muscu-tension-valsalva]] et [[muscu-femmes-hommes]].",
    "pieges": "- Poursuivre sans avis médical un programme de charges maximales.\n- Culpabiliser une femme qui ralentit ou arrête.",
    "sources": [
      {
        "titre": "Benefits of Resistance Training During Pregnancy for Maternal and Fetal Health: A Brief Overview",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38912201/"
      },
      {
        "titre": "Revue sur la musculation pendant la grossesse (PMC11193983)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11193983"
      },
      {
        "titre": "Revue 2015 sur l'exercice pendant la grossesse (PubMed 26210535)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/26210535/"
      },
      {
        "titre": "Chapitre IntechOpen sur la musculation prénatale et postnatale",
        "url": "https://www.intechopen.com/online-first/85307"
      },
      {
        "titre": "Revue sur la musculation chez la femme enceinte (Quality in Sport)",
        "url": "https://apcz.umk.pl/QS/article/download/58312/41479/176318"
      },
      {
        "titre": "Version complète de la revue de 2024 (Dove Medical Press)",
        "url": "https://dovepress.com/benefits-of-resistance-training-during-pregnancy-for-maternal-and-feta-peer-reviewed-fulltext-article-IJWH"
      }
    ],
    "voirAussi": [
      "muscu-tension-valsalva",
      "muscu-femmes-hommes"
    ]
  },
  {
    "id": "muscu-jeunes",
    "dossier": "muscu",
    "theme": "profils",
    "titre": "Musculation pour les enfants et adolescents : sûre si bien encadrée (orientation)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo",
      "natation"
    ],
    "motsCles": [
      "enfants",
      "adolescents",
      "jeunes",
      "mineurs",
      "croissance",
      "cartilage de croissance",
      "musculation à 14 ans",
      "supervision",
      "technique",
      "ados",
      "jeune sportif"
    ],
    "preuve": "etabli",
    "maj": "2026-12-05",
    "essentiel": "- Une musculation **bien conçue et supervisée** est **relativement sûre** pour les enfants et adolescents, et elle apporte des bénéfices de force et de santé. Ce n'est **pas** « mauvais pour la croissance ».\n- Les accidents des anciennes études venaient de **mauvaise supervision, charges inadaptées, technique ou matériel**.\n- Il n'y a **pas d'âge minimum** à condition que l'exercice soit adapté.",
    "recherche": "*(Résumés lus ; les positions de référence datent de 2009 à 2014 ; je n'ai pas vérifié si une version plus récente existe.)*\n- Consensus international 2014 (*BJSM*) : adaptation de la position britannique sur la musculation des jeunes.\n- NSCA (mise à jour de 2009) : un programme bien conçu et supervisé est **relativement sûr** ; les blessures étaient liées à des programmes mal gérés ; beaucoup de bénéfices des adultes sont accessibles aux enfants et adolescents.\n- Société canadienne de physiologie de l'exercice : **pas d'âge minimum** si l'entraînement est adapté.\n- Revues sur les blessures : les fractures de la plaque de croissance sont attribuées à un **mauvais usage du matériel**, un **poids inadapté**, une **mauvaise technique** ou un **manque de supervision**.\n- Prudence médicale : l'Académie américaine de pédiatrie déconseille la musculation en cas de **cardiomyopathie** (surtout hypertrophique).\n- Repère d'une revue : débuter à **1 à 2 séries par exercice, 6 à 15 répétitions**.",
    "regles": "- Pour un mineur : **supervision d'un adulte qualifié**, **technique avant charge**, **pas de test de maximum**, séries de 6 à 15 répétitions, progression lente.\n- **Avis médical** en cas de maladie cardiaque ou de symptômes à l'effort.\n- Pas de **compléments** (créatine, brûleurs, stéroïdes) pour les mineurs ; voir [[muscu-steroides]].\n- Surveiller l'**énergie suffisante** et la fatigue ([[energie-reds]]).",
    "pieges": "- Dire que la musculation « arrête la croissance » : non démontré.\n- Faire soulever des charges maximales à un adolescent.",
    "sources": [
      {
        "titre": "Position statement on youth resistance training: the 2014 International Consensus",
        "url": "https://pubmed.ncbi.nlm.nih.gov/24055781/"
      },
      {
        "titre": "Youth resistance training: updated position statement paper from the National Strength and Conditioning Association",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19620931/"
      },
      {
        "titre": "Strength training in children and adolescents: raising the bar for young athletes?",
        "url": "https://pubmed.ncbi.nlm.nih.gov/23015875/"
      },
      {
        "titre": "Resistance training among young athletes: safety, efficacy and injury prevention effects",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19945973/"
      },
      {
        "titre": "Position de la Société canadienne de physiologie de l'exercice sur la musculation des jeunes",
        "url": "https://sfu.ca/~ryand/kin343/CSEPKids.pdf"
      },
      {
        "titre": "Revue sur la musculation chez les jeunes (PMC3445252)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3445252"
      }
    ],
    "voirAussi": [
      "muscu-steroides",
      "energie-reds"
    ]
  },
  {
    "id": "muscu-maison-elastiques",
    "dossier": "muscu",
    "theme": "force",
    "titre": "S'entraîner à la maison : pompes, tractions, élastiques et charges légères",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "calisthénie",
      "pompes",
      "tractions",
      "élastiques",
      "bandes élastiques",
      "entraînement à la maison",
      "sans matériel",
      "tubes",
      "résistance variable",
      "salle de sport"
    ],
    "preuve": "pratique",
    "maj": "2026-12-05",
    "essentiel": "- Il n'y a **pas de bonne comparaison directe** entre poids du corps et haltères dans les sources trouvées : la réponse repose sur des données indirectes et du bon sens.\n- Les **élastiques** donnent des gains de **force similaires** aux charges classiques, d'après les méta-analyses sur la force. Les données sur la **masse** manquent.\n- Pour qu'un exercice au poids du corps fasse grossir, il doit être **assez dur** : s'il passe les 30 répétitions faciles, il faut le rendre plus difficile (variante, une seule jambe, tempo, charge).",
    "recherche": "*(Résumés lus ; aucune méta-analyse « poids du corps contre haltères » n'a été trouvée : les pages grand public rencontrées ne sont pas des sources.)*\n- Une méta-analyse de 2019 (8 études) : l'entraînement élastique n'est pas supérieur ni inférieur à l'entraînement conventionnel pour la force des bras et des jambes.\n- Une revue sur les personnes âgées trouve de grands effets de l'élastique contre l'absence d'entraînement.\n- Un essai de 24 semaines chez des novices : élastiques + poids libres combinés progressent comme les poids libres seuls pour la force et la puissance.\n- Une méta-analyse de 2022 chez des personnes en surpoids compare poids du corps, élastiques et poids libres ; résultats comparatifs non lus.\n- Une méta-analyse de 2026 sur la résistance variable est signalée sans résultats lus.\n- La méta-analyse sur machines et poids libres ([[muscu-equipement-unilateral]]) rappelle que l'**intensité et la proximité de l'échec** comptent plus que l'outil.\n- ACSM 2026 : cité par la presse comme acceptant le poids du corps comme forme de musculation ; à vérifier dans le texte original.",
    "regles": "- Sans matériel : pompes, tractions ou rowing inversé, squats à une jambe, fentes, ponts fessiers, gainage ; **augmenter la difficulté** avant d'augmenter les répétitions au-delà de 20 à 30.\n- Avec élastiques : choisir une bande qui rend la série **proche de l'échec** en 8 à 20 répétitions.\n- Rester proche de l'échec et progresser (voir [[muscu-charge-repetitions]]).\n- Débutant : aucun besoin de salle pour commencer.",
    "pieges": "- Dire que le poids du corps « ne construit pas de muscle ».\n- Faire 50 pompes faciles et croire que c'est une séance de masse.",
    "sources": [
      {
        "titre": "Effects of Different Resistance Exercise Forms on Body Composition and Muscle Strength in Overweight and/or Obese Individuals: A Systematic Review and Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8895240/"
      },
      {
        "titre": "Méta-analyse sur l'entraînement élastique et conventionnel, force (SAGE Open Medicine, 2019)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6383082"
      },
      {
        "titre": "Elastic resistance training to increase muscle strength in elderly: a systematic review with meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/23562413/"
      },
      {
        "titre": "The Effects of 24 weeks of Resistance Training with Simultaneous Elastic and Free Weight Loading on Muscular Performance of Novice Lifters",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3588619/"
      },
      {
        "titre": "Méta-analyse sur la résistance variable et les poids libres (PubMed 41460711)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/41460711/"
      },
      {
        "titre": "Machines et poids libres : méta-analyse (utile pour l'intensité et l'outil)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10426227/"
      }
    ],
    "voirAussi": [
      "muscu-equipement-unilateral",
      "muscu-charge-repetitions"
    ]
  },
  {
    "id": "muscu-masse-seche-recomposition",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Prise de masse, sèche et recomposition corporelle : surplus, déficit, vitesse",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "prise de masse",
      "bulk",
      "sèche",
      "perte de graisse",
      "déficit calorique",
      "surplus calorique",
      "recomposition",
      "garder le muscle en sèche",
      "concours physique",
      "culturisme"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- **Prise de masse** : un **petit surplus** suffit. Un gros surplus augmente surtout la **graisse**, pas plus le muscle.\n- **Sèche** : une perte **lente** (environ **0,5 à 1 % du poids par semaine**), des **protéines élevées** et la **musculation continuée** aident à garder le muscle.\n- **Recomposition** (perdre du gras et gagner du muscle en même temps) est **possible** surtout pour les débutants, les personnes qui reprennent et celles avec beaucoup de masse grasse ; plus lente chez les entraînés.",
    "recherche": "*(Résumés lus ; la plupart des données viennent de petits essais et de revues narratives.)*\n- Slater et coll. (2019, revue) : on ne sait pas si un surplus est **nécessaire** pour maximiser l'hypertrophie ; un surplus trop grand donne un gain de graisse inutile ; dans des données de suralimentation, environ **2 kg de graisse** pour 1 kg de masse maigre sur 100 jours, avec grande variation individuelle.\n- Essai de 2023 (21 sujets, 8 semaines) : à maintien, +5 % et +15 %, une prise de poids plus rapide augmente surtout la **graisse**, pas l'hypertrophie ni la force.\n- Revue sur les sportifs de force en sèche : viser **0,5 à 1 % du poids de perte par semaine**; une perte plus rapide (1,4 % contre 0,7 %) a perdu plus de graisse dans un essai mais le déficit pèse sur la récupération.\n- Protéines en déficit : viser environ **1,6 à 2,2 g/kg** et plus haut en sèche sévère ; la musculation est le principal signal pour **garder le muscle**.\n- Revue sur la recomposition (2020) : possible chez des sujets entraînés avec musculation et alimentation adaptée, avec des gains plus petits que chez les débutants ; un essai de 2026 la montre avec un déficit modéré ou un maintien riche en protéines (2,5 g/kg).",
    "regles": "- Prise de masse : **surplus modeste** (de l'ordre de quelques centaines de kcal) et gain de poids **lent** ; ne pas pousser un « bulk » sale.\n- Sèche : déficit **modéré**, protéines hautes, **pas de séances supprimées**, arrêt si fatigue, blessure ou troubles de l'alimentation → voir [[energie-reds]].\n- Renvoyer vers un **professionnel** pour tout régime strict, adolescent ou antécédent de trouble alimentaire ; le coach ne prescrit pas de régime.\n- **Pas de chiffre inventé** : utiliser le poids et les objectifs saisis.",
    "pieges": "- Sèche trop rapide : perte de muscle, fatigue, blessures.\n- « Manger tout ce qui bouge » pour prendre du muscle.",
    "sources": [
      {
        "titre": "Is an Energy Surplus Required to Maximize Skeletal Muscle Hypertrophy Associated With Resistance Training (Slater et al., 2019)",
        "url": "https://www.frontiersin.org/articles/10.3389/fnut.2019.00131/full"
      },
      {
        "titre": "Essai sur la vitesse de prise de poids chez des pratiquants (Sports Medicine – Open, 2023)",
        "url": "https://link.springer.com/article/10.1186/s40798-023-00651-y"
      },
      {
        "titre": "Achieving an Optimal Fat Loss Phase in Resistance-Trained Athletes: A Narrative Review",
        "url": "https://mdpi.com/1276998"
      },
      {
        "titre": "Revue sur la sèche et la protection du muscle (PMC4422265)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4422265"
      },
      {
        "titre": "Revue sur la perte de graisse des athlètes de force (J Int Soc Sports Nutr, 2014)",
        "url": "https://link.springer.com/article/10.1186/1550-2783-11-20"
      },
      {
        "titre": "Body Recomposition: Can Trained Individuals Build Muscle and Lose Fat at the Same Time?",
        "url": "https://aminer.org/pub/5ff682a1d4150a363cba821a/body-recomposition-can-trained-individuals-build-muscle-and-lose-fat-at-the"
      },
      {
        "titre": "Essai 2026 sur la recomposition (Eur J Appl Physiol)",
        "url": "https://link.springer.com/article/10.1007/s00421-026-06209-6"
      }
    ],
    "voirAussi": [
      "energie-reds"
    ]
  },
  {
    "id": "muscu-moment-journee",
    "dossier": "muscu",
    "theme": "planification",
    "titre": "Musculation le matin ou le soir : l'heure influence-t-elle les gains ?",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "matin",
      "soir",
      "heure d'entraînement",
      "moment de la journée",
      "rythme circadien",
      "testostérone",
      "cortisol",
      "après-midi",
      "séance du matin",
      "séance du soir",
      "horaire"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- **L'heure de la séance change peu les gains** de masse et de force. Le meilleur moment est celui qu'on **tient le plus régulièrement**.\n- La **performance** dans la séance est souvent un peu meilleure en **fin de journée** (force, puissance), mais cela ne veut pas dire que l'on progresse plus vite.\n- Une étude longue suggère un petit avantage du soir, non confirmé.",
    "recherche": "*(Résumés lus ; essais petits et courts, surtout chez des hommes.)*\n- Une étude de 10 semaines : pas de différence de gain de masse entre matin et après-midi ; une étude de 11 semaines chez des hommes non entraînés : même résultat, même si certains signaux cellulaires peuvent dépendre de l'heure.\n- Un essai de 24 semaines en force + endurance : de la 13e à la 24e semaine, les groupes du soir ont pris plus de muscle ; les auteurs notent que l'effet de l'heure n'apparaît qu'après 12 semaines.\n- Une étude d'une séance : le soir augmente certains marqueurs du potentiel d'hypertrophie, mais ce sont des marqueurs aigus, **pas des gains mesurés**.\n- Chez des hommes entraînés, la force, la puissance et l'endurance à plus de 25 % du 1RM sont peu influencées par l'heure, sauf exceptions.\n- Une méta-analyse indique que les **gains de force sont similaires** quelle que soit l'heure ; la force mesurée est plus élevée le soir.",
    "regles": "- Dire à l'utilisateur de **choisir l'heure qui lui convient** et de la garder stable.\n- Si la séance est tôt : **échauffement un peu plus long** et repas léger avant si possible.\n- Séance tard le soir qui gêne le sommeil : préférer un autre créneau ([[sommeil]]).",
    "pieges": "- Croire que s'entraîner le matin « brûle plus » ou que le soir « fait mieux grossir ».\n- Changer d'horaire sans cesse.",
    "sources": [
      {
        "titre": "Morphological, molecular and hormonal adaptations to early morning versus afternoon resistance training",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29283292/"
      },
      {
        "titre": "Étude de l'heure d'entraînement et des gains (PubMed 27863207)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/27863207/"
      },
      {
        "titre": "Étude sur le moment de la séance (PubMed 19910830)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19910830/"
      },
      {
        "titre": "The Differential Hormonal Milieu of Morning versus Evening May Have an Impact on Muscle Hypertrophic Potential",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5008805/"
      },
      {
        "titre": "Interactions of cortisol, testosterone, and resistance training: influence of circadian rhythms",
        "url": "https://pubmed.ncbi.nlm.nih.gov/20560706/"
      },
      {
        "titre": "Méta-analyse sur l'heure de la séance et la force (PubMed 40621663)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40621663/"
      }
    ],
    "voirAussi": [
      "sommeil"
    ]
  },
  {
    "id": "muscu-motivation-regularite",
    "dossier": "muscu",
    "theme": "mental",
    "titre": "Motivation et régularité : comment tenir un programme sur la durée",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "motivation",
      "régularité",
      "discipline",
      "abandon",
      "flemme",
      "tenir dans la durée",
      "habitude",
      "objectifs",
      "suivi",
      "plaisir",
      "séance sautée",
      "reprendre l'habitude"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Ce qui fait **durer** : une motivation **personnelle** (plaisir, sentiment de progresser, valeurs) plutôt que seulement la pression ou l'apparence.\n- Des **plans précis** (« quand, où, quoi »), le **suivi de ses progrès** et des **objectifs** clairs améliorent la pratique, d'après des méta-analyses sur l'activité physique en général.\n- Il n'y a **pas de chiffre fiable** sur l'abandon en musculation : peu de monde en fait, mais on sait mal pourquoi on arrête.",
    "recherche": "*(Résumés lus ; la plupart des études portent sur l'activité physique en général, pas sur la musculation seule. Aucune méta-analyse sur la formation d'habitude n'a été trouvée.)*\n- Teixeira et coll. (2012, revue de 66 études) : les formes de motivation **autonomes** sont liées à la pratique ; la motivation **intrinsèque** (plaisir) prédit mieux la **tenue à long terme**, tandis qu'une motivation « identifiée » (« c'est important pour moi ») prédit plus l'**adoption** au départ. Études surtout descriptives.\n- Revue de 2018 : quand les besoins psychologiques de base sont **frustrés**, la motivation tombe, ce qui est lié à l'abandon.\n- Rhodes et coll. (2017, *BJSM*) : **peu de gens** font de la musculation ; la revue liste les facteurs liés à la participation.\n- Méta-analyse de 2018 sur les **intentions d'implémentation** (« je ferai X à tel moment ») : efficaces pour augmenter l'activité physique chez l'adulte ; une autre (2022) va dans le même sens chez des patients avec maladies chroniques.\n- Harkin et coll. (2016) : **suivre sa progression** est une stratégie efficace, surtout si on le fait souvent ; une méta-analyse de 2016 : les programmes d'objectifs **multi-composants** (objectif + retour d'information + stratégies) sont efficaces. Une méta-revue note qu'**aucune technique** n'est constamment liée à de meilleurs résultats.\n- Un essai de 2014 : un entraînement à **intensité choisie** par la personne maintient le plaisir et l'intention de continuer, même avec moins de temps d'exercice ; le plaisir augmente avec la compétence acquise.\n- Une revue d'adhésion chez des personnes sarcopéniques donne un taux d'environ 85 %, mais la mesure de l'adhésion est **mal définie** selon les études.",
    "regles": "- Fixer **un plan minimal tenable** (2 séances, jours et heures choisis) plutôt qu'un programme parfait ; voir [[muscu-dose-minimale-acsm]].\n- Proposer un **suivi simple** (carnet de séances, séries et charges notées dans l'application) et **célébrer les progrès concrets**, pas seulement le poids ou le miroir.\n- Après une séance sautée ou une semaine ratée : **reprendre sans rattraper** ; ne pas culpabiliser ; reprendre avec une séance plus courte ([[muscu-desentrainement-memoire]]).\n- Aider à **choisir des exercices qu'il aime** et une part de **liberté** dans la séance.\n- Perte d'envie durable, tristesse, fatigue marquée : penser **surentraînement** ([[surentrainement-fatigue]]) ou **santé mentale** ; encourager à parler à un professionnel si besoin. Le coach n'est pas thérapeute.",
    "pieges": "- Promettre qu'un « truc de motivation » marche pour tout le monde : les preuves sont mitigées.\n- Fixer un objectif trop dur qui décourage au premier écart.\n- Se fier uniquement à la « discipline » : l'environnement et le plaisir comptent.",
    "sources": [
      {
        "titre": "Exercise, physical activity, and self-determination theory: a systematic review (Teixeira et al., 2012)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/22726453/"
      },
      {
        "titre": "Can Interpersonal Behavior Influence the Persistence and Adherence to Physical Exercise Practice in Adults? A Systematic Review",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6232376/"
      },
      {
        "titre": "Factors associated with participation in resistance training: a systematic review",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28404558/"
      },
      {
        "titre": "Impact of implementation intentions on physical activity practice in adults: A systematic review and meta-analysis of randomized clinical trials",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6235272/"
      },
      {
        "titre": "Making Specific Plan Improves Physical Activity and Healthy Eating for Community-Dwelling Patients With Chronic Conditions: A Systematic Review and Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9160833/"
      },
      {
        "titre": "How can interventions increase motivation for physical activity? A systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29385950/"
      },
      {
        "titre": "Harkin et coll. : le suivi de la progression comme stratégie d'autorégulation (Psychological Bulletin, 2016)",
        "url": "https://eprints.whiterose.ac.uk/id/eprint/87431/1/bul%20harkin%20raw%20final.pdf"
      },
      {
        "titre": "High-intensity compared to moderate-intensity training for exercise initiation, enjoyment, adherence, and intentions: an intervention study",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4129110/"
      }
    ],
    "voirAussi": [
      "muscu-dose-minimale-acsm",
      "muscu-desentrainement-memoire",
      "surentrainement-fatigue"
    ]
  },
  {
    "id": "muscu-os-densite",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Musculation et os : densité osseuse, ostéoporose, après la ménopause (orientation)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo",
      "natation"
    ],
    "motsCles": [
      "densité osseuse",
      "ostéoporose",
      "ostéopénie",
      "ménopause",
      "os",
      "impact",
      "charges lourdes",
      "hanche",
      "colonne",
      "fracture",
      "calcium"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- La musculation **aide à maintenir ou améliorer la densité osseuse**, surtout après la ménopause, aux endroits sollicités (colonne, hanche).\n- La **meilleure intensité** fait débat (moyenne ou élevée) ; la **régularité** (environ 3 fois par semaine) compte.\n- Avant la ménopause, les études favorisent surtout une **combinaison d'impacts et de charges lourdes**.\n- Pour **vélo et natation** (sports sans impact), la musculation est un **complément utile** pour les os.",
    "recherche": "*(Résumés lus ; hétérogénéité et biais de publication signalés dans plusieurs méta-analyses.)*\n- Méta-analyse de 2025 (femmes ménopausées) : la musculation améliore la densité de la colonne, du col du fémur et de la hanche totale ; **≥ 70 % du 1RM** a un effet significatif sur le col du fémur et la hanche ; régime conseillé : haute intensité, **3 fois par semaine**, durée longue.\n- Une méta-analyse en réseau conclut au contraire qu'une **intensité modérée** était supérieure pour colonne et col fémoral, 3 jours par semaine ; les auteurs réclament de meilleures études.\n- Méta-analyse plus ancienne sur la musculation progressive de haute intensité : petit gain de densité de la colonne (0,006 g/cm²).\n- Revue de 2015 (24 essais) : programmes combinés (musculation et impacts) efficaces au col du fémur et à la colonne.\n- Méta-analyse de 2010 (femmes non ménopausées) : programmes combinant **impacts variés** et charges élevées efficaces pour la hanche et la colonne.\n- Méta-analyse 2021 (ostéoporose/ostéopénie) : effet robuste seulement à la colonne lombaire.",
    "regles": "- Proposer **2 à 3 séances par semaine** avec squats, soulevés de terre ou presse, poussées et tirages, **progression lente**.\n- Si **ostéoporose connue ou fracture récente** : **avis médical** avant de charger lourd ; éviter les flexions de dos fortement chargées ; privilégier le suivi par un kinésithérapeute.\n- Rappeler qu'**alimentation (calcium, vitamine D, protéines)** et **suivi médical** comptent : le coach ne prescrit pas de complément.\n- Voir aussi [[velo-densite-osseuse]].",
    "pieges": "- Promettre que la musculation « guérit » l'ostéoporose.\n- Trop vite trop lourd chez une personne fragile.",
    "sources": [
      {
        "titre": "Méta-analyse 2025 sur la musculation et la densité osseuse chez les femmes ménopausées (J Orthop Surg Res)",
        "url": "https://link.springer.com/article/10.1186/s13018-025-05890-1"
      },
      {
        "titre": "Étude sur la musculation et la densité osseuse (PubMed 40420105)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40420105/"
      },
      {
        "titre": "Impact of high-load resistance training on bone mineral density in osteoporosis and osteopenia: a meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33851269/"
      },
      {
        "titre": "Effects of different impact exercise modalities on bone mineral density in premenopausal women: a meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/20013013/"
      },
      {
        "titre": "Méta-analyse de la musculation combinée et de la densité osseuse (PubMed 25603795)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/25603795/"
      },
      {
        "titre": "Méta-analyse en réseau sur l'intensité et la densité osseuse (PMC9941565)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9941565"
      }
    ],
    "voirAussi": [
      "velo-densite-osseuse"
    ]
  },
  {
    "id": "muscu-periodisation",
    "dossier": "muscu",
    "theme": "planification",
    "titre": "Musculation : périodisation linéaire, ondulée ou libre, faut-il vraiment planifier ?",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "périodisation",
      "linéaire",
      "ondulée",
      "DUP",
      "mésocycle",
      "progression",
      "plan",
      "planification",
      "bloc",
      "cycle",
      "variation de charge",
      "progressive overload"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- **Planifier** la variation des charges et du volume aide un peu pour la force, mais **les différences entre modèles sont petites**. Linéaire (charge qui monte semaine après semaine) et ondulée (charges qui varient dans la semaine) donnent des résultats proches.\n- Pour la **masse**, aucune différence nette entre les deux. Le plus important reste la **surcharge progressive** : faire un peu plus (charge, répétitions, séries) au fil du temps.\n- Un petit avantage de l'ondulée sur le **1RM** est signalé dans une méta-analyse, mais d'autres ne le voient pas.",
    "recherche": "*(Résumés lus ; la plupart des études sont courtes et chez des débutants ou intermédiaires.)*\n- Méta-analyse de 2015 (17 études, 510 participants) : aucune différence de force entre périodisation linéaire et ondulée, haut ou bas du corps ; durée courte et expérience des sujets sont des facteurs de confusion.\n- Méta-analyse de 2022 (35 études, volume égalisé) : léger avantage de l'**ondulée** sur le 1RM (effet de 0,31) ; pas de différence sur l'hypertrophie (0,05).\n- Méta-analyse de 2017 sur linéaire et ondulée quotidienne : effets sur la masse **probablement similaires**.\n- Une mini-revue (2019) estime que les deux modèles sont équivalents pour la masse, mais **seulement pour des sujets non entraînés**.\n- Peu de données sur les sportifs très entraînés et les adolescents.",
    "regles": "- Pour un débutant ou intermédiaire : **une progression simple** (ajouter 1 répétition ou 1 à 2,5 kg quand les répétitions cibles sont atteintes).\n- Varier la zone de répétitions dans la semaine (une séance lourde, une plus légère) est **un bon choix**, pas une obligation.\n- Prévoir **une semaine plus légère** si la fatigue s'accumule : voir [[musculation-bases]] et [[periodisation]].\n- Garder un carnet de séances : c'est l'outil de planification le plus utile.",
    "pieges": "- Changer de programme toutes les 2 semaines « pour surprendre le muscle ».\n- Croire qu'un modèle fait gagner des mois : l'écart est faible.",
    "sources": [
      {
        "titre": "Méta-analyse 2015 sur périodisation linéaire et ondulée (PubMed 25268290)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/25268290/"
      },
      {
        "titre": "Méta-analyse 2022 sur linéaire et ondulée à volume égal (PubMed 35044672)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/35044672/"
      },
      {
        "titre": "Effects of linear and daily undulating periodized resistance training programs on measures of muscle hypertrophy: a systematic review and meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5571788/"
      },
      {
        "titre": "Périodisation et force : méta-analyse (Sports Medicine, 2021)",
        "url": "https://link.springer.com/10.1007/s40279-021-01636-1"
      },
      {
        "titre": "Periodized Resistance Training for Enhancing Skeletal Muscle Hypertrophy and Strength: A Mini-Review",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6351492/"
      }
    ],
    "voirAussi": [
      "musculation-bases",
      "periodisation"
    ]
  },
  {
    "id": "muscu-proteines-quantite",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Musculation : quelle quantité de protéines viser par kilo de poids pour la masse maigre",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "1",
      "6 g/kg",
      "2",
      "2 g/kg",
      "apport quotidien",
      "masse maigre",
      "gains de muscle",
      "whey",
      "déficit calorique",
      "sèche",
      "plafond",
      "musculation"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Avec de la musculation, les gains de masse maigre plafonnent **vers 1,6 g de protéines par kg de poids et par jour** en moyenne ; la limite haute plausible tourne autour de **2,2 g/kg**. Au-delà, pas de gain supplémentaire démontré.\n- Chez les **plus de 65 ans**, les meilleurs effets sont plutôt entre **1,2 et 1,6 g/kg** dans une méta-analyse.\n- En **déficit calorique** (sèche), viser **plus haut** (environ 2 à 2,4 g/kg) protège mieux le muscle.",
    "recherche": "*(Résumés lus ; seuils moyens issus de méta-analyses, avec une grande variation individuelle.)*\n- **Morton et coll. (2018, *BJSM*)** : 49 études, 1 863 participants ; la supplémentation protéique donne un petit gain de masse maigre de 0,30 kg ; au-delà d'un apport total de **1,62 g/kg/jour**, plus de protéines ne donne pas de gain de masse maigre supplémentaire. L'intervalle de confiance monte à **2,2 g/kg**.\n- Méta-analyse de 2022 (74 essais) : l'effet sur la masse maigre est significatif chez les 65 ans et plus avec 1,2 à 1,59 g/kg/jour et chez les plus jeunes avec **1,6 g/kg/jour ou plus** ; les gains supplémentaires sont **petits**.\n- En restriction calorique, une revue note qu'un déficit de 40 % avec 2,4 g/kg a conservé plus de muscle et perdu plus de graisse qu'avec 1,2 g/kg (étude de 4 semaines) ; les comparaisons haut/bas chez les athlètes restent limitées.\n- Revue de sportifs de force en déficit : fourchette de 1,2 à 2,2 g/kg pour des athlètes à l'équilibre énergétique ou au-dessus ; une revue de 2013 donnait 2,3 à 3,1 g/kg de masse maigre en restriction (chiffres élevés, issus de sportifs de physique).",
    "regles": "- Repère de base pour un pratiquant : **1,6 à 2,2 g de protéines par kg de poids**, à ajuster à l'appétit et à la tolérance.\n- Pour un utilisateur qui **perd du poids**, viser le haut de la fourchette ; pour un senior, voir [[muscu-seniors-sarcopenie]].\n- **Pas de calcul inventé** : utiliser le poids saisi dans l'application ; en cas de maladie des reins ou de régime spécial, **orienter vers un médecin ou un diététicien**.\n- Voir aussi [[proteines-cafeine]].",
    "pieges": "- Surcharger en poudre alors que l'alimentation suffit.\n- Prétendre qu'« au-delà de 1,6 g/kg c'est inutile pour tout le monde » : c'est une moyenne.",
    "sources": [
      {
        "titre": "A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults (Morton et al., BJSM 2018)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/28698222/"
      },
      {
        "titre": "Méta-analyse sur les protéines et la masse musculaire (PMC5867436)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/"
      },
      {
        "titre": "Systematic review and meta-analysis of protein intake to support muscle mass and function in healthy adults",
        "url": "https://pubmed.ncbi.nlm.nih.gov/35187864/"
      },
      {
        "titre": "Revue sur la perte de graisse chez les athlètes de force (Achieving an Optimal Fat Loss Phase in Resistance-Trained Athletes)",
        "url": "https://mdpi.com/1276998"
      },
      {
        "titre": "Revue sur l'apport protéique en restriction énergétique (PMC4422265)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4422265"
      },
      {
        "titre": "Étude des protéines sur la masse maigre (PMC8978023)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8978023"
      }
    ],
    "voirAussi": [
      "muscu-seniors-sarcopenie",
      "proteines-cafeine"
    ]
  },
  {
    "id": "muscu-proteines-repartition-timing",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Protéines : répartition sur la journée, « fenêtre anabolique » et moment autour de la séance",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "fenêtre anabolique",
      "après la séance",
      "répartition",
      "repas",
      "petit-déjeuner",
      "avant la séance",
      "20 grammes",
      "shaker",
      "timing",
      "le soir",
      "caséine"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- Ce qui compte le plus : le **total de protéines sur la journée**. Le **moment** autour de la séance a un effet **petit ou nul** sur la masse et la force à long terme.\n- Répartir ses protéines sur **plusieurs repas** est raisonnable et peut apporter un **petit bonus**, mais les revues jugent la preuve limitée.\n- Le plafond de « 20 à 25 g par repas » est **mal étayé** : ce n'est pas un mur.",
    "recherche": "*(Résumés lus ; peu d'essais longs avec de vraies mesures de muscle.)*\n- Schoenfeld, Aragon et Krieger (2013, méta-analyse du moment) : une fois les facteurs de confusion contrôlés (notamment le **total de protéines**), **aucune différence** pour la force et l'hypertrophie ; l'analyse simple montrait un petit effet sur la masse.\n- Réseau de méta-analyses (2023-2024, 116 essais) : le **moment avant/après l'entraînement** et la **nuit** apparaissent comme des moments favorables ; il manque des essais directs.\n- Méta-analyse de la whey avant l'exercice (2025) : 20 à 40 g semblent augmenter la synthèse des protéines musculaires à **court terme** ; cela ne prouve pas plus de masse à long terme.\n- Répartition : une revue systématique de 15 études (2021) trouve **3 études sur 7** associant une répartition égale à plus de masse ; une autre conclut à une association mais pas assez de preuves sur la force ; un essai chez 26 hommes (petit) favorise un petit-déjeuner riche en protéines.\n- Schoenfeld et Aragon (2018, revue narrative) : le seuil de 20 à 25 g par repas est **mal soutenu**.",
    "regles": "- Dire d'abord : **atteindre le total quotidien** ([[muscu-proteines-quantite]]).\n- Proposer **3 à 5 repas** avec une source de protéines, sans courir au shaker dans les 30 minutes.\n- Après la séance, manger **dans les 2 à 3 heures** suffit pour la plupart.\n- Séance à jeun le matin : un repas protéiné **peu après** est une bonne idée.",
    "pieges": "- Acheter des produits « anabolisants » pour une fenêtre de 30 minutes.\n- Manger tout le soir et presque rien le matin.",
    "sources": [
      {
        "titre": "The effect of protein timing on muscle strength and hypertrophy: a meta-analysis (Schoenfeld et al., 2013)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/24299050/"
      },
      {
        "titre": "How much protein can the body use in a single meal for muscle-building? Implications for daily protein distribution",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29497353/"
      },
      {
        "titre": "Protein Distribution and Muscle-Related Outcomes: Does the Evidence Support the Concept?",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7285146/"
      },
      {
        "titre": "Revue systématique sur la répartition des protéines et la masse musculaire (PubMed 33550490)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/33550490"
      },
      {
        "titre": "Revue systématique de 15 études (Eur J Nutr, 2021)",
        "url": "https://link.springer.com/article/10.1007/s00394-021-02487-2"
      },
      {
        "titre": "Méta-analyse en réseau sur le moment de la prise de protéines (PubMed 38039960)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38039960/"
      }
    ],
    "voirAussi": [
      "muscu-proteines-quantite"
    ]
  },
  {
    "id": "muscu-proteines-vegetales",
    "dossier": "muscu",
    "theme": "nutrition",
    "titre": "Protéines végétales ou animales pour le muscle : y a-t-il une différence ?",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "végétarien",
      "végan",
      "soja",
      "pois",
      "whey",
      "sans viande",
      "lentilles",
      "source",
      "leucine",
      "origine animale",
      "origine végétale"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Pour la **force**, protéines végétales et animales donnent des résultats **semblables**. Pour la **masse**, l'avantage de l'animal est **petit** et ne se voit pas dans toutes les analyses.\n- Le **soja** donne des résultats proches de la whey ; les autres sources végétales (pois, riz…) sont **moins étudiées**.\n- Avec un **apport total suffisant** et des sources variées, on peut très bien progresser sans viande.",
    "recherche": "*(Résumés lus ; la plupart des essais utilisent le soja comme protéine végétale.)*\n- Méta-analyse de 2025 : la protéine végétale est associée à une masse musculaire un peu plus basse que l'animale (SMD de -0,20), surtout chez les jeunes ; pas de différence pour la force (14 essais) ; pas de différence entre soja et lait pour la masse.\n- Méta-analyse de 2021 (Lim et coll.) : la source ne change ni la masse maigre absolue ni la force ; un avantage de l'animal sur le pourcentage de masse maigre.\n- Méta-analyse de 2018 sur soja et whey en musculation : gains similaires de force et de masse, mais seulement 9 études et 266 personnes.\n- Un essai de 2025 : un mélange soja-pois comparable à la whey chez de jeunes hommes.\n- Aucun essai dans l'analyse de 2025 ne mesurait la sarcopénie comme critère.",
    "regles": "- Pour un végétarien ou végan : viser le **haut de la fourchette** de protéines ([[muscu-proteines-quantite]]), **varier** (soja, légumineuses, céréales, noix) et répartir sur la journée.\n- Une poudre **soja ou mélange pois-riz** est une option commode.\n- Ne pas alarmer : la différence est **petite**.\n- Carences possibles (B12, fer, etc.) : renvoyer vers un professionnel de santé ; le coach ne fait pas de régime.",
    "pieges": "- Se contenter de 0,8 g/kg en végétal en pensant que « ça pousse pareil ».\n- Dire que le soja a des effets hormonaux problématiques : ce n'est pas le sujet de ces études.",
    "sources": [
      {
        "titre": "Effect of Plant Versus Animal Protein on Muscle Mass, Strength, Physical Performance, and Sarcopenia: A Systematic Review and Meta-analysis of Randomized Controlled Trials",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12166177/"
      },
      {
        "titre": "Animal Protein versus Plant Protein in Supporting Lean Mass and Muscle Strength: A Systematic Review and Meta-Analysis of Randomized Controlled Trials",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7926405/"
      },
      {
        "titre": "Méta-analyse du soja et de la whey en musculation (PubMed 29722584)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29722584/"
      },
      {
        "titre": "Méta-analyse protéines végétales et animales (PubMed 39813010)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/39813010/"
      },
      {
        "titre": "Étude sur les protéines végétales et la masse musculaire (PMC12130401)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12130401/"
      },
      {
        "titre": "Essai 2025 sur un mélange végétal et la whey (J Int Soc Sports Nutr)",
        "url": "https://tandfonline.com/doi/full/10.1080/15502783.2025.2568047"
      }
    ],
    "voirAussi": [
      "muscu-proteines-quantite"
    ]
  },
  {
    "id": "muscu-puissance-pliometrie",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Puissance et explosivité : pliométrie, haltérophilie, sauts avec charge",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "puissance",
      "explosivité",
      "pliométrie",
      "sauts",
      "haltérophilie",
      "épaulé",
      "power clean",
      "jump squat",
      "squat sauté",
      "détente verticale",
      "vitesse",
      "charge optimale"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- La **pliométrie** (sauts, bonds) et l'**haltérophilie** (épaulé, arraché) améliorent saut, vitesse et puissance. Les deux fonctionnent, avec peu de différences nettes entre elles.\n- La **charge qui donne le plus de puissance dépend de l'exercice** : légère pour un squat sauté, plus lourde pour un épaulé, moyenne pour un squat.\n- Ce sont des exercices **techniques et traumatisants** : progression lente, volume prudent.",
    "recherche": "*(Résumés lus ; aucune courbe dose-réponse précise pour le sprint trouvée.)*\n- Soriano et coll. (2015, méta-analyse) : charge optimale pour la puissance : **≤ 30 % du 1RM** pour le squat sauté ; **≥ 70 %** pour l'épaulé ; **30 à 70 %** pour le squat.\n- Morris et coll. (2021, 16 études, 427 personnes) : l'haltérophilie fait progresser la **charge soulevée** et le **saut** davantage que la musculation classique ; haltérophilie et pliométrie donnent des progrès similaires en force, puissance et vitesse.\n- Une méta-analyse sur le saut vertical (56 études) décrit des tendances dose-réponse, détails non lus ; une autre sur la pliométrie et la force conclut qu'elle améliore la force dans certains contextes.\n- Une revue de revues (Kons et coll.) trouve des effets de **triviaux à grands** de la pliométrie chez des personnes en bonne santé.\n- Chez des basketteurs, la durée du programme, la fréquence et le nombre de séances ne modulent pas l'effet ; les effets sont plus nets chez les plus âgés.",
    "regles": "- **Pliométrie** : commencer par de petits sauts de bonne réception, **2 séances par semaine** au plus, **volume faible** (quelques dizaines de contacts), avant la séance de force et **jamais sur jambes épuisées**.\n- **Haltérophilie** : proposer **seulement avec un entraîneur** ; sinon des variantes simples (swing de kettlebell, saut sur box).\n- Pour le **coureur** : voir [[course-force-economie]]. Pour le Hyrox : [[hyrox]].\n- Surfaces amorties, bonnes chaussures, arrêt si douleur au tendon d'Achille ou au genou.",
    "pieges": "- Faire des sauts à haute intensité tous les jours.\n- Croire qu'un seul type d'exercice « donne de la puissance » : charge et vitesse comptent.",
    "sources": [
      {
        "titre": "The optimal load for maximal power production during lower-body resistance exercises: a meta-analysis (Soriano et al., Sports Medicine, 2015)",
        "url": "https://link.springer.com/article/10.1007/s40279-015-0341-8"
      },
      {
        "titre": "Comparaison haltérophilie, pliométrie et musculation classique (Morris et al., Sports Medicine, 2021)",
        "url": "https://link.springer.com/article/10.1007/s40279-021-01627-2"
      },
      {
        "titre": "Determining variables of plyometric training for improving vertical jump height performance: a meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19197203/"
      },
      {
        "titre": "Does plyometric training improve strength performance? A meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/19897415/"
      },
      {
        "titre": "Revue de revues sur la pliométrie (Kons et coll.)",
        "url": "https://link.springer.com/content/pdf/10.1186/s40798-022-00550-8.pdf"
      },
      {
        "titre": "Revue sur l'entraînement pliométrique (Sports Medicine, 2020)",
        "url": "https://link.springer.com/doi/10.1007/s40279-020-01337-1"
      }
    ],
    "voirAussi": [
      "course-force-economie",
      "hyrox"
    ]
  },
  {
    "id": "muscu-reponse-individuelle",
    "dossier": "muscu",
    "theme": "profils",
    "titre": "« Non-répondeurs » : pourquoi certains progressent plus que d'autres avec le même programme",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "non-répondeur",
      "répondeur",
      "variabilité individuelle",
      "génétique",
      "je ne progresse pas",
      "mêmes séances",
      "résultats différents",
      "plateau",
      "bonne réponse",
      "mesure du muscle"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- Deux personnes qui font le **même programme** ne gagnent **pas la même chose** : la variabilité est **réelle**.\n- Les « vrais non-répondeurs » semblent **rares** ; une grande part de la différence vient du **bruit de mesure** et du choix de la **variable** (masse, force, fonction).\n- Quelqu'un qui stagne a souvent un **problème de volume, de régularité, de sommeil ou d'alimentation** avant un problème de « génétique ».",
    "recherche": "*(Résumés lus ; plusieurs sources sont des thèses non relues, signalées dans l'intitulé.)*\n- Revue systématique (2023-2024) : taux de non-répondeurs très variables : **0 à 44 %** pour la force, **0 à 84 %** pour la taille du muscle, **0 à 42 %** pour la performance fonctionnelle.\n- Étude 2026 (PLoS One, hommes âgés, 16 semaines) : **82 %** sont répondeurs « robustes ou excellents », **5 %** mauvais répondeurs : les vrais non-répondeurs sont rares.\n- Frontiers 2025 : une grande partie de la variabilité apparente est du **bruit de mesure** ; proposition de **plan intra-individuel** (un côté contre l'autre) pour isoler les vraies réponses.\n- Thèse de Jyväskylä (2026, non évaluée par des pairs) : aucun non-répondeur universel quand plusieurs variables sont analysées ; ajouter du volume (jusqu'à 63 séries par semaine) n'a pas augmenté la masse chez des sujets entraînés.\n- Thèse de master : 42 % de non-répondeurs en force chez les jeunes contre 29 % chez les plus âgés ; beaucoup d'autres facteurs en jeu.",
    "regles": "- Si l'utilisateur dit « ça ne marche pas pour moi » : **vérifier** régularité, volume, proximité de l'échec, sommeil, protéines, stress **avant** de conclure.\n- **Changer une variable à la fois** et laisser **8 à 12 semaines**.\n- Utiliser les données de l'application (charges, répétitions), pas seulement le miroir.\n- Ne jamais dire « tu es non-répondeur » : c'est rarement vrai.",
    "pieges": "- Comparer ses résultats à ceux d'un ami avec le même programme.\n- Changer de programme tous les mois.",
    "sources": [
      {
        "titre": "Revue sur la variabilité de la réponse à la musculation (Sports Med Health Sci)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12822940"
      },
      {
        "titre": "Heavy resistance exercise training in older men: A responder and inter-individual variability analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/41563970/"
      },
      {
        "titre": "Within-individual design for assessing true individual responses in resistance training-induced muscle hypertrophy",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11825802/"
      },
      {
        "titre": "Frontiers in Sports and Active Living 2025 : variabilité de la réponse",
        "url": "https://frontiersin.org/articles/10.3389/fspor.2025.1517190/full"
      },
      {
        "titre": "Étude sur la réponse individuelle à la musculation (PubMed 38708326)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38708326/"
      },
      {
        "titre": "Thèse de Jyväskylä sur la réponse à la musculation (non évaluée par des pairs)",
        "url": "https://jyx.jyu.fi/bitstreams/e862558e-9d79-40fc-8eb6-4929f2a5eb76/download"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "muscu-sante-longevite",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Musculation et santé générale : mortalité, cœur, durée de vie (association, pas preuve de cause)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "mortalité",
      "longévité",
      "santé",
      "cœur",
      "cancer",
      "musculation et santé",
      "combien de temps par semaine",
      "30 à 60 minutes",
      "cardio et musculation",
      "risque",
      "espérance de vie"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Les études d'observation associent la musculation à **moins de décès de toutes causes** (environ 15 à 20 % de risque en moins). Le bénéfice est **plus grand quand on la combine avec du cardio**.\n- Le **minimum utile** semble faible : environ **30 à 60 minutes par semaine** de renforcement musculaire.\n- Ce sont des **associations** : les personnes qui s'entraînent sont aussi plus actives, mieux suivies… Cela **ne prouve pas** la cause.",
    "recherche": "*(Résumés lus ; études d'observation majoritaires.)*\n- Méta-analyse de 2019 : mortalité toutes causes réduite d'environ **21 %** avec la musculation seule et **40 %** avec musculation et cardio ; une seule cohorte pour les événements coronariens (23 % en moins chez des hommes).\n- Méta-analyse de 2022 (*American Journal of Preventive Medicine*) : **15 %** de mortalité toutes causes en moins, **19 %** pour les causes cardiovasculaires (intervalle de confiance qui touche 1,00), **14 %** pour les cancers.\n- Méta-analyse de cohortes sur les activités de renforcement : réduction maximale (10 à 20 %) vers **30 à 60 minutes par semaine**, courbe en J.\n- Revue des revues (2025) : l'exercice combiné aérobie + musculation réduit le plus la mortalité ; lien suggéré entre musculation et mortalité cardiovasculaire (rapport de risque estimé 0,82).\n- Cohorte de personnes âgées : mortalité toutes causes plus basse avec toute musculation, plus basse encore avec cardio en plus.",
    "regles": "- Pour un sportif d'endurance : rappeler que **1 à 2 séances de force** par semaine sont une bonne **assurance santé** ([[force-pour-endurants]]).\n- Dire « associé à » et non « fait vivre plus longtemps ».\n- Pas de promesse médicale ; maladie connue : **avis médical** avant de changer le programme.",
    "pieges": "- Présenter ces chiffres comme des garanties.\n- Opposer cardio et musculation : la combinaison est la meilleure.",
    "sources": [
      {
        "titre": "The association of resistance training with mortality: A systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31104484/"
      },
      {
        "titre": "Méta-analyse 2022 sur la musculation et la mortalité (PubMed 35599175)",
        "url": "https://www.pubmed.gov/35599175/"
      },
      {
        "titre": "Méta-analyse des activités de renforcement musculaire et mortalité (PubMed 35228201)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/35228201/"
      },
      {
        "titre": "Revue des revues 2025 sur l'exercice et la mortalité (PubMed 40042073)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/40042073/"
      },
      {
        "titre": "Étude sur la musculation et la mortalité (PMC9209691)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9209691"
      },
      {
        "titre": "Étude de cohorte sur la musculation et la mortalité (PMC11147802)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11147802"
      }
    ],
    "voirAussi": [
      "force-pour-endurants"
    ]
  },
  {
    "id": "muscu-seniors-sarcopenie",
    "dossier": "muscu",
    "theme": "profils",
    "titre": "Musculation après 60 ans et sarcopénie : surtout la force et la fonction, la masse suit moins",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "seniors",
      "personnes âgées",
      "sarcopénie",
      "perte de muscle",
      "60 ans",
      "70 ans",
      "force de préhension",
      "équilibre",
      "chute",
      "masse musculaire",
      "fréquence",
      "intensité"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- À tout âge, la musculation **améliore la force et la fonction** (se lever, marcher, porter). Chez la personne sarcopénique, la **force progresse nettement** ; la **masse musculaire** progresse **moins**.\n- Une dose raisonnable : **2 à 3 séances par semaine**, intensité **modérée à élevée** selon la tolérance, sur **plusieurs mois**.\n- L'important est la **régularité** et la **sécurité**, pas la performance.",
    "recherche": "*(Résumés lus ; les doses précises viennent d'analyses sur la force de préhension.)*\n- Méta-analyse de 2021 (14 essais, 561 adultes) : amélioration de la masse grasse, de la force de préhension et de la force d'extension du genou, **mais pas de la masse musculaire** des membres.\n- Méta-régression de 2025 : amélioration de la force de préhension et du test SPPB ; l'indice de masse musculaire n'est pas significativement amélioré ; la **fréquence** et l'**intensité** sont des facteurs significatifs.\n- Méta-analyse en réseau bayésienne sur la préhension : environ **3 séances par semaine, à 49 % du 1RM, pendant 19 semaines** ; plages efficaces : 2 à 5 séances, 30 à 75 % du 1RM, 4 à 24 semaines.\n- Revue de janvier 2026 : amélioration de la force (effet 0,71), de la masse maigre (0,22), de la masse grasse et de la préhension ; dose non vérifiée.\n- Limites : peu d'études, maladies associées fréquentes, qui brouillent les doses.",
    "regles": "- Démarrer **doucement** (charges modérées, 8 à 15 répétitions), **technique d'abord**, progression lente ; ajouter de l'**équilibre** et des mouvements du quotidien (se lever d'une chaise).\n- **Protéines suffisantes** ([[muscu-proteines-quantite]]) et vitamine D selon avis médical.\n- Maladie du cœur, hypertension, douleurs, ostéoporose : **avis médical** ([[muscu-tension-valsalva]], [[muscu-os-densite]]).\n- Voir aussi [[veterans]].",
    "pieges": "- Se limiter à la marche en pensant que ça suffit pour les muscles.\n- Des charges maximales sans suivi.",
    "sources": [
      {
        "titre": "Dose-response effects of resistance training in sarcopenic older adults: systematic review and meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12590801/"
      },
      {
        "titre": "Optimal dose of resistance training to improve handgrip strength in older adults with sarcopenia: a systematic review and Bayesian model-based network meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12263917/"
      },
      {
        "titre": "Optimizing prescription of resistance training for body composition, muscle strength, and physical performance in older adults with sarcopenia: a systematic review and meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12908291/"
      },
      {
        "titre": "Méta-analyse 2021 de la musculation en cas de sarcopénie (PubMed 34763651)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/34763651/"
      },
      {
        "titre": "Revue 2025 sur la musculation et la sarcopénie (Aging Clin Exp Res)",
        "url": "https://link.springer.com/10.1007/s40520-025-03235-w"
      },
      {
        "titre": "Revue 2025 sur la musculation chez les sarcopéniques (BMC Geriatrics)",
        "url": "https://link.springer.com/article/10.1186/s12877-025-06559-4"
      }
    ],
    "voirAussi": [
      "muscu-proteines-quantite",
      "muscu-tension-valsalva",
      "muscu-os-densite",
      "veterans"
    ]
  },
  {
    "id": "muscu-steroides",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Stéroïdes anabolisants (dopage) : ce que montrent les études sur les risques (orientation)",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "stéroïdes",
      "anabolisants",
      "dopage",
      "testostérone",
      "cure",
      "risques cardiaques",
      "cœur",
      "hypogonadisme",
      "produits dopants",
      "androgènes",
      "cure de testostérone"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- L'usage **prolongé** de stéroïdes anabolisants est associé à des **atteintes du cœur** (muscle cardiaque affaibli, artères abîmées), à l'hypertension et à d'autres troubles.\n- Après l'arrêt, un **hypogonadisme** (production naturelle de testostérone basse) peut durer longtemps, parfois sans retour complet.\n- Les données sont **limitées** (séries de cas, petites cohortes) et brouillées par les autres produits souvent associés.\n- Le coach **ne conseille pas, ne dose pas et ne minimise pas** : il **informe** des risques et **oriente vers un médecin**.",
    "recherche": "*(Résumés lus ; aucune donnée de dosage n'est reprise volontairement.)*\n- Revue de 2018 : l'exposition androgénique supraphysiologique prolongée provoque une **toxicité cardiovasculaire**, surtout une **cardiomyopathie** et une **athérosclérose**.\n- Étude de 2017 (*Circulation*, 86 utilisateurs de longue durée) : usage long associé à un **dysfonctionnement du myocarde** et à une athérosclérose coronarienne accélérée.\n- Revues : hypertension, maladie coronarienne précoce, arythmies, événements thromboemboliques, insuffisance cardiaque ; fibrose du myocarde ; dyslipidémie.\n- Réversibilité : débattue ; une revue de 2024 note des changements ventriculaires légers persistants plusieurs années après l'arrêt.\n- Autres inquiétudes : neurotoxicité possible, risque de démence chez des utilisateurs vieillissants ; **confusion** par l'hormone de croissance, l'insuline, les hormones thyroïdiennes, le clenbutérol.",
    "regles": "- Si l'utilisateur en parle : **ne pas faire la morale**, mais **dire que les risques sont sérieux** et qu'il faut **un avis médical** avant toute décision ; proposer un bilan de santé (tension, cœur, bilan sanguin).\n- **Ne jamais** donner de produit, de dose, de cure ou de « protocole de réduction des risques ».\n- En compétition : rappeler le **contrôle antidopage**.\n- Signes d'alerte (douleur thoracique, essoufflement inhabituel, malaise) : **consulter en urgence**.",
    "pieges": "- Minimiser (« tout le monde en prend »).\n- Donner une information qui ressemble à un conseil de cure.",
    "sources": [
      {
        "titre": "Revue 2018 sur les stéroïdes anabolisants et le risque cardiovasculaire (PMC6358207)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6358207"
      },
      {
        "titre": "Étude Circulation 2017 sur des utilisateurs de longue durée (PMC5614517)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5614517"
      },
      {
        "titre": "Androgen abuse and increased cardiac risk",
        "url": "https://pubmed.ncbi.nlm.nih.gov/23211503/"
      },
      {
        "titre": "Anabolic-androgenic steroids and cardiovascular risk",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31478927/"
      },
      {
        "titre": "Anabolic steroids and cardiovascular risk (Sports Medicine, 2012)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/22229259/"
      },
      {
        "titre": "Revue 2020 sur les stéroïdes anabolisants (PMC7444848)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7444848"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "muscu-techniques-intensification",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : drop sets, repos-pause, supersets et autres techniques d'intensification",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "drop set",
      "série dégressive",
      "repos-pause",
      "rest-pause",
      "superset",
      "super série",
      "techniques avancées",
      "intensification",
      "gain de temps",
      "série à l'échec",
      "métabolique"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Les **drop sets** (enchaîner des charges décroissantes sans repos) donnent **la même hypertrophie** que des séries classiques, **en moins de temps**. C'est surtout un outil de **gain de temps**.\n- Les techniques « avancées » en général ne font **pas plus grossir** les pratiquants entraînés que des séries classiques à volume comparable.\n- Les preuves pour le **repos-pause** et les **supersets** sont plus minces que pour les drop sets.",
    "recherche": "*(Résumés lus ; aucun texte intégral lu. Les protocoles varient beaucoup d'une étude à l'autre.)*\n- Une méta-analyse de 2023 (*Sports Medicine – Open*) : drop sets et séries classiques augmentent tous deux l'hypertrophie ; les drop sets sont jugés **efficaces pour qui manque de temps**.\n- Une autre revue de 2023 : pas de différence significative d'hypertrophie, avec des drop sets qui prenaient **la moitié ou le tiers du temps**.\n- Une méta-analyse de 2026 (enregistrée dans PROSPERO) : gains comparables de masse et de force avec les drop sets.\n- Revue de 2019 sur les techniques avancées : certaines augmentent le stress métabolique, mais ce n'est pas une comparaison directe d'hypertrophie.\n- Revue/méta-analyse chez des **sujets entraînés** : à court terme, les techniques avancées **ne produisent pas une hypertrophie supérieure** aux méthodes classiques.\n- Un site d'éducation non évalué par des pairs (Brookbush) annonce plus de force avec les drop sets multiples et le repos-pause ; à **prendre avec prudence**.",
    "regles": "- Proposer un drop set ou un superset **quand le temps manque** (séance de 45 min), pas comme supplément indispensable.\n- Les placer **en fin de séance** et sur des mouvements **simples et sûrs** (machines, poulies), jamais sur un squat ou un soulevé de terre lourds.\n- Les séries à l'échec avec drop set **fatiguent beaucoup** : limiter à 1 ou 2 par séance et surveiller la récupération ([[surentrainement-fatigue]]).",
    "pieges": "- Remplacer le volume de séries classiques par des drop sets « pour aller plus vite » sans surveiller le total de séries.\n- Croire à une technique miracle pour « casser un plateau ».",
    "sources": [
      {
        "titre": "Maximizing Muscle Hypertrophy: A Systematic Review of Advanced Resistance Training Techniques and Methods",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31817252/"
      },
      {
        "titre": "Effects of Drop Sets on Skeletal Muscle Hypertrophy: A Systematic Review and Meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10390395/"
      },
      {
        "titre": "Revue de 2023 sur les drop sets (Sports Medicine – Open)",
        "url": "https://link.springer.com/doi/10.1186/s40798-023-00620-5"
      },
      {
        "titre": "Méta-analyse sur les techniques avancées chez des sujets entraînés (PMC11022786)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11022786"
      },
      {
        "titre": "Méta-analyse de 2026 sur les drop sets (Sports Medicine – Open)",
        "url": "https://link.springer.com/article/10.1186/s40798-026-01012-1"
      },
      {
        "titre": "Revue sur les drop sets (PubMed 37523092)",
        "url": "https://www.pubmed.gov/37523092/"
      }
    ],
    "voirAussi": [
      "surentrainement-fatigue"
    ]
  },
  {
    "id": "muscu-tempo-attention",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : vitesse des répétitions, temps sous tension et « connexion muscle-esprit »",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "tempo",
      "vitesse d'exécution",
      "temps sous tension",
      "répétitions lentes",
      "descente lente",
      "connexion muscle-esprit",
      "mind-muscle connection",
      "concentration sur le muscle",
      "focus externe",
      "focus interne"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Des répétitions **très lentes** (plus de 10 secondes) sont **moins bonnes** pour le muscle. Entre rapide et modéré, **peu de différence**, surtout si les séries sont proches de l'échec.\n- Une **descente un peu plus lente et contrôlée** avec une remontée plus vive est la combinaison jugée la plus favorable, sans preuve solide.\n- Se **concentrer sur le muscle** (focus interne) peut aider un peu pour un petit muscle isolé, d'après un essai ; pour la **force** et à charge lourde, penser au **mouvement ou à l'extérieur** (pousser le sol, la barre) marche mieux.",
    "recherche": "*(Résumés lus ; une partie des synthèses vient de sites de vulgarisation signalés comme tels.)*\n- Schoenfeld et coll. (2015, méta-analyse) : les durées de répétition **supérieures à 10 s** sont inférieures pour l'hypertrophie ; les auteurs notent le manque d'études contrôlées.\n- Une revue de 2021 conclut que ni un tempo lent ni un tempo rapide ne sont isolément supérieurs ; l'option la plus favorable serait une **phase excentrique plus lente** avec une phase concentrique plus rapide. Une méta-analyse récente (2025) sur la durée de la phase excentrique suggère un possible avantage, mais l'effet exact n'a pas été vérifié dans les extraits lus.\n- Attention : un tempo lent oblige à prendre une **charge plus légère**, ce qui brouille la comparaison.\n- **Focus d'attention** : une méta-analyse de 2021 trouve un effet positif du focus **externe** sur la force **à court terme** ; à long terme, pas de différence globale (avantage de l'externe pour les exercices de jambes). Un essai de 2018 sur des hommes non entraînés a mesuré plus de gonflement du biceps avec un focus interne. C'est **un seul essai**.",
    "regles": "- Conseiller une **montée contrôlée et une descente d'environ 2 à 3 secondes**, sans rebond ni chronomètre obsessionnel.\n- Ne pas imposer des répétitions de 5 ou 10 secondes pour « plus de brûlure ».\n- Pour les mouvements lourds : un repère simple (« pousse le sol », « tire la barre vers toi »). Pour un exercice d'isolation (curl, élévations), laisser l'utilisateur **sentir le muscle travailler** si ça l'aide.\n- Voir aussi [[muscu-excentrique]] pour les descentes accentuées.",
    "pieges": "- Faire de longues descentes avec une charge ridicule : la série ne s'approche pas de l'échec.\n- Prétendre que « sentir le muscle » est **la** clé de la croissance.",
    "sources": [
      {
        "titre": "Effect of repetition duration during resistance training on muscle hypertrophy: a systematic review and meta-analysis",
        "url": "https://pubmed.ncbi.nlm.nih.gov/25601394/"
      },
      {
        "titre": "Revue 2021 sur le tempo des répétitions (Sports Medicine)",
        "url": "https://link.springer.com/article/10.1007/s40279-021-01465-2"
      },
      {
        "titre": "Méta-analyse de Schoenfeld sur la durée des répétitions (Sports Medicine, 2015)",
        "url": "https://doi.org/10.1007/s40279-015-0304-0"
      },
      {
        "titre": "Acute and Long-Term Effects of Attentional Focus Strategies on Muscular Strength: A Meta-Analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8622562/"
      },
      {
        "titre": "Differential effects of attentional focus strategies during long-term resistance training",
        "url": "https://pubmed.ncbi.nlm.nih.gov/29533715/"
      },
      {
        "titre": "Synthèse de vulgarisation sur le tempo (Stronger by Science, non évaluée par des pairs)",
        "url": "https://www.strongerbyscience.com/tempo-for-muscle/"
      }
    ],
    "voirAussi": [
      "muscu-excentrique"
    ]
  },
  {
    "id": "muscu-tendons",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Tendons douloureux : charger progressivement (isométrique, lent et lourd) plutôt que se reposer (orientation)",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "tendinopathie",
      "tendon",
      "douleur au tendon",
      "isométrique",
      "lent et lourd",
      "excentrique",
      "coude",
      "genou du sauteur",
      "tendon d'Achille",
      "épaule",
      "reprise",
      "charge progressive"
    ],
    "preuve": "probable",
    "maj": "2026-12-05",
    "essentiel": "- Pour un **tendon douloureux chronique**, le repos complet n'est généralement **pas la meilleure réponse** : une **charge progressive** (isométrique, puis lent et lourd) est mieux étayée.\n- Les **isométriques** (tenir une position) peuvent **soulager la douleur à court terme** mais ne sont **pas prouvés supérieurs** au travail dynamique.\n- Le **lent et lourd** (HSR) paraît bien adapté à l'adaptation du tendon ; l'**excentrique** n'est pas obligatoire.",
    "recherche": "*(Résumés lus ; qualité des essais limitée, dose idéale non tranchée.)*\n- Méta-analyse de 2020 d'essais randomisés : l'isométrique **n'est pas supérieur** à l'isotonique pour la tendinopathie chronique, ni à court terme ni après 12 semaines ; elle peut faire partie d'un programme progressif.\n- Revue de 2013 : le HSR semble plus susceptible d'entraîner une **adaptation du tendon** ; une méta-analyse de 2023 : les exercices à **intensité plus élevée, avec charge externe**, sont plus efficaces que le poids du corps seul ; un seuil d'environ **70 %** du maximum est cité pour les adaptations du tendon.\n- Une revue de 2023 : les exercices faits **moins fréquemment, avec des jours de repos**, donnent de meilleurs résultats sur douleur et fonction que des séances quotidiennes ou pluriquotidiennes ; l'association avec le volume est faible.\n- Méta-analyse en réseau sur le tendon rotulien : comparaison excentrique/isométrique/HSR.\n- Une revue exploratoire de 2025 : preuves moins constantes pour l'excentrique chez les athlètes sur les remaniements du tendon.",
    "regles": "- Douleur au tendon qui **dure plus de quelques jours**, ou qui gêne la vie quotidienne : **orienter vers un kinésithérapeute ou un médecin**.\n- Pour la reprise : **la douleur d'effort tolérable (légère) peut être acceptable**, mais **pas de douleur qui augmente** le lendemain ; voir [[progression-charge-blessures]].\n- Charger **un jour sur deux** plutôt que tous les jours.\n- Ne pas conseiller de **piqûre ou de médicament**.",
    "pieges": "- S'arrêter des semaines : le tendon se déconditionne.\n- Revenir à pleine charge du jour au lendemain.",
    "sources": [
      {
        "titre": "Effectiveness of isometric exercise in the management of tendinopathy: a systematic review and meta-analysis of randomised trials",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7406028/"
      },
      {
        "titre": "Putting \"Heavy\" into Heavy Slow Resistance",
        "url": "https://pubmed.ncbi.nlm.nih.gov/35084703/"
      },
      {
        "titre": "Revue sur le HSR et l'adaptation du tendon (PubMed 23494258)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/23494258/"
      },
      {
        "titre": "Mixed comparison of intervention with eccentric, isometric, and heavy slow resistance for patellar tendinopathy: a systematic review and network meta-analysis",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11570476/"
      },
      {
        "titre": "Resistance exercise for tendinopathy: How heavy, how much and how often? (BJSM, 2023)",
        "url": "https://blogs.bmj.com/bjsm/2023/10/16/resistance-exercise-for-tendinopathy-how-heavy-how-much-and-how-often/"
      },
      {
        "titre": "Méta-analyse de la musculation pour la tendinopathie (Sports Medicine, 2022)",
        "url": "https://link.springer.com/article/10.1007/s40279-022-01641-y"
      }
    ],
    "voirAussi": [
      "progression-charge-blessures"
    ]
  },
  {
    "id": "muscu-tension-valsalva",
    "dossier": "muscu",
    "theme": "sante",
    "titre": "Tension artérielle et respiration (Valsalva) pendant les charges lourdes (orientation)",
    "sports": [
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "Valsalva",
      "respiration",
      "tension artérielle",
      "hypertension",
      "bloquer sa respiration",
      "charges lourdes",
      "malaise",
      "syncope",
      "pression",
      "soulevé de terre",
      "expirer"
    ],
    "preuve": "debattu",
    "maj": "2026-12-05",
    "essentiel": "- Bloquer sa respiration en poussant (**manœuvre de Valsalva**) fait **monter très fort la tension** pendant l'effort et augmente la pression dans le ventre, ce qui **stabilise le dos**.\n- Le danger à **long terme** n'est **pas démontré**, mais les pics de pression sont importants : malaise possible, prudence pour les personnes à tension élevée ou à risque.\n- **Expirer pendant l'effort** réduit nettement le pic de tension.",
    "recherche": "*(Résumés lus ; échantillons petits, jeunes et en bonne santé.)*\n- Hackett et Chow (2013) : la manœuvre augmente la pression intra-abdominale (possible stabilité du rachis) ; ses risques pour la santé pendant la musculation **ne sont pas confirmés** ; elle seule est associée à de plus grandes variations hémodynamiques.\n- Étude de 1995 (10 hommes) : à 100 % du maximum, glotte fermée : environ **311/284 mmHg** ; avec expiration lente : environ **198/175 mmHg**.\n- Étude de 1985 sur des culturistes : la pression dans le thorax explique une partie du pic de tension ; la compression des vaisseaux s'ajoute.\n- Revue de 2021 (Perry et Lucas) : la manœuvre augmente la tension, diminue transitoirement le débit sanguin cérébral et augmente le risque de syncope ; des pressions de niveau hypertensif sont rares mais potentiellement liées à des lésions cérébrovasculaires.\n- Revue systématique (Blazek, 2019) : développé couché et rowing recommandés aux débutants ou hypertendus ; éviter squats et soulevés de terre lourds avant adaptation.",
    "regles": "- Conseil général : **respirer pendant les répétitions**, expirer sur l'effort, éviter de rester bloqué longtemps.\n- Pour des **charges maximales**, un blocage bref peut aider la technique chez un pratiquant en bonne santé et expérimenté.\n- **Hypertension, maladie cardiaque, vertiges, antécédent d'AVC, grossesse, personne âgée** : **avis médical** avant les charges lourdes ; éviter les charges maximales.\n- Étourdissement pendant une série : **poser la charge, s'asseoir**.",
    "pieges": "- Dire qu'il faut « toujours » ou « jamais » bloquer.\n- Pousser lourd en cas de tension mal contrôlée sans suivi.",
    "sources": [
      {
        "titre": "The Valsalva maneuver: its effect on intra-abdominal pressure and safety issues during resistance exercise",
        "url": "https://pubmed.ncbi.nlm.nih.gov/23222073/"
      },
      {
        "titre": "Influence of breathing technique on arterial blood pressure during heavy weight lifting",
        "url": "https://pubmed.ncbi.nlm.nih.gov/7741618/"
      },
      {
        "titre": "Arterial blood pressure response to heavy resistance exercise",
        "url": "https://pubmed.ncbi.nlm.nih.gov/3980383/"
      },
      {
        "titre": "Revue sur la manœuvre de Valsalva et la tension (Sports Medicine – Open, 2021)",
        "url": "https://link.springer.com/article/10.1186/s40798-021-00314-w"
      },
      {
        "titre": "Revue sur la manœuvre de Valsalva et l'exercice (PMC8160070)",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8160070"
      },
      {
        "titre": "Systematic review of intra-abdominal and intrathoracic pressures initiated by the Valsalva manoeuvre during high-intensity resistance exercises (Biology of Sport)",
        "url": "https://termedia.pl/Systematic-review-of-intra-abdominal-and-intrathoracic-r-npressures-initiated-by-the-Valsalva-manoeuvre-during-r-nhigh-intensity-resistance-exercises,78,38043,0,0.html"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "musculation-bases",
    "dossier": "muscu",
    "theme": "force",
    "titre": "Musculation : volume, proximité de l'échec, semaine allégée",
    "sports": [
      "muscu",
      "hyrox",
      "course",
      "velo"
    ],
    "motsCles": [
      "musculation",
      "hypertrophie",
      "séries par semaine",
      "volume",
      "RIR",
      "échec musculaire",
      "répétitions en réserve",
      "fréquence",
      "deload",
      "prise de masse",
      "progression"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Pour la masse musculaire : **environ 10 séries et plus par groupe musculaire et par semaine** donnent de meilleurs résultats que moins ; plus de séries aident jusqu'à un certain point.\n- Aller **systématiquement à l'échec** n'est pas nécessaire ; laisser 1 à 3 répétitions en réserve marche très bien.",
    "recherche": "- Méta-régression 2025 (*Sports Medicine*) : relation dose-réponse **positive** entre volume hebdomadaire et gain de force, et aussi pour l'hypertrophie ; les seuils exacts varient selon les sources (9, 10, ou 10 à 20 séries par groupe pour des pratiquants entraînés), ils viennent surtout de Schoenfeld et al. (2017).\n- Fréquence : à volume égal, entraîner un muscle plus souvent aide d'après une méta-analyse, mais une revue des revues ne trouve pas de différence nette. **Les sources se contredisent.**\n- Proximité de l'échec (méta-analyse 2022) : **pas de supériorité de l'échec** sur l'arrêt avant l'échec pour l'hypertrophie. Les répétitions en réserve (RIR) influencent plus l'hypertrophie que la force. Les RIR ont été estimées d'après les descriptions des études.\n- Semaine allégée : un essai (Coleman et al., 2024) ne trouve aucun effet sur l'hypertrophie d'une semaine d'arrêt complet à mi-parcours, avec une petite baisse de force des jambes. Aucune preuve que les semaines allégées planifiées préviennent les blessures.",
    "regles": "- Débutant : 2 séances par semaine de corps entier, 2 à 3 séries par exercice, technique d'abord.\n- Intermédiaire : viser **10 à 20 séries par groupe et par semaine** réparties sur 2 séances ou plus, **1 à 3 RIR** sur la plupart des séries, progression de la charge ou des répétitions. Ces chiffres sont des repères, pas des lois.\n- Fatigue qui s'accumule, charges qui stagnent plusieurs semaines : réduire le **volume** (environ un tiers à la moitié) pendant une semaine plutôt que tout arrêter.\n- Douleur articulaire ou musculaire inhabituelle : arrêter l'exercice et orienter vers un professionnel.",
    "pieges": "- « Il faut aller à l'échec à chaque série ».\n- Prétendre à un nombre de séries « magique » identique pour tout le monde.",
    "sources": [
      {
        "titre": "The Resistance Training Dose-Response: Meta-Regressions… Weekly Volume and Frequency (Sports Medicine, 2025)",
        "url": "https://www.fisiologiadelejercicio.com/wp-content/uploads/2025/12/The-Resistance-Training-Dose-Response.pdf"
      },
      {
        "titre": "Influence of Resistance Training Proximity-to-Failure on Skeletal Muscle Hypertrophy (méta-analyse, 2022)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9935748/"
      },
      {
        "titre": "Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy (Schoenfeld)",
        "url": "https://paulogentil.com/pdf/Effects%20of%20Resistance%20Training%20Frequency%20on%20Measures%20of%20Muscle%20Hypertrophy%20-%20A%20Systematic%20Review%20and%20Meta-Analysis.pdf"
      },
      {
        "titre": "Gaining more from doing less? One-week deload (Coleman 2024)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10809978/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "natation-css",
    "dossier": "natation",
    "theme": "mesure",
    "titre": "Natation : vitesse critique (CSS) et intensités",
    "sports": [
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "natation",
      "CSS",
      "vitesse critique",
      "allure au 100 m",
      "400 m 200 m",
      "test",
      "zones",
      "crawl",
      "piscine",
      "eau libre"
    ],
    "preuve": "pratique",
    "maj": "2026-11-07",
    "essentiel": "- La **vitesse critique de nage (CSS)** est une allure repère proche du seuil, mesurée avec deux courses (400 m et 200 m). Elle sert à fixer les allures des séries.\n- Dans l'application, l'allure de natation se lit **au 100 m**.",
    "recherche": "- Études de nageurs entraînés : la CSS sépare l'intensité « lourde » de l'intensité « sévère » ; au-dessus de la CSS, le métabolisme change (moins de lipides, plus de cycle de Krebs). Une intensité **sous la CSS** est nécessaire pour reconstituer la réserve d'effort entre des séries dures.\n- Test classique : deux courses maximales (400 m et 200 m) ; CSS en secondes pour 100 m = (T400 − T200) ÷ 2. Cette formule est donnée par un site de coaching ; je n'ai pas vérifié son origine dans la littérature.\n- La répartition « 70 à 80 % du volume sous la CSS » est une règle de coach, sans essai. Les zones diffèrent d'un guide à l'autre (échelle en % de la vitesse ou de l'allure) : il faut vérifier l'échelle.\n- Peu d'essais sur la natation par rapport à la course et au vélo.",
    "regles": "- Conseiller un test de CSS tous les 6 à 8 semaines, bien échauffé, avec repos complet entre le 400 m et le 200 m (pratique).\n- Séries : surtout sous la CSS, quelques séries à la CSS ou un peu au-dessus. Priorité à la **technique** pour les débutants (volumes courts, repos suffisants).\n- Zones : toujours préciser « allure au 100 m plus lente ou plus rapide que ta CSS ».\n- **Sécurité** : en eau libre, ne jamais nager seul, bouée de sécurité, attention à la température.",
    "pieges": "- Mélanger deux échelles de zones.\n- Augmenter le volume avant d'avoir une technique stable.",
    "sources": [
      {
        "titre": "Critical Swim Speed: Complete Guide (TrainingZones.io)",
        "url": "https://www.trainingzones.io/en/guides/critical-swim-speed"
      },
      {
        "titre": "Modeling the expenditure and reconstitution of distance above critical speed during two swimming interval training sessions",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9549135/"
      },
      {
        "titre": "Acute metabolite responses to swimming exercise of different intensities in highly trained swimmers",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12381355/"
      },
      {
        "titre": "Critical Swim Speed (CSS) Calculator – Top End Sports",
        "url": "https://www.topendsports.com/testing/tests/critical-swim-speed.htm"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "nutrition-glucides",
    "dossier": "commun",
    "theme": "nutrition",
    "titre": "Glucides pendant l'effort et entraînement « à jeun » (train low)",
    "sports": [
      "course",
      "velo",
      "triathlon",
      "natation",
      "hyrox"
    ],
    "motsCles": [
      "glucides",
      "gel",
      "boisson",
      "90 g/h",
      "glucose fructose",
      "ravitaillement",
      "à jeun",
      "train low",
      "sleep low",
      "glycogène",
      "nutrition course",
      "tolérance digestive"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Plus l'effort est long, plus il faut des glucides pendant l'effort. Au-delà d'environ 2 h 30, des apports **jusqu'à 90 g par heure** avec un mélange de deux sucres sont recommandés, à **entraîner à l'avance**.\n- Faire des séances avec peu de glucides (« train low », « sleep low ») **n'améliore pas la performance en général**.",
    "recherche": "- Jeukendrup : un mélange glucose + fructose (environ 2:1) utilise deux transporteurs intestinaux (SGLT1 et GLUT5), permet une oxydation plus rapide (jusqu'à environ 90 g/h) et réduit les troubles digestifs. Bénéfice surtout pour les efforts de 2 h 30 ou plus. L'apport ne dépend pas du poids corporel.\n- La recommandation est passée de 60-70 g/h (2008) à 90 g/h (2012). En pratique, des cyclistes atteignent 90 à 120 g/h ; les valeurs au-delà de 90 g/h sont **une suggestion d'étude, pas une recommandation établie**.\n- Les sources principales viennent d'un même groupe de recherche : il n'existe pas ici de consensus d'un autre organisme.\n- Méta-analyse 2021 (*JISSN*) sur l'entraînement à faible disponibilité en glucides chez des sportifs bien entraînés : **aucun effet global** sur la performance (SMD 0,17 ; IC −0,15 à 0,49). Deux études « sleep low » trouvent environ 3 % de gain, une autre aucun. Les séances étaient jugées plus dures.\n- Connaissance générale (non rechargée ici) : pour les efforts de 1 à 2 h 30, environ 30 à 60 g/h suffisent ; la tolérance digestive s'entraîne.",
    "regles": "- Effort de plus d'environ 1 heure : conseiller de **boire et manger régulièrement**, en testant à l'entraînement.\n- Pas d'apport au-delà de 60 g/h sans l'avoir **testé** plusieurs fois à l'entraînement.\n- Ne pas recommander l'entraînement à jeun ou « train low » pour progresser : au mieux une option pour les séances faciles, avec prudence.\n- Si l'utilisateur est diabétique, a une maladie digestive ou suit un traitement : orienter vers un médecin ou un diététicien du sport.\n- Cohérent avec [[energie-reds]] : ne jamais pousser à manger moins.",
    "pieges": "- « 120 g/h pour tout le monde ».\n- Essayer un nouveau gel le jour de la course.",
    "sources": [
      {
        "titre": "Carbohydrate and exercise performance: the role of multiple transportable carbohydrates (Jeukendrup)",
        "url": "https://www.researchgate.net/publication/44698559_Carbohydrate_and_exercise_performance_The_role_of_multiple_transportable_carbohydrates"
      },
      {
        "titre": "Carbohydrate Ingestion during Exercise (Jeukendrup, 2012)",
        "url": "https://www.fisiologiadelejercicio.com/wp-content/uploads/2018/10/jeukendrup2012.pdf"
      },
      {
        "titre": "Multiple Transportable Carbohydrates and Their Benefits (GSSI)",
        "url": "https://www.gssiweb.org/en/sports-science-exchange/article/sse-108-multiple-transportable-carbohydrates-and-their-benefits"
      },
      {
        "titre": "Performance effects of periodized carbohydrate restriction in endurance trained athletes – a systematic review and meta-analysis (2021)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8127206/"
      }
    ],
    "voirAussi": [
      "energie-reds"
    ]
  },
  {
    "id": "periodisation",
    "dossier": "commun",
    "theme": "planification",
    "titre": "Périodisation, blocs et semaines allégées",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "périodisation",
      "bloc",
      "cycle",
      "semaine allégée",
      "décharge",
      "deload",
      "récupération",
      "3 semaines",
      "phase",
      "base",
      "spécifique"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Aucun modèle de périodisation n'est prouvé supérieur aux autres. Ce qui marche : une **progression graduelle**, de la **spécificité** à l'approche de l'objectif, et des **périodes de récupération**.\n- Le schéma classique : base (volume facile), construction (qualité), spécifique (allures de course), affûtage.",
    "recherche": "- Méta-analyse de la **périodisation par blocs** (Mølmen et al., 2019, 20 études, 6 dans la méta-analyse) : petits effets favorables au bloc sur la VO2max (SMD 0,40) et la puissance maximale (0,28). La qualité méthodologique est faible, les études sont petites, aucune méta-analyse sur la performance elle-même.\n- Un essai de 12 semaines chez des cyclistes entraînés (Winfield Almquist) ne trouve **aucune différence** entre bloc et traditionnel.\n- **Semaines allégées** : l'unique essai contrôlé trouvé est en musculation (Coleman et al., 2024). Une semaine d'arrêt complet au milieu de 9 semaines n'a pas changé l'hypertrophie, la puissance ni l'endurance musculaire locale, et a un peu baissé la force des jambes. Aucune preuve qu'une semaine allégée planifiée évite les blessures.\n- Le rythme « trois semaines de charge, une semaine allégée » est une pratique de coach courante : je ne l'ai pas trouvé testé dans cette recherche.",
    "regles": "- Structurer en phases selon l'objectif de l'utilisateur (A, B, C) et la date de course connue.\n- Proposer une **semaine allégée** quand la charge a monté pendant 3 à 4 semaines, ou plus tôt si fatigue élevée : **réduire le volume d'environ un tiers, garder quelques efforts d'intensité** (pratique de terrain, pas une loi).\n- Ne pas supprimer toute activité : réduire, pas arrêter.\n- Si l'utilisateur n'a pas d'objectif daté, rester sur une progression douce et régulière.",
    "pieges": "- « La périodisation par blocs est plus efficace » : effets petits et études fragiles.\n- Appliquer un cycle rigide malgré une maladie, un voyage ou un imprévu : la replanification prime.",
    "sources": [
      {
        "titre": "Block periodization of endurance training – a systematic review and meta-analysis (2019)",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31802956"
      },
      {
        "titre": "Gaining more from doing less? One-week deload during resistance training (Coleman et al.)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10809978/"
      },
      {
        "titre": "Block vs. Traditional Periodization of HIT (ski de fond, étude de cas)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6460991/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "progression-charge-blessures",
    "dossier": "commun",
    "theme": "sante",
    "titre": "Augmenter la charge sans se blesser (règle des 10 %, ACWR)",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "règle des 10%",
      "10 pour cent",
      "augmenter",
      "kilométrage",
      "volume",
      "blessure",
      "progression",
      "ACWR",
      "ratio aigu chronique",
      "trop vite",
      "hausse hebdomadaire"
    ],
    "preuve": "debattu",
    "maj": "2026-11-07",
    "essentiel": "- « Pas plus de 10 % de hausse par semaine » est une **règle de prudence**, pas une loi scientifique. Aucune étude solide ne montre un seuil précis de sécurité.\n- Le ratio aigu/chronique (ACWR) avec sa « zone sûre » de 0,8 à 1,3 est **fortement critiqué** : il ne devrait pas servir à prédire les blessures.",
    "recherche": "- Essai de Buist et al. (2008) sur **532 coureurs débutants** : une progression de ~10 % par semaine n'a **pas réduit** les blessures par rapport à ~24 % (20,8 % contre 20,3 %). Les deux groupes étaient débutants.\n- Nielsen et al. (2014) : pas de différence de risque entre <10 %, 10-30 % et >30 % de hausse hebdomadaire.\n- Revue de Damsted et al. (2018), d'après un résumé secondaire : preuve très limitée pour un seuil de variation hebdomadaire.\n- Une étude de cohorte citée par des blogs suggère que les **pics sur une seule séance** (par exemple une sortie nettement plus longue que d'habitude) comptent plus que le total hebdomadaire. Je n'ai pas pu retrouver l'étude d'origine : à prendre avec précaution.\n- ACWR : Impellizzeri et al. (*IJSPP* 2020, *Sports Medicine* 2021) montrent des artefacts statistiques (couplage mathématique), des tranches arbitraires et l'absence de base solide pour guider la charge ou réduire les blessures. Des charges chroniques tirées au hasard prédisent la blessure presque aussi bien. Il n'y a pas consensus : certains travaux trouvent un risque plus élevé avec un ACWR haut.",
    "regles": "- L'application impose un plafond de hausse hebdomadaire et une limite sur la séance la plus longue : ce sont des **garde-fous de prudence réglables**, pas des vérités scientifiques. Si le validateur refuse une séance, le coach **explique que c'est par prudence** et propose autre chose, sans contourner.\n- Éviter qu'une seule séance dépasse nettement la plus longue des dernières semaines.\n- Débutant : progression douce, jours de repos, et préférer ajouter une séance facile plutôt que d'allonger toutes les autres.\n- Une douleur qui **augmente** pendant l'effort ou qui persiste : alléger, et orienter vers un professionnel de santé.\n- Ne **jamais** citer une « zone sûre ACWR ».",
    "pieges": "- « Tu t'es blessé parce que tu as dépassé 10 % » : on ne peut pas l'affirmer.\n- Utiliser la règle des 10 % comme excuse pour ne pas progresser du tout.",
    "sources": [
      {
        "titre": "The 10% Mileage Rule: Does It Prevent Running Injuries? (résumé de Buist 2008, Nielsen 2014)",
        "url": "https://winsport.us/blog/ten-percent-rule-running-mileage"
      },
      {
        "titre": "Returning to Running After Time Off: The 10% Rule Failed Its One Test (résumé secondaire)",
        "url": "https://medstarsportphysio.ca/journal/returning-to-running-after-time-off"
      },
      {
        "titre": "Acute:Chronic Workload Ratio: Conceptual Issues and Fundamental Pitfalls (Impellizzeri 2020)",
        "url": "https://www.semanticscholar.org/paper/Acute:Chronic-Workload-Ratio:-Conceptual-Issues-and-Impellizzeri-Tenan/ede5743a426fd6429d28f8505500a3f771dbcf8b"
      },
      {
        "titre": "What Role Do Chronic Workloads Play in the ACWR? Time to Dismiss ACWR (Impellizzeri 2021)",
        "url": "https://www.researchgate.net/publication/347442902_What_Role_Do_Chronic_Workloads_Play_in_the_Acute_to_Chronic_Workload_Ratio_Time_to_Dismiss_ACWR_and_Its_Underlying_Theory"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "proteines-cafeine",
    "dossier": "commun",
    "theme": "nutrition",
    "titre": "Protéines et caféine",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "protéines",
      "caféine",
      "café",
      "complément",
      "récupération",
      "repas",
      "shake",
      "pré-entraînement",
      "boisson énergisante"
    ],
    "preuve": "etabli",
    "maj": "2026-11-07",
    "essentiel": "- Protéines : environ **1,2 à 2,0 g par kg et par jour** pour les sportifs, la partie haute pour les charges élevées. Les sources alimentaires suffisent à la plupart.\n- Caféine : **3 à 6 mg par kg**, environ une heure avant l'effort, améliore l'endurance en moyenne, avec de grandes différences individuelles.",
    "recherche": "- ISSN (2017) : **1,4 à 2,0 g/kg/j** pour les personnes qui s'entraînent ; en endurance, environ 0,25 g/kg par heure d'effort pour limiter les dégâts musculaires. ACSM, Academy of Nutrition and Dietetics et Dietitians of Canada : 1,2 à 2,0 g/kg/j (résumé secondaire, non vérifié).\n- Études individuelles : chez des élites d'endurance, 1,46 à 1,8 g/kg ; chez des récréatifs, environ 1,0 à 1,1 g/kg suffisait (source secondaire).\n- ISSN (2021) sur la caféine : bénéfice constant de 3 à 6 mg/kg, dose minimale efficace possible vers 2 mg/kg ; pas de gain de plus à 9 mg/kg ou plus ; gains rapportés de 2 à 4 % en endurance, mais **certains répondent mal**. La caféine anhydre serait environ une heure avant, le café est moins constant.\n- Hydratation et sodium : **non couverts par cette recherche** (voir README, lacunes).",
    "regles": "- Protéines : conseiller d'en répartir à chaque repas, sans promouvoir de compléments. Pas de chiffres en grammes pour une personne avec une maladie rénale ou un traitement : orienter vers un médecin.\n- Caféine : proposer de **tester à l'entraînement** (pas pour la première fois en course). Éviter en fin de journée si le sommeil est fragile.\n- Contre-indications à rappeler : grossesse, troubles du rythme cardiaque, anxiété importante, hypertension non contrôlée, mineurs : avis médical.\n- Ne jamais pousser les boissons énergisantes ni les compléments au-delà de ces repères.",
    "pieges": "- Dépasser 400 mg de caféine par jour (repère général de sécurité, non rechargé ici).\n- Promettre un gain chiffré : la réponse est individuelle.",
    "sources": [
      {
        "titre": "ISSN Position Stand: protein and exercise (2017)",
        "url": "https://link.springer.com/article/10.1186/s12970-017-0177-8"
      },
      {
        "titre": "ISSN Position Stand: caffeine and exercise performance (2021)",
        "url": "https://link.springer.com/article/10.1186/s12970-020-00383-4"
      },
      {
        "titre": "How Much Protein Do Athletes Really Need? (Science for Sport, secondaire)",
        "url": "https://www.scienceforsport.com/how-much-protein-do-athletes-really-need/"
      },
      {
        "titre": "Optimal Protein Intake Guide (Examine, secondaire)",
        "url": "https://examine.com/guides/protein-intake/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "reprise-apres-arret",
    "dossier": "commun",
    "theme": "planification",
    "titre": "Reprendre après un arrêt, une maladie ou une blessure",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "reprise",
      "retour",
      "arrêt",
      "pause",
      "vacances",
      "blessure",
      "maladie",
      "désentraînement",
      "run walk",
      "reprendre",
      "quelques semaines"
    ],
    "preuve": "pratique",
    "maj": "2026-11-07",
    "essentiel": "- Plus l'arrêt a duré, plus la reprise doit être **progressive**. Il n'existe **pas de critère de retour validé** : les repères ci-dessous viennent de guides de terrain qui ne sont pas d'accord entre eux.\n- Une blessure ou une maladie relève d'un **professionnel de santé**, pas du coach.",
    "recherche": "- Je n'ai pas trouvé d'essai contrôlé sur les durées de reprise. Les guides pratiques concordent à peu près sur :\n  - arrêt de **4 à 7 jours** : reprise du plan là où on s'était arrêté ;\n  - arrêt de **1 à 2 semaines** : séances plus courtes et faciles, sans fractionné ni sortie longue ;\n  - arrêt de **2 à 4 semaines** : repartir vers 50 % du volume d'avant ;\n  - arrêt de **2 à 3 mois** : repartir vers 30 à 40 % ;\n  - la reprise prend souvent **50 à 100 % du temps d'arrêt**.\n- Course : alternance course/marche au début, 24 heures de repos entre deux sorties, vitesse et côtes seulement quand on est revenu à 75-80 % du volume d'avant. Un guide propose de s'arrêter si la douleur dépasse 3 sur 10.\n- Un arrêt prolongé fait baisser la VO2max **plus vite que le vieillissement normal** (revue sur les sportifs vétérans).\n- Les guides sont des blogs ou des sites de cliniques : fiabilité moyenne.",
    "regles": "- D'abord demander **pourquoi** et **depuis combien de temps** l'utilisateur s'est arrêté.\n- Blessure : ne pas fixer de critères de retour, orienter vers un kiné ou un médecin du sport, puis proposer des séances faciles et courtes quand le professionnel valide.\n- Maladie avec fièvre ou symptômes généraux : pas d'entraînement tant que ça n'a pas disparu (le garde-fou de l'application peut aussi limiter les séances).\n- Reprise : volume réduit, **aucune intensité les premières semaines**, hausse prudente. Les cartes proposées passent de toute façon par le validateur.\n- Ne pas promettre un délai de retour au niveau précédent.",
    "pieges": "- Reprendre « là où on s'était arrêté » après plusieurs semaines.\n- Ignorer une douleur qui augmente.",
    "sources": [
      {
        "titre": "Return to Running After Injury: Adjust Your Plan (Marathon Handbook)",
        "url": "https://marathonhandbook.com/adjust-your-training-plan-after-time-off/"
      },
      {
        "titre": "Comeback Training After Injury 2026 (RunBikeCalc)",
        "url": "https://runbikecalc.com/blog/comeback-training-after-injury-complete-guide-2026"
      },
      {
        "titre": "Guidelines for Runners Returning After Injury (Runner World)",
        "url": "https://runner-world.com/guides/guidelines-for-runners-returning-after-injury"
      },
      {
        "titre": "The Impact of Training on the Loss of Cardiorespiratory Fitness in Aging Masters Endurance Athletes",
        "url": "https://www.researchgate.net/publication/363306249_The_Impact_of_Training_on_the_Loss_of_Cardiorespiratory_Fitness_in_Aging_Masters_Endurance_Athletes"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "sommeil",
    "dossier": "commun",
    "theme": "recuperation",
    "titre": "Sommeil et récupération",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "sommeil",
      "dormir",
      "insomnie",
      "sieste",
      "fatigue",
      "nuit",
      "récupération",
      "dette de sommeil",
      "couché tard",
      "dors",
      "dort",
      "dormi",
      "nuit blanche",
      "dodo"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- Dormir **plus de 8 heures** soutient l'endurance ; manquer de sommeil la **dégrade**, et la dette ne se rattrape pas complètement en quelques nuits.\n- Pour le reste (appareils éteints, bains froids, rituels), les effets sont **peu démontrés**.",
    "recherche": "- Revue sur l'extension de sommeil (2020) : dormir 9 à 10 heures (études de 1 à 49 jours, sur des sportifs qui dormaient 6 à 9 heures) aide à maintenir l'endurance, la restriction l'abîme. Recommandation d'endurance : plus de 8 heures par nuit. Les auteurs invitent à la prudence : petites études.\n- Après une restriction de sommeil, la performance peut ne pas revenir à la normale même avec une nuit de récupération.\n- Revue 2023 (*Sports Medicine*) : extension du sommeil et siestes sont les stratégies les plus efficaces ; hygiène du sommeil, retrait des écrans et immersion froide **sans effet démontré** (peu d'études).\n- Méta-analyse 2025 : la **privation totale** de sommeil nuit à l'endurance aérobie, pas à l'endurance anaérobie.\n- Ultra-endurance (revue 2025) : surtout des associations, pas de preuve de causalité.",
    "regles": "- Sommeil court plusieurs jours de suite : **alléger l'intensité**, jamais la compenser par une séance dure.\n- Conseils sûrs : horaires réguliers, viser 7 à 9 heures, éviter la caféine en fin de journée, courte sieste en cas de manque (pratique courante).\n- Ne **pas** prescrire 10 heures de sommeil ni de compléments.\n- Insomnie qui dure, ronflements forts ou somnolence dans la journée : orienter vers un médecin.",
    "pieges": "- Promettre un gain de performance précis grâce au sommeil.\n- Culpabiliser sur une mauvaise nuit : une nuit isolée change peu de chose.",
    "sources": [
      {
        "titre": "Sleep extension in athletes: What we know so far (2020)",
        "url": "https://www.sciencedirect.com/science/article/abs/pii/S1389945720305281"
      },
      {
        "titre": "The Impact of Sleep Interventions on Athletic Performance: A Systematic Review (Sports Medicine – Open, 2023)",
        "url": "https://link.springer.com/article/10.1186/s40798-023-00599-z"
      },
      {
        "titre": "A Narrative Review of the Impact of Sleep on Athletes (2025)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11779686/"
      },
      {
        "titre": "The Role of Sleep on Physical and Cognitive Performance of Ultra-Endurance Athletes (2026)",
        "url": "https://www.mdpi.com/2077-0383/15/4/1398"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "surentrainement-fatigue",
    "dossier": "commun",
    "theme": "recuperation",
    "titre": "Surcharge, surentraînement et fatigue qui dure",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "surentraînement",
      "surcharge",
      "overreaching",
      "OTS",
      "fatigue chronique",
      "performance qui baisse",
      "épuisement",
      "burnout sportif"
    ],
    "preuve": "etabli",
    "maj": "2026-11-07",
    "essentiel": "- Il y a un **continuum** : surcharge fonctionnelle (quelques jours à récupérer), surcharge non fonctionnelle (semaines à mois), syndrome de surentraînement (mois à années). Seule la durée de récupération permet de les distinguer.\n- Le surentraînement est un **diagnostic d'exclusion** : un médecin doit d'abord écarter d'autres causes.",
    "recherche": "- Consensus ECSS/ACSM (Meeusen et al., 2013) : la surcharge se distingue du syndrome de surentraînement par le temps de récupération. Diagnostic posé souvent **après coup**. Il faut écarter carence en fer, anémie, troubles thyroïdiens, dépression, infections, déficit énergétique. Aucun biomarqueur ne suffit à lui seul.\n- Soin : la **réduction de la charge** peut suffire à la surcharge ; pour le syndrome de surentraînement, repos prolongé. \n- Prévalence : environ 10 % chez les sportifs d'endurance (chiffre issu d'un résumé secondaire, non vérifié).\n- Le syndrome de déficit énergétique (REDs) a des symptômes qui se **recoupent** avec le surentraînement.\n- Les pages que j'ai trouvées pour les chiffres de prévalence sont des blogs ; l'article original est dans l'*European Journal of Sport Science* 2013.",
    "regles": "- Signes d'alerte : performance qui baisse malgré du repos, fatigue inhabituelle persistante, sommeil dégradé, humeur irritable, FC de repos qui monte, maladies à répétition.\n- Réponse : **alléger la charge** pendant plusieurs jours à quelques semaines, remplacer l'intensité par du facile, soigner sommeil et alimentation.\n- Si les signes durent **plus de deux à trois semaines**, ou s'accompagnent de signes physiques (vertiges, douleur thoracique, essoufflement inhabituel), orienter vers un médecin.\n- Ne pas poser de diagnostic ni dire « tu es en surentraînement ».\n- Proposer en priorité de **raccourcir** plutôt que de tout supprimer.",
    "pieges": "- « Il faut pousser pour dépasser la fatigue » : non, en cas de baisse persistante.\n- Confondre fatigue d'une semaine chargée et surentraînement.",
    "sources": [
      {
        "titre": "Prevention, diagnosis and treatment of the overtraining syndrome: Joint consensus statement ECSS/ACSM (2013)",
        "url": "https://www.sportgeneeskunde.com/wp-content/uploads/Meeusen-et-al-2013-Overtraining-Consensus-ECSS-ACSM.pdf"
      },
      {
        "titre": "Résumé de l'étude (Luxembourg Institute of Health)",
        "url": "https://researchportal.lih.lu/en/publications/prevention-diagnosis-and-treatment-of-the-overtraining-syndrome-j-2/"
      },
      {
        "titre": "Overtraining Syndrome in the Athlete: Current Clinical Practice",
        "url": "https://www.researchgate.net/publication/259698712_Overtraining_Syndrome_in_the_Athlete_Current_Clinical_Practice"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "velo-altitude",
    "dossier": "velo",
    "theme": "environnement",
    "titre": "Altitude à vélo : perte de performance et ce qui marche (ou pas)",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "altitude",
      "hypoxie",
      "vivre haut s'entraîner bas",
      "entraînement en hypoxie",
      "pré-acclimatation",
      "jus de betterave",
      "nitrates",
      "col",
      "montagne",
      "simulation d'altitude",
      "hémoglobine",
      "VO2max"
    ],
    "preuve": "debattu",
    "maj": "2026-11-13",
    "essentiel": "- En altitude modérée (autour de 2 000 m et plus), **la puissance tenue baisse** par rapport au niveau de la mer, même chez des cyclistes bien entraînés.\n- Les méthodes pour « s'y préparer » ou « progresser grâce à l'altitude » donnent des résultats **contrastés**. Dans les essais lus ici, **ni « vivre en haut, s'entraîner en bas » sur 4 semaines, ni quelques séances de pré-exposition, ni des intervalles en hypoxie** n'ont amélioré la performance de façon claire.\n- Un **jus de betterave** pris avant l'effort a amélioré le contre-la-montre en altitude simulée dans un petit essai.\n- Le sujet est **très discuté** ; l'altitude n'est pas un raccourci pour progresser.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 9 à 33 cyclistes.)*\n- **Vivre haut, s'entraîner bas** : Siebenmann et coll. (*J Appl Physiol*, 2012), 16 cyclistes d'endurance, 8 semaines dont 4 de 16 h par jour dans des chambres à 3 000 m simulés (contre placebo, double aveugle) : **aucune amélioration** de la performance, de la VO2max ni de l'économie, avec ou sans hypoxie.\n- **Pré-acclimatation** : Faulhaber et coll. (*J Sports Sci*, 2010), 11 cyclistes, 7 séances d'une heure en hypoxie (équivalent 4 500 m) : à 1 970 m, la puissance moyenne en contre-la-montre baisse de 0,26 W/kg (groupe hypoxie) et 0,13 W/kg (témoin) par rapport à 600 m, **sans différence entre groupes**.\n- **Intervalles en hypoxie** : Roels et coll. (*Med Sci Sports Exerc*, 2005), 33 cyclistes et triathlètes, 7 semaines : les améliorations de puissance sur 10 min (+3,7 à +5,2 %) sont **les mêmes** avec des intervalles en hypoxie ou en normoxie.\n- **Nitrates** : Muggeridge et coll. (*Med Sci Sports Exerc*, 2014), 9 cyclistes de loisir de compétition, altitude simulée de 2 500 m : une dose de jus de betterave concentré abaisse la consommation d'oxygène à effort modéré et améliore le contre-la-montre de 16 km.\n- **Hypothèse** : Baranauskas et coll. (*Exerc Sport Sci Rev*, 2021), revue : propose l'altitude comme stimulus préféré des athlètes d'élite préparant des épreuves au frais, mais **c'est une hypothèse**.",
    "regles": "- Si l'utilisateur prépare une **épreuve en altitude** : **prévoir une puissance plus basse** et de **l'effort perçu** plutôt que de viser ses chiffres du niveau de la mer ; laisser des **jours d'acclimatation** si possible.\n- **Ne pas** recommander de tentes à hypoxie, de masques ou de stages comme moyen sûr de progresser : les preuves lues sont faibles.\n- **Symptômes** (maux de tête violents, nausées, essoufflement au repos, confusion) en altitude : **descendre et consulter**.\n- Le jus de betterave est une option **de niveau de preuve limité** ; ne pas le présenter comme efficace pour tous.",
    "pieges": "- Appliquer ses watts du niveau de la mer à un col à 2 500 m.\n- Croire qu'un stage en altitude fait forcément progresser.\n- Conclure d'un essai de 9 cyclistes en altitude simulée à ce qui se passe en vrai.",
    "sources": [
      {
        "titre": "Siebenmann et al., \"Live high-train low\" using normobaric hypoxia: a double-blinded, placebo-controlled study (J Appl Physiol, 2012)",
        "url": "https://doi.org/10.1152/japplphysiol.00388.2011"
      },
      {
        "titre": "Faulhaber et al., Intermittent hypoxia does not affect endurance performance at moderate altitude in well-trained athletes (J Sports Sci, 2010)",
        "url": "https://doi.org/10.1080/02640410903581588"
      },
      {
        "titre": "Roels et al., Effects of hypoxic interval training on cycling performance (Med Sci Sports Exerc, 2005)",
        "url": "https://doi.org/10.1249/01.mss.0000150077.30672.88"
      },
      {
        "titre": "Muggeridge et al., A single dose of beetroot juice enhances cycling performance in simulated altitude (Med Sci Sports Exerc, 2014)",
        "url": "https://doi.org/10.1249/mss.0b013e3182a1dc51"
      },
      {
        "titre": "Baranauskas et al., Heat Versus Altitude Training for Endurance Performance at Sea Level (Exerc Sport Sci Rev, 2021)",
        "url": "https://doi.org/10.1249/jes.0000000000000238"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "velo-cadence",
    "dossier": "velo",
    "theme": "technique",
    "titre": "Cadence à vélo : laquelle choisir, faut-il s'entraîner à basse ou haute cadence",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "cadence",
      "tours par minute",
      "rpm",
      "cadence libre",
      "cadence préférée",
      "rendement",
      "efficacité",
      "basse cadence",
      "haute cadence",
      "force sur le vélo",
      "pédalage",
      "braquet",
      "contre-la-montre"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Les cyclistes d'élite performent le mieux à **leur cadence la plus efficace**, autour de **80 à 100 tours par minute** : à 60 ou à 120 tr/min, ils sont plus lents.\n- La **cadence choisie spontanément** (environ 90 en moyenne dans l'étude de référence) donne un résultat **aussi bon** que 80 ou 100 : **il n'y a pas à forcer** une cadence « idéale ».\n- S'entraîner à **haute cadence** peut **déplacer** sa cadence préférée vers le haut. S'entraîner à **basse cadence** (efforts à 40 à 60 tr/min) est **discuté** : un essai montre un gain sur des contre-la-montre courts, un autre aucun effet chez des vétérans.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 10 à 22 cyclistes, hommes entraînés.)*\n- **Cadence et performance** : Foss et Hallén (*Eur J Appl Physiol*, 2005), 14 cyclistes d'élite masculins, contre-la-montre de 30 min à 60, 80, 100, 120 tr/min et cadence libre : par rapport à 80 tr/min, les temps à 60, 100 et 120 tr/min sont plus lents de 3,5 %, 1,7 % et 10,2 % ; la cadence libre (environ 90) ne diffère pas de 80 ni de 100 ; le **rendement** est meilleur à 80 tr/min.\n- **Cadence et rendement** : Leirdal et Ettema (*Eur J Appl Physiol*, 2011), 10 cyclistes bien entraînés : l'efficacité de la technique de pédalage et le rendement **diminuent quand la cadence augmente** ; la dépense d'énergie est fortement liée à la cadence ; le déplacement de la selle n'y change rien.\n- **Haute cadence entraînée** : Whitty et coll. (*Appl Physiol Nutr Metab*, 2016), 16 cyclistes, 18 séances sur 6 semaines à ±20 % de la cadence libre : le groupe haute cadence a augmenté sa cadence libre de 92 à 101 tr/min et son rendement ; **les deux groupes ont progressé**, le groupe basse cadence légèrement mieux sur un contre-la-montre de 15 min ; les auteurs concluent que les déterminants de la cadence optimale sont multiples et mal connus.\n- **Intervalles à basse cadence** : Nimmerichter et coll. (*Eur J Appl Physiol*, 2012), 18 cyclistes, 4 semaines, 2 séances par semaine de 6 × 5 min au seuil respiratoire : les intervalles à 60 tr/min en côte ont augmenté la puissance sur 20 min en côte (+4,4 %) et à plat (+1,5 %) ; ceux à 100 tr/min à plat n'ont pas amélioré la puissance en côte ; les auteurs y voient l'intérêt de forces plus élevées.\n- **Basse cadence chez des vétérans** : Kristoffersen et coll. (*Front Physiol*, 2014), 22 cyclistes vétérans (47 ans), 12 semaines d'intervalles à 40 tr/min à intensité modérée : **aucun effet** sur la capacité aérobie, la puissance, le rendement ou la force ; le groupe à cadence libre a progressé en VO2max et en puissance.",
    "regles": "- Laisser le cycliste rouler à **sa cadence naturelle** (souvent 85 à 95 tr/min) sur le plat, et ne pas lui imposer 100 ou plus.\n- En **côte**, accepter une cadence plus basse, mais **éviter les très gros braquets à basse cadence avec un genou sensible** ([[velo-douleurs-genou]]).\n- Les intervalles à basse cadence sont une **option facultative** pour un cycliste entraîné sans douleur ; ne pas les présenter comme indispensables.\n- Pour les **débutants**, mieux vaut d'abord **tourner les jambes** (cadence facile) que travailler la force à basse cadence.",
    "pieges": "- Croire qu'une haute cadence est « meilleure pour tout le monde ».\n- Faire des efforts à 40 tr/min avec un genou fragile.\n- Confondre cadence choisie et cadence efficace : elles peuvent différer.",
    "sources": [
      {
        "titre": "Foss & Hallén, Cadence and performance in elite cyclists (Eur J Appl Physiol, 2005)",
        "url": "https://doi.org/10.1007/s00421-004-1226-y"
      },
      {
        "titre": "Leirdal & Ettema, The relationship between cadence, pedalling technique and gross efficiency in cycling (Eur J Appl Physiol, 2011)",
        "url": "https://doi.org/10.1007/s00421-011-1914-3"
      },
      {
        "titre": "Whitty et al., The effect of low- vs high-cadence interval training on the freely chosen cadence and performance in endurance-trained cyclists (Appl Physiol Nutr Metab, 2016)",
        "url": "https://doi.org/10.1139/apnm-2015-0562"
      },
      {
        "titre": "Nimmerichter et al., Effects of low and high cadence interval training on power output in flat and uphill cycling time-trials (Eur J Appl Physiol, 2012)",
        "url": "https://doi.org/10.1007/s00421-011-1957-5"
      },
      {
        "titre": "Kristoffersen et al., Low cadence interval training at moderate intensity does not improve cycling performance in highly trained veteran cyclists (Front Physiol, 2014)",
        "url": "https://doi.org/10.3389/fphys.2014.00034"
      }
    ],
    "voirAussi": [
      "velo-douleurs-genou"
    ]
  },
  {
    "id": "velo-chaleur",
    "dossier": "velo",
    "theme": "environnement",
    "titre": "Rouler par forte chaleur : effets sur la puissance et acclimatation",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "chaleur",
      "forte chaleur",
      "acclimatation",
      "température",
      "puissance en chaleur",
      "contre-la-montre",
      "coup de chaleur",
      "sueur",
      "plasma",
      "température corporelle",
      "été",
      "canicule",
      "immersion chaude"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- La chaleur **fait baisser la puissance** que l'on tient sur un effort long : sur un contre-la-montre de 40 km, des cyclistes ont perdu environ **13 %** de puissance à 35 °C par rapport à 20 °C, avec une température du corps qui monte à près de **39,8 °C**.\n- **Deux semaines d'acclimatation** (rouler dans la chaleur) suffisent à **retrouver un temps proche de celui obtenu au frais**, quand on est dans la chaleur.\n- Le bénéfice **au frais** est **discuté** : une étude trouve un gain de VO2max, une autre **aucun**.\n- La chaleur est aussi un **risque de santé** : il faut savoir reconnaître les signes d'alerte et ne pas se forcer.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 8 à 20 cyclistes, hommes entraînés ; un essai sur des coureurs.)*\n- **Coût de la chaleur** : Périard et coll. (*Exp Physiol*, 2011), 8 cyclistes, 40 km : 64,3 min à 35 °C (242 W) contre 59,8 min à 20 °C (279 W) ; la puissance baisse dès 20 min ; température rectale 39,8 °C contre 38,9 °C ; fréquence cardiaque plus haute de 8 battements. La revue de Junge (2016) donne en moyenne −15 % de puissance au-dessus de 30 °C.\n- **Acclimatation en conditions réelles** : Racinais et coll. (*Med Sci Sports Exerc*, 2015), 9 cyclistes, contre-la-montre de 43,4 km à environ 37 °C aux jours 1, 6 et 14 : 77 min le premier jour, 69 min le sixième ; après 2 semaines, les cyclistes terminent **dans un temps similaire à celui du frais** ; non acclimatés, ils subissent une chute de puissance marquée.\n- **Acclimatation et frais** : Lorenzo et coll. (*J Appl Physiol*, 2010), 12 cyclistes entraînés, 10 jours à 40 °C (environ 50 % de la VO2max) contre 8 témoins à 13 °C : +5 % de VO2max au frais (13 °C), +8 % en chaud, et +6 % de performance au contre-la-montre au frais. **Mais** Karlsen et coll. (*Scand J Med Sci Sports*, 2015), 18 cyclistes, 2 semaines à environ 35 °C : performance en chaleur +16 %, **pas de changement** de VO2max ni de performance au frais. Les résultats se contredisent.\n- **Immersion chaude après l'effort** : Zurawlew et coll. (*Scand J Med Sci Sports*, 2016), 17 hommes (coureurs sur tapis, non cyclistes), 6 jours de 40 min de course suivis d'une immersion à 40 °C : température corporelle plus basse, +4,9 % de performance au chaud, pas au frais.\n- **Cadre** : Junge et coll. (*Temperature*, 2016) : l'effet de la chaleur dépend de l'acclimatation et surtout du **vent généré par la vitesse ou l'air environnant** ([[velo-pacing-cm]]).",
    "regles": "- **Chaleur forte** : conseiller de **baisser la cible de puissance et de la durée**, de rouler **tôt le matin ou tard**, d'emporter **plus à boire** ([[velo-hydratation]]), de se protéger du soleil.\n- Pour une **épreuve prévue dans la chaleur** : proposer **10 à 14 jours d'exposition progressive** (séances faciles à modérées à la chaleur), en prévenant que c'est **d'abord utile pour la chaleur**, pas pour progresser au frais.\n- **Signes d'alerte** (vertiges, nausées, frissons, confusion, arrêt de la transpiration, mal de tête violent) : arrêter, mettre à l'ombre, boire, **appeler les secours** en cas de doute.\n- Ne pas accepter qu'un utilisateur s'entraîne dur par canicule ; le plan peut **déplacer ou alléger** les séances ([[chaleur-altitude]]).",
    "pieges": "- Garder les mêmes cibles de puissance par 35 °C que par 15 °C.\n- Considérer que « chaleur = progrès » : l'effet au frais est discuté.\n- Oublier que l'air immobile (home trainer sans ventilateur) rend la chaleur bien plus coûteuse.",
    "sources": [
      {
        "titre": "Périard et al., Cardiovascular strain impairs prolonged self-paced exercise in the heat (Exp Physiol, 2011)",
        "url": "https://doi.org/10.1113/expphysiol.2010.054213"
      },
      {
        "titre": "Racinais et al., Effect of heat and heat acclimatization on cycling time trial performance and pacing (Med Sci Sports Exerc, 2015)",
        "url": "https://doi.org/10.1249/mss.0000000000000428"
      },
      {
        "titre": "Lorenzo et al., Heat acclimation improves exercise performance (J Appl Physiol, 2010)",
        "url": "https://doi.org/10.1152/japplphysiol.00495.2010"
      },
      {
        "titre": "Karlsen et al., Heat acclimatization does not improve VO2max or cycling performance in a cool climate in trained cyclists (Scand J Med Sci Sports, 2015)",
        "url": "https://doi.org/10.1111/sms.12409"
      },
      {
        "titre": "Zurawlew et al., Post-exercise hot water immersion induces heat acclimation and improves endurance exercise performance in the heat (Scand J Med Sci Sports, 2016)",
        "url": "https://doi.org/10.1111/sms.12638"
      },
      {
        "titre": "Junge et al., Prolonged self-paced exercise in the heat - environmental factors affecting performance (Temperature, 2016)",
        "url": "https://doi.org/10.1080/23328940.2016.1216257"
      }
    ],
    "voirAussi": [
      "velo-pacing-cm",
      "velo-hydratation",
      "chaleur-altitude"
    ]
  },
  {
    "id": "velo-chutes-securite",
    "dossier": "velo",
    "theme": "sante",
    "titre": "Chutes et sécurité à vélo : blessures fréquentes, casque, facteurs de risque",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "chute",
      "accident",
      "casque",
      "sécurité",
      "fracture",
      "clavicule",
      "blessure traumatique",
      "route",
      "circulation",
      "traumatisme crânien",
      "risque",
      "cyclisme sur route"
    ],
    "preuve": "etabli",
    "maj": "2026-11-13",
    "essentiel": "- Les blessures du cyclisme sur route sont surtout **traumatiques** : **écorchures et plaies (40 à 60 %)**, **fractures (6 à 15 %, la clavicule en tête)**, traumatismes de la tête (5 à 15 %). Les **membres supérieurs** sont plus touchés que les membres inférieurs ; les **amateurs** semblent plus exposés que les professionnels.\n- Le **casque réduit nettement** le risque de blessure à la tête en cas de chute ou d'accident (environ 50 % pour toute blessure à la tête, environ 70 % pour une blessure grave), d'après une méta-analyse de 40 études.\n- Les accidents **graves** sont plus fréquents : à partir de 50 ans, sans casque, la nuit sur route non éclairée, sur route limitée à 70 km/h et plus, en virage, en rase campagne.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu.)*\n- **Revue des blessures** : Rooney et coll. (*BMJ Open Sport Exerc Med*, 2020), revue systématique de 12 études : répartition ci-dessus ; la clavicule est la fracture la plus fréquente ; pas de méta-analyse faute de méthodes comparables.\n- **Tour de France** : Haeberle et coll. (*Orthop J Sports Med*, 2018), 1 584 engagements sur 8 ans : 259 abandons (16 %), dont 138 pour traumatisme aigu, dont 49 % de fractures.\n- **Casque** : Olivier et Creighton (*Int J Epidemiol*, 2017), méta-analyse de 40 études, plus de 64 000 cyclistes blessés : le casque est associé à une baisse des blessures à la tête (OR 0,49), des blessures graves à la tête (OR 0,31), du visage (OR 0,67) et mortelles (OR 0,35) ; pas d'effet net sur le cou.\n- **Facteurs de gravité** : Boufous et coll. (*Accid Anal Prev*, 2012), 6 432 accidents de cyclistes à Victoria (Australie), 33,9 % graves : risque accru à partir de 50 ans, sans casque, de nuit sans éclairage, sur routes ≥ 70 km/h, en virage, en rase campagne, en collision frontale ou en sortie de route.\n- **Selon le type de pratique** : Amoros et coll. (*BMC Public Health*, 2011), 13 684 blessés à vélo dans le Rhône (France) : 17 % des adultes et adolescents blessés hors agglomération l'ont été dans une collision avec un véhicule motorisé ; 10,9 % de blessures graves hors agglomération contre 7,2 % en ville ; les collisions avec un véhicule donnent plus de blessures internes.",
    "regles": "- **Recommander le casque** à tous, sans moraliser : c'est la mesure la mieux documentée.\n- Rappeler **éclairage, visibilité** et prudence **de nuit, en virage, en descente et sur routes rapides**.\n- Après une chute **avec choc à la tête**, perte de connaissance, maux de tête, vomissements, confusion ou douleur intense (clavicule, poignet, hanche) : **arrêter la séance et consulter** ; ne pas reprendre des séances intenses sans avis médical.\n- Après une chute sans gravité : **laisser passer 24 à 48 h** avant d'évaluer les douleurs ; replanifier avec un plan allégé si besoin.\n- Éviter de planifier des **séances dures en descente technique ou sur route mouillée** ; privilégier la route connue ou le home trainer quand les conditions sont mauvaises.",
    "pieges": "- Minimiser une chute « sans mal » : certaines fractures se découvrent le lendemain.\n- Rouler de nuit sans éclairage sérieux.\n- Penser que les cyclistes expérimentés ne chutent pas : l'étude du Tour de France montre le contraire.",
    "sources": [
      {
        "titre": "Rooney et al., 'As easy as riding a bike': a systematic review of injuries and illness in road cycling (BMJ Open Sport Exerc Med, 2020)",
        "url": "https://doi.org/10.1136/bmjsem-2020-000840"
      },
      {
        "titre": "Haeberle et al., Prevalence and Epidemiology of Injuries Among Elite Cyclists in the Tour de France (Orthop J Sports Med, 2018)",
        "url": "https://doi.org/10.1177/2325967118793392"
      },
      {
        "titre": "Olivier & Creighton, Bicycle injuries and helmet use: a systematic review and meta-analysis (Int J Epidemiol, 2017)",
        "url": "https://doi.org/10.1093/ije/dyw153"
      },
      {
        "titre": "Boufous et al., Risk factors for severe injury in cyclists involved in traffic crashes in Victoria, Australia (Accid Anal Prev, 2012)",
        "url": "https://doi.org/10.1016/j.aap.2012.03.011"
      },
      {
        "titre": "Amoros et al., The injury epidemiology of cyclists based on a road trauma registry (BMC Public Health, 2011)",
        "url": "https://doi.org/10.1186/1471-2458-11-653"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "velo-courbe-puissance",
    "dossier": "velo",
    "theme": "mesure",
    "titre": "Courbe de puissance et profil du cycliste (records par durée)",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "courbe de puissance",
      "record de puissance",
      "profil de puissance",
      "5 secondes",
      "1 minute",
      "5 minutes",
      "20 minutes",
      "sprinteur",
      "grimpeur",
      "rouleur",
      "RPP",
      "puissance maximale moyenne",
      "MMP",
      "signature"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- La **courbe de puissance** est la meilleure puissance moyenne que le cycliste a produite pour chaque durée (5 s, 1 min, 5 min, 20 min, 1 h…). Elle a la forme d'une hyperbole qui descend vite puis s'aplatit.\n- Elle est une **« signature »** du cycliste : un sprinteur a des records élevés sur les durées très courtes, un grimpeur sur les durées de 5 à 20 minutes.\n- Elle se construit **sur la saison à partir de séances et de courses**, pas à partir d'un seul test : la puissance « de pointe » sur 5 secondes ou 5 minutes dépend de la fraîcheur et de la motivation ce jour-là.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu.)*\n- **Profil et spécialités** : Pinot et Grappe (*Int J Sports Med*, 2011), 17 cyclistes (9 professionnels, 8 élites) suivis 10 mois avec un capteur de puissance : la courbe de records est hyperbolique et reflète le type de coureur (sprinteurs : record élevé en zone 5 ; grimpeurs : record élevé en zones 2-3 ; grimpeurs et rouleurs : zone 1 plus haute que les sprinteurs). Les auteurs la décrivent comme une « signature » de la capacité physique.\n- **Test labo contre course** : Quod et coll. (*Int J Sports Med*, 2010), 10 cyclistes masculins : un test de profil de puissance en laboratoire donne les mêmes résultats que la meilleure puissance moyenne relevée en course sur des durées de 60 à 600 s, et les mêmes estimations de CP et de W′.\n- **Revue méthodologique** : Leo, Spragg, Podlogar, Lawley, Mujika (*Eur J Appl Physiol*, 2022) : pour un profil fiable, il faut des tests de terrain structurés (nombre d'essais, récupération, pente, analyse des données) ; **éviter les prédictions à partir d'un seul effort** comme la FTP ; la CP et W′ se tirent du modèle à deux paramètres.\n- **La courbe baisse quand on est fatigué** : Clark et coll. (*J Appl Physiol*, 2019), 16 participants : après 2 h d'effort soutenu, la puissance de fin de test de 3 min est 9 % plus basse ; ce n'est pas le cas après 40 ou 80 min (voir [[velo-puissance-critique]]).\n- **Exigences d'une course à étapes** : Sanders et Heijboer (*Eur J Sport Sci*, 2019), 9 professionnels pendant un Giro : l'intensité, mesurée par la fréquence cardiaque et la puissance, est la plus haute en contre-la-montre, la plupart du temps passé en zone de haute intensité.",
    "regles": "- Lire la courbe **sur 24 mois** (c'est ce que fait l'application) : les records anciens ne disent plus où en est la personne ; les très récents peuvent être incomplets.\n- Comparer les rapports entre durées (par exemple 5 min / 20 min) pour deviner ce qui limite, **seulement s'il y a au moins quelques courbes** ; sinon demander plutôt que supposer.\n- Ne **jamais** conclure d'une seule sortie : « tu as un faible record sur 5 min » peut être une sortie sans effort maximal.\n- Une courbe plus basse sur les durées longues après une longue sortie est attendue, pas un recul de forme.",
    "pieges": "- Prendre un record isolé (sprint de 5 s en descente, par exemple) pour une capacité durable.\n- Comparer deux capteurs ou deux saisons sans tenir compte de la calibration des capteurs et du poids.\n- Oublier que les durées de 5 à 20 minutes demandent un effort réellement maximal pour apparaître sur la courbe.",
    "sources": [
      {
        "titre": "Pinot & Grappe, The record power profile to assess performance in elite cyclists (Int J Sports Med, 2011)",
        "url": "https://doi.org/10.1055/s-0031-1279773"
      },
      {
        "titre": "Quod et al., The power profile predicts road cycling MMP (Int J Sports Med, 2010)",
        "url": "https://doi.org/10.1055/s-0030-1247528"
      },
      {
        "titre": "Leo et al., Power profiling and the power-duration relationship in cycling: a narrative review (Eur J Appl Physiol, 2022)",
        "url": "https://doi.org/10.1007/s00421-021-04833-y"
      },
      {
        "titre": "Clark et al., Dynamics of the power-duration relationship during prolonged endurance exercise and influence of carbohydrate ingestion (J Appl Physiol, 2019)",
        "url": "https://doi.org/10.1152/japplphysiol.00207.2019"
      },
      {
        "titre": "Sanders & Heijboer, Physical demands and power profile of different stage types within a cycling grand tour (Eur J Sport Sci, 2019)",
        "url": "https://doi.org/10.1080/17461391.2018.1554706"
      },
      {
        "titre": "Poole et al., Critical Power: An Important Fatigue Threshold in Exercise Physiology (Med Sci Sports Exerc, 2016)",
        "url": "https://doi.org/10.1249/mss.0000000000000939"
      }
    ],
    "voirAussi": [
      "velo-puissance-critique"
    ]
  },
  {
    "id": "velo-densite-osseuse",
    "dossier": "velo",
    "theme": "sante",
    "titre": "Cyclisme et densité osseuse : un sport sans impact, des os à surveiller",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "densité osseuse",
      "os",
      "ostéopénie",
      "ostéoporose",
      "sport sans impact",
      "cycliste vétéran",
      "musculation",
      "impact",
      "DXA",
      "fracture",
      "déficit d'énergie",
      "colonne lombaire"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Le vélo est excellent pour le cœur mais **ne donne presque aucun stimulus aux os** : c'est un sport **sans impact**. Chez les cyclistes de route entraînés de façon régulière, plusieurs études trouvent une **densité osseuse plus basse** que chez les coureurs ou des personnes de référence, surtout à la **colonne lombaire** et au **col du fémur**.\n- Chez des cyclistes **vétérans**, la densité osseuse baisse plus vite que chez des non-sportifs sur 7 ans ; ceux qui font de la **musculation ou des exercices à impact** perdent moins d'os.\n- Un **déficit d'énergie** chronique (manger trop peu pour son entraînement) aggrave le risque : voir [[energie-reds]].",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; études transversales ou petits suivis, majoritairement des hommes.)*\n- **Revue** : Olmedillas et coll. (*BMC Medicine*, 2012), revue de 31 études : les cyclistes adultes de route qui s'entraînent régulièrement ont une **faible densité osseuse** à des endroits clés (par exemple la colonne lombaire) ; le VTT ou la combinaison avec d'autres sports atténuent l'effet ; le cyclisme sur route ne semble pas procurer de bénéfice osseux notable.\n- **Cyclistes contre coureurs** : Rector et coll. (*Metabolism*, 2008), 27 cyclistes et 16 coureurs : densité osseuse plus basse de tout le corps et de la colonne chez les cyclistes ; 63 % des cyclistes avaient une ostéopénie de la colonne ou de la hanche contre 19 % des coureurs ; 7 fois plus de risque d'ostéopénie de la colonne.\n- **Professionnels** : Campion et coll. (*Int J Sports Med*, 2010), 30 cyclistes professionnels contre 30 hommes de référence : densité plus basse sur presque tous les sites, **−18 % au col du fémur**.\n- **Évolution chez les vétérans** : Nichols et Rauh (*J Strength Cond Res*, 2011), 19 cyclistes vétérans et 18 non-sportifs sur 7 ans : déclin plus grand de la densité chez les cyclistes ; ceux qui pratiquaient de la musculation ou des exercices à impact perdaient moins d'os ; 84 % puis 89 % des cyclistes étaient en ostéopénie ou ostéoporose.\n- **Cyclistes d'élite et musculation** : Klomsten Andersen et coll. (*BMJ Open Sport Exerc Med*, 2018), 19 cyclistes et 21 coureurs d'élite norvégiens : 10 cyclistes sur 19 avaient une densité basse malgré de la musculation lourde des jambes ; le type de sport était le seul facteur associé.\n- **Énergie** : Viner et coll. (*Int J Sport Nutr Exerc Metab*, 2015), 10 cyclistes avec densité plus basse que prévu : 90 % avaient un déficit d'énergie pendant au moins une période de la saison, 70 % sur toute la saison ; l'apport en glucides était bas.",
    "regles": "- Pour un cycliste **de longue date, surtout vétéran, ou avec fractures antérieures** : **recommander d'ajouter de la musculation et des exercices à impact** (marche rapide, course, sauts adaptés) et de **parler à un médecin** d'une mesure de la densité osseuse si facteurs de risque.\n- Rappeler que le **calcium, la vitamine D et un apport énergétique suffisant** comptent ; **ne jamais donner de conseils de régime ni de supplémentation** : orienter vers un professionnel ([[energie-reds]]).\n- Pour un **cycliste femme** ou un cycliste avec cycle perturbé, apport insuffisant ou fractures de fatigue : conseiller un avis médical sans attendre.\n- Ne pas dire « le vélo abîme les os » : dire qu'il **ne les renforce pas** et qu'il faut le compléter.",
    "pieges": "- Considérer le vélo comme un sport « complet ».\n- Ne faire que du vélo pendant des années sans autre stimulus.\n- Tirer de petites études sur des hommes des conclusions sur les femmes ou les jeunes.",
    "sources": [
      {
        "titre": "Olmedillas et al., Cycling and bone health: a systematic review (BMC Med, 2012)",
        "url": "https://doi.org/10.1186/1741-7015-10-168"
      },
      {
        "titre": "Rector et al., Participation in road cycling vs running is associated with lower bone mineral density in men (Metabolism, 2008)",
        "url": "https://doi.org/10.1016/j.metabol.2007.09.005"
      },
      {
        "titre": "Campion et al., Bone status in professional cyclists (Int J Sports Med, 2010)",
        "url": "https://doi.org/10.1055/s-0029-1243616"
      },
      {
        "titre": "Nichols & Rauh, Longitudinal changes in bone mineral density in male master cyclists and nonathletes (J Strength Cond Res, 2011)",
        "url": "https://doi.org/10.1519/jsc.0b013e3181c6a116"
      },
      {
        "titre": "Klomsten Andersen et al., Bone health in elite Norwegian endurance cyclists and runners: a cross-sectional study (BMJ Open Sport Exerc Med, 2018)",
        "url": "https://doi.org/10.1136/bmjsem-2018-000449"
      },
      {
        "titre": "Viner et al., Energy Availability and Dietary Patterns of Adult Male and Female Competitive Cyclists With Lower Than Expected Bone Mineral Density (Int J Sport Nutr Exerc Metab, 2015)",
        "url": "https://doi.org/10.1123/ijsnem.2015-0073"
      }
    ],
    "voirAussi": [
      "energie-reds"
    ]
  },
  {
    "id": "velo-douleurs-dos",
    "dossier": "velo",
    "theme": "sante",
    "titre": "Douleurs de dos du cycliste : fréquence, facteurs et prévention (orientation)",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "douleur de dos",
      "lombalgie",
      "bas du dos",
      "posture",
      "flexion lombaire",
      "gainage",
      "cintre",
      "position",
      "cycliste",
      "endurance du dos",
      "douleur lombaire",
      "orientation"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Les **douleurs du bas du dos** sont courantes chez les cyclistes : dans une enquête de 1 274 cyclistes amateurs italiens, **55 %** en ont déjà eu dans leur vie, **26,5 %** sur les 12 derniers mois.\n- Les études observent, chez les cyclistes douloureux, **plus de flexion lombaire**, **une moindre endurance des muscles du dos** et des **muscles profonds du tronc plus fins**. Elles ne prouvent pas que ce soit la cause (ce sont des comparaisons après coup).\n- Ce qui semble protéger (association, pas preuve) : **être suivi par un entraîneur ou suivre un plan** et **avoir fait un travail spécifique du pédalage**.\n- Le coach **n'établit pas de diagnostic** : il oriente vers un professionnel si la douleur persiste, irradie ou s'accompagne d'autres symptômes.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons petits ; observations plus qu'essais.)*\n- **Revue** : Streisfeld et coll. (*Sports Health*, 2017), revue systématique de 8 études : une **position basse du cintre** s'accompagne de plus de flexion lombo-sacrée ; chez les cyclistes douloureux, déséquilibres d'activation des muscles du tronc, **moindre endurance des extenseurs du dos** et plus de flexion lombaire ; les auteurs concluent à un lien possible entre posture fléchie prolongée et douleur de surmenage.\n- **Sur le terrain** : Van Hoof et coll. (*Man Ther*, 2012), 8 cyclistes douloureux et 9 sans, 2 h de vélo en extérieur : ceux avec douleur chronique ont le bas du dos **plus fléchi** et leur douleur **augmente** nettement au cours des 2 h.\n- **Muscles du tronc** : Rostami et coll. (*J Back Musculoskelet Rehabil*, 2015), 14 cyclistes de VTT de compétition douloureux et 24 témoins : le muscle transverse de l'abdomen et les multifides sont plus fins chez les douloureux, et l'**endurance du dos** est plus faible ; pas de différence de souplesse ni de force maximale.\n- **Activation** : Sampieri et coll. (*Eur J Appl Physiol*, 2025), 10 cyclistes avec lombalgie récente et 11 sans : à 100 % de la FTP, les muscles du bas du dos s'activent plus et de façon moins homogène chez les douloureux.\n- **Kilométrage** : Schultz et Gordon (*Int J Exerc Sci*, 2010), 66 cyclistes de loisir : ceux qui roulent **160 km ou plus par semaine** ont 3,6 fois plus de risque de déclarer une lombalgie (intervalle de confiance large : 1,3 à 10,2).\n- **Enquête** : Battista et coll. (*Sports Med Open*, 2021), 1 274 cyclistes amateurs : prévalence de 55,1 % dans la vie, 26,5 % sur 12 mois, 10,8 % sur 4 semaines ; une lombalgie **avant** de faire du vélo multiplie par 4,2 le risque ; être suivi par un coach ou un plan (OR 0,53) et avoir fait un travail spécifique du pédalage (OR 0,69) sont associés à moins de lombalgies.",
    "regles": "- À l'annonce d'un mal de dos à vélo : demander **où, depuis quand, et si la douleur irradie dans la jambe, s'accompagne d'engourdissement, de faiblesse, de fièvre ou d'une perte de poids**. Ces signes, ou une douleur **qui dure** ou qui **réveille la nuit**, demandent **un avis médical** sans attendre.\n- Proposer **d'alléger** (moins de séances longues, pauses debout) et de **faire vérifier la position** ([[velo-position-ajustement]]).\n- Du **gainage et de l'endurance des muscles du dos** sont des pistes raisonnables pour la prévention, sans les présenter comme un traitement ([[force-pour-endurants]]).\n- Le profil « douleur de dos persistante » relève du suivi du profil du coureur : rester sur du facile et ne pas augmenter le volume.",
    "pieges": "- Confondre fatigue musculaire normale et douleur qui s'installe.\n- Régler le cintre plus bas « pour l'aéro » avec un dos déjà sensible.\n- Interpréter les associations d'enquêtes comme des causes.",
    "sources": [
      {
        "titre": "Streisfeld et al., Relationship Between Body Positioning, Muscle Activity, and Spinal Kinematics in Cyclists With and Without Low Back Pain: A Systematic Review (Sports Health, 2017)",
        "url": "https://doi.org/10.1177/1941738116676260"
      },
      {
        "titre": "Van Hoof et al., Comparing lower lumbar kinematics in cyclists with low back pain (flexion pattern) versus asymptomatic controls (Man Ther, 2012)",
        "url": "https://doi.org/10.1016/j.math.2012.02.012"
      },
      {
        "titre": "Rostami et al., Ultrasound assessment of trunk muscles and back flexibility, strength and endurance in off-road cyclists with and without low back pain (J Back Musculoskelet Rehabil, 2015)",
        "url": "https://doi.org/10.3233/bmr-140559"
      },
      {
        "titre": "Sampieri et al., Alterations in magnitude and spatial distribution of erector spinae muscle activity in cyclists with a recent history of low back pain (Eur J Appl Physiol, 2025)",
        "url": "https://doi.org/10.1007/s00421-024-05628-7"
      },
      {
        "titre": "Schultz & Gordon, Recreational cyclists: The relationship between low back pain and training characteristics (Int J Exerc Sci, 2010)",
        "url": "https://doi.org/10.70252/hcfg8805"
      },
      {
        "titre": "Battista et al., Prevalence, Characteristics, Association Factors of and Management Strategies for Low Back Pain Among Italian Amateur Cyclists (Sports Med Open, 2021)",
        "url": "https://doi.org/10.1186/s40798-021-00370-2"
      }
    ],
    "voirAussi": [
      "velo-position-ajustement",
      "force-pour-endurants"
    ]
  },
  {
    "id": "velo-douleurs-genou",
    "dossier": "velo",
    "theme": "sante",
    "titre": "Douleurs de genou du cycliste : ce qu'on sait des causes (orientation)",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "douleur de genou",
      "syndrome fémoro-patellaire",
      "genou antérieur",
      "hauteur de selle",
      "cales",
      "surcharge",
      "cycliste",
      "genou",
      "rotule",
      "pédalage",
      "blessure de surmenage",
      "orientation"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Le **genou** est la principale zone de blessure de surmenage du cycliste, et le **syndrome fémoro-patellaire** (douleur à l'avant du genou, autour de la rotule) en est le diagnostic le plus fréquent dans la revue des blessures du cyclisme sur route.\n- Les causes **ne sont pas claires** : les études comparent des cyclistes avec et sans douleur après coup, ce qui ne permet pas de dire ce qui provoque la douleur. Les pistes : **position du genou**, **réglage de la selle**, **activation des muscles de la cuisse**, **charge d'entraînement**.\n- Le coach **n'établit aucun diagnostic**. Il aide à repérer un signal d'alerte, propose d'alléger et **oriente vers un professionnel de santé** quand la douleur persiste.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons petits, études d'observation.)*\n- **Fréquence** : Rooney, Sarriegui, Heron (*BMJ Open Sport Exerc Med*, 2020), revue systématique de 12 études sur le cyclisme sur route : le syndrome fémoro-patellaire est le diagnostic de surmenage le plus fréquent ; les blessures de traumatisme (peau, clavicule) dominent globalement, mais pour le surmenage c'est le genou.\n- **Facteurs associés** : Bini et Flores Bini (*Open Access J Sports Med*, 2018), revue systématique de 11 études : les cyclistes avec douleur de genou présentent plus d'**adduction du genou** (genou qui part vers l'intérieur), plus de dorsiflexion de cheville et une **activation différente** du vaste interne et du vaste externe de la cuisse ; pas de différence d'angle de flexion ni de forces fémoro-tibiales ; les résultats sont **limités** (études rétrospectives, types de douleur mélangés).\n- **Activation musculaire** : Dieter et coll. (*Med Sci Sports Exerc*, 2014), 7 cyclistes avec syndrome fémoro-patellaire et 10 sans : le moment où les muscles de la cuisse s'activent et se relâchent est différent chez les cyclistes douloureux (différences significatives sur la fin d'activation du vaste interne/externe et sur le début d'activation des ischio-jambiers).\n- **Hauteur de selle** : Bini, Hume, Croft (*Sports Med*, 2011), revue de 62 références : les méthodes pour régler la selle sont variées et non établies ; une selle plus basse semble augmenter la force de compression à l'arrière de la rotule ; des changements de moins de 4 % de la hauteur ne semblent pas modifier le risque de blessure ni la performance.\n- **Confort et genou** : Priego Quesada et coll. (*J Sports Sci*, 2017), 20 cyclistes, 45 min à 50 % de la puissance maximale : une flexion du genou plus grande (selle trop basse) augmente la fatigue et la douleur ressentie à l'avant de la cuisse et du genou.",
    "regles": "- Si l'utilisateur signale une douleur de genou à vélo : **demander depuis quand, où exactement et si elle persiste au repos ou dans la vie quotidienne**. Une douleur qui **persiste, gonfle, bloque le genou ou réveille la nuit** appelle **un avis médical** (médecin du sport, kinésithérapeute) avant de reprendre.\n- Proposer **d'alléger** (séances plus courtes et faciles, moins de côtes à faible cadence) et de **faire vérifier ses réglages** par un professionnel ([[velo-position-ajustement]]), sans promettre que cela réglera la douleur.\n- Ne **jamais** annoncer un diagnostic ni prescrire un exercice de soin ; pas de conseil de traitement.\n- Un historique de blessure au genou relève du **profil du coureur** (blessure active ou récente) : le plan reste facile ([[reprise-apres-arret]]).",
    "pieges": "- Régler la selle « à vue » en changeant plusieurs paramètres à la fois : on ne sait plus ce qui aide.\n- Pousser un gros braquet à basse cadence en côte avec un genou sensible.\n- Poursuivre malgré la douleur en espérant qu'elle passe.",
    "sources": [
      {
        "titre": "Rooney et al., 'As easy as riding a bike': a systematic review of injuries and illness in road cycling (BMJ Open Sport Exerc Med, 2020)",
        "url": "https://doi.org/10.1136/bmjsem-2020-000840"
      },
      {
        "titre": "Bini & Flores Bini, Potential factors associated with knee pain in cyclists: a systematic review (Open Access J Sports Med, 2018)",
        "url": "https://doi.org/10.2147/oajsm.s136653"
      },
      {
        "titre": "Dieter et al., Muscle activation patterns and patellofemoral pain in cyclists (Med Sci Sports Exerc, 2014)",
        "url": "https://doi.org/10.1249/mss.0000000000000153"
      },
      {
        "titre": "Bini et al., Effects of bicycle saddle height on knee injury risk and cycling performance (Sports Med, 2011)",
        "url": "https://doi.org/10.2165/11588740-000000000-00000"
      },
      {
        "titre": "Priego Quesada et al., Effect of bike-fit in the perception of comfort, fatigue and pain (J Sports Sci, 2017)",
        "url": "https://doi.org/10.1080/02640414.2016.1215496"
      }
    ],
    "voirAussi": [
      "velo-position-ajustement",
      "reprise-apres-arret"
    ]
  },
  {
    "id": "velo-durabilite",
    "dossier": "velo",
    "theme": "endurance",
    "titre": "Durabilité : tenir sa puissance après des heures d'effort",
    "sports": [
      "velo",
      "triathlon",
      "course"
    ],
    "motsCles": [
      "durabilité",
      "fatigue",
      "effort prolongé",
      "puissance après fatigue",
      "résistance à la fatigue",
      "VT1",
      "seuil",
      "sortie longue",
      "glucides",
      "oxydation des graisses",
      "cyclosportive",
      "profil physiologique",
      "frais"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- La **durabilité** est la capacité à **conserver ses qualités physiologiques après un effort long** : après 2 à 4 heures de vélo, le seuil et la puissance maximale **baissent**, et pas pareil selon les personnes.\n- Un cycliste peut avoir une bonne FTP « à frais » et **s'effondrer** après 3 heures : la FTP mesurée en forme **surestime** ce qu'il peut faire à la fin d'une longue épreuve.\n- C'est une notion **récente** : on sait la mesurer et elle compte pour la performance, mais **la science ne dit pas encore avec certitude comment l'entraîner**.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons de 12 à 16 cyclistes.)*\n- **Cadre** : Maunder, Seiler, Mildenhall, Kilding, Plews (*Sports Med*, 2021) : les valeurs mesurées au repos (VO2max, seuils, économie) **changent pendant un effort prolongé** ; les modèles de profil physiologique n'en tiennent pas compte ; ils proposent de quantifier la durabilité (début et ampleur de la dégradation).\n- **Le seuil baisse, non linéairement** : Gallo et coll. (*Eur J Appl Physiol*, 2024), 12 cyclistes entraînés : la puissance au premier seuil ventilatoire (VT1) baisse selon une courbe du second degré chez 11 sur 12 ; le temps avant une baisse de 5 % (139 ± 78 min) est corrélé au temps tenu jusqu'à l'échec (234 ± 66 min) ; les deux sont liés à l'oxydation des graisses mesurée au repos.\n- **Effet sur l'effort intense** : Hamilton et coll. (*Eur J Appl Physiol*, 2024), 13 cyclistes et triathlètes (12 h par semaine) : après 150 min de vélo modéré, la puissance au VT1 baisse de 6 % (211 → 198 W) et la puissance sur 5 min de 9 % (333 → 302 W) ; ceux dont le VT1 résiste le mieux perdent le moins sur 5 min.\n- **Après 2 h de vélo soutenu** : Clark et coll. (*J Appl Physiol*, 2019), 16 participants : la puissance de fin d'un test de 3 min est 9 % plus basse après 2 h, pas après 40 ou 80 min ; **60 g de glucides par heure** préservent la puissance critique mais pas W′ ([[velo-puissance-critique]]).\n- **Comment mesurer** : Hunter et coll. (*Exp Physiol*, 2025) : le résultat dépend de l'intensité et de la durée de l'effort préalable, de la nutrition et de l'environnement ; il faut les contrôler pour comparer deux athlètes ou deux dates.",
    "regles": "- Expliquer pourquoi **les longues sorties** comptent pour préparer une épreuve longue : elles exposent l'organisme à la fatigue de l'effort prolongé. Ne pas affirmer qu'elles « améliorent la durabilité » : les sources lues décrivent le phénomène, pas son entraînement.\n- Pour une épreuve de plus de 3-4 heures, **prévoir les glucides** et **ne pas viser sa puissance « à frais »** : prévoir une allure plus basse en fin d'épreuve.\n- Pour un test de FTP, **le faire frais** ; ne pas déduire de la FTP ce qu'on tiendra à l'heure 5 ([[velo-ftp-tests]]).\n- Ne jamais présenter un chiffre de durabilité comme une mesure fiable : c'est un domaine de recherche en cours.",
    "pieges": "- Confondre durabilité et « endurance » au sens large.\n- Prendre la baisse de 6 à 9 % observée chez 12 à 16 cyclistes bien entraînés pour une règle générale.\n- Oublier que la durabilité change avec la nutrition et la chaleur.",
    "sources": [
      {
        "titre": "Maunder et al., The Importance of 'Durability' in the Physiological Profiling of Endurance Athletes (Sports Med, 2021)",
        "url": "https://doi.org/10.1007/s40279-021-01459-0"
      },
      {
        "titre": "Gallo et al., Power output at the moderate-to-heavy intensity transition decreases in a non-linear fashion during prolonged exercise (Eur J Appl Physiol, 2024)",
        "url": "https://doi.org/10.1007/s00421-024-05440-3"
      },
      {
        "titre": "Hamilton et al., Durability of the moderate-to-heavy-intensity transition is related to the effects of prolonged exercise on severe-intensity performance (Eur J Appl Physiol, 2024)",
        "url": "https://doi.org/10.1007/s00421-024-05459-6"
      },
      {
        "titre": "Hunter et al., Durability as an index of endurance exercise performance: Methodological considerations (Exp Physiol, 2025)",
        "url": "https://doi.org/10.1113/ep092120"
      },
      {
        "titre": "Clark et al., Dynamics of the power-duration relationship during prolonged endurance exercise and influence of carbohydrate ingestion (J Appl Physiol, 2019)",
        "url": "https://doi.org/10.1152/japplphysiol.00207.2019"
      }
    ],
    "voirAussi": [
      "velo-puissance-critique",
      "velo-ftp-tests"
    ]
  },
  {
    "id": "velo-entrainement-a-jeun",
    "dossier": "velo",
    "theme": "nutrition",
    "titre": "S'entraîner à jeun ou avec peu de glucides (« train low », « sleep low »)",
    "sports": [
      "velo",
      "triathlon",
      "course"
    ],
    "motsCles": [
      "à jeun",
      "train low",
      "sleep low",
      "faible disponibilité en glucides",
      "glycogène",
      "périodisation nutritionnelle",
      "mitochondries",
      "adaptations",
      "matin à jeun",
      "restriction de glucides",
      "entraîner à jeun"
    ],
    "preuve": "debattu",
    "maj": "2026-11-13",
    "essentiel": "- « Train low » : faire **certaines** séances avec peu de glucides disponibles (à jeun, ou après une soirée sans glucides), pour pousser les muscles à mieux utiliser les graisses. « Compete high » : on arrive plein de glucides le jour de la course.\n- **Sur le plan cellulaire, ça produit des signaux d'adaptation plus forts.** Sur la **performance**, les essais sont **peu nombreux, petits et contradictoires** : certains montrent un gain, d'autres rien de plus qu'un entraînement avec glucides.\n- Ce n'est **pas une méthode pour tout le monde ni pour maigrir** : la restriction de glucides sans suivi expose à une fatigue, des baisses d'intensité et, à terme, à un déficit d'énergie ([[energie-reds]]).",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 7 à 21 sportifs.)*\n- **Revue** : Bartlett, Hawley, Morton (*Eur J Sport Sci*, 2015) : s'entraîner volontairement avec peu de glucides peut augmenter l'activité d'enzymes mitochondriales, l'oxydation des graisses et parfois la capacité d'effort ; la logique est de faire **quelques séances** « basses » et d'**autres** avec des glucides, pour ne pas diminuer la capacité à les brûler le jour de la course. La stratégie optimale n'est pas connue.\n- **« Sleep low » sur 3 semaines** : Marquet et coll. (*Med Sci Sports Exerc*, 2016), 21 triathlètes : même quantité de glucides par jour (6 g/kg) mais répartie autrement (intervalles le soir avec glucides, nuit sans manger, séance facile le matin à jeun) : amélioration du rendement du pédalage (+11 % contre +1,4 %), de la capacité à intensité très élevée et du 10 km en course à pied.\n- **« Sleep low » sur 1 semaine** : Marquet et coll. (*Nutrients*, 2016), 11 cyclistes : +3,2 % de performance sur 20 km chronométrés, sans changement des marqueurs métaboliques mesurés.\n- **Mais pas de gain sur 4 semaines avec moins de glucides** : Cox et coll. (*J Appl Physiol*, 2010), 16 cyclistes/triathlètes, 28 jours : un groupe « haut » (avec glucides à l'entraînement) et un « bas » ; la performance s'est améliorée d'environ 6 % **dans les deux cas**, avec des différences métaboliques (enzymes, oxydation) mais **pas de différence de progrès**.\n- **Mécanismes mixtes** : Lane et coll. (*J Appl Physiol*, 2015), 7 cyclistes : retarder le repas après l'effort modifie des signaux cellulaires, mais **n'augmente pas** les marqueurs de formation de mitochondries.",
    "regles": "- **Ne jamais proposer** l'entraînement à jeun ou « low » pour perdre du poids, à un débutant, à une personne en reprise, à quelqu'un avec un historique de trouble alimentaire, de fatigue chronique ou de blessure de surmenage : orienter vers un professionnel.\n- Une sortie **facile et courte, le matin, à jeun**, est possible pour qui la tolère ; **jamais** les séances d'intensité, la sortie longue ni la veille d'une course.\n- Ne pas la présenter comme un moyen de progresser plus vite : les essais de performance ne le montrent pas de façon constante.\n- Toujours **manger et boire pendant** les sorties longues et les séances dures ([[velo-glucides-effort]]).\n- Si l'utilisateur ressent des vertiges, une fatigue anormale ou une baisse de forme : arrêter et reprendre une alimentation normale.",
    "pieges": "- Confondre « à jeun » (une séance) et « régime pauvre en glucides » (tout le temps), qui sont des choses différentes.\n- Réduire ses glucides **et** son énergie totale : le risque de déficit énergétique augmente.\n- Conclure de signaux cellulaires à un gain de performance.",
    "sources": [
      {
        "titre": "Bartlett et al., Carbohydrate availability and exercise training adaptation: too much of a good thing? (Eur J Sport Sci, 2015)",
        "url": "https://doi.org/10.1080/17461391.2014.920926"
      },
      {
        "titre": "Marquet et al., Enhanced Endurance Performance by Periodization of Carbohydrate Intake: \"Sleep Low\" Strategy (Med Sci Sports Exerc, 2016)",
        "url": "https://doi.org/10.1249/mss.0000000000000823"
      },
      {
        "titre": "Marquet et al., Periodization of Carbohydrate Intake: Short-Term Effect on Performance (Nutrients, 2016)",
        "url": "https://doi.org/10.3390/nu8120755"
      },
      {
        "titre": "Cox et al., Daily training with high carbohydrate availability increases exogenous carbohydrate oxidation during endurance cycling (J Appl Physiol, 2010)",
        "url": "https://doi.org/10.1152/japplphysiol.00950.2009"
      },
      {
        "titre": "Lane et al., Effects of sleeping with reduced carbohydrate availability on acute training responses (J Appl Physiol, 2015)",
        "url": "https://doi.org/10.1152/japplphysiol.00857.2014"
      }
    ],
    "voirAussi": [
      "energie-reds",
      "velo-glucides-effort"
    ]
  },
  {
    "id": "velo-femmes",
    "dossier": "velo",
    "theme": "profils",
    "titre": "Cyclistes femmes : ce que les études disent de l'entraînement et de la fatigue",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "cyclistes femmes",
      "sexe",
      "différences hommes femmes",
      "fatigue",
      "résistance à la fatigue",
      "caféine",
      "entraînement des femmes",
      "musculation chez les femmes",
      "énergie",
      "professionnelles",
      "puissance critique",
      "volume d'entraînement"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Les **principes d'entraînement sont les mêmes** pour les cyclistes femmes et hommes : les adaptations à l'endurance, à la musculation et à la caféine sont **similaires** dans les études.\n- Quelques **différences réelles** : les femmes semblent mieux **résister à la fatigue des muscles** et récupèrent mieux la fonction du quadriceps après un effort intense ; les cyclistes professionnelles s'entraînent **moins longtemps** mais **plus intensément** que les hommes.\n- Les études sont **moins nombreuses chez les femmes** que chez les hommes : c'est une limite de la connaissance, pas une raison de croire que « ça marche moins ».",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons petits.)*\n- **Relation puissance-durée** : Ansdell et coll. (*J Physiol*, 2020), 18 participants entraînés (8 femmes) : exprimée **relativement** à la puissance maximale d'une épreuve en rampe, la puissance critique et W′ ne diffèrent pas entre sexes, ni le temps tenu à la puissance critique ; les femmes ont une moindre désoxygénation musculaire et de moindres baisses de fonction du quadriceps après l'effort ([[velo-puissance-critique]]).\n- **Entraînement des professionnelles** : van Erp, Sanders, de Koning (*IJSPP*, 2020), 20 hommes et 10 femmes professionnels sur 4 ans : les hommes ont plus de distance, de durée et d'énergie dépensée ; la charge totale est comparable ; les femmes passent **moins de temps en zones 1-2** et **compensent un volume plus bas par plus d'intensité**.\n- **Musculation** : Vikmoen et coll. (*Scand J Med Sci Sports*, 2016), 19 cyclistes : la musculation lourde améliore la puissance sur 40 min, la fraction de VO2max utilisée et l'économie ([[velo-force-musculation]]).\n- **Masse maigre des jambes** : Mujika, Rønnestad, Martin (*IJSPP*, 2016) : chez des cyclistes de compétition, une masse maigre des jambes plus importante est associée à environ 4 à 9 % de puissance maximale moyenne en plus par kilo de masse maigre sur 1 s à 10 min.\n- **Caféine** : Skinner et coll. (*Med Sci Sports Exerc*, 2019), 11 femmes et 16 hommes : 3 mg/kg de caféine améliorent le temps sur un effort fixe chez les femmes (3 863 → 3 757 s) comme chez les hommes, avec un effet de même ampleur.\n- **Énergie et os** : Viner et coll. (*Int J Sport Nutr Exerc Metab*, 2015), 6 hommes et 4 femmes cyclistes à densité osseuse basse : le déficit d'énergie touche les deux sexes ([[velo-densite-osseuse]], [[energie-reds]]).",
    "regles": "- **Ne pas adapter le plan à un cliché** : mêmes méthodes d'entraînement, mêmes zones calculées sur **ses** données.\n- Tenir compte des **informations que la cycliste donne** (cycle, contraception, grossesse) selon ses réglages ([[cycle-menstruel]]) ; ne pas supposer.\n- Être vigilant sur l'**apport énergétique** et les signes de déficit (fatigue inhabituelle, cycle perturbé, fractures de fatigue) : orienter vers un professionnel de santé.\n- Dire franchement que certaines recommandations viennent d'études faites **surtout sur des hommes**.",
    "pieges": "- Appliquer à une femme des normes tirées d'hommes sans vérifier ses propres données.\n- Ignorer les signes de déficit d'énergie.\n- Comparer ses watts absolus à ceux d'hommes plutôt que ses watts par kilo et sa progression.",
    "sources": [
      {
        "titre": "Ansdell et al., Sex differences in fatigability following exercise normalised to the power-duration relationship (J Physiol, 2020)",
        "url": "https://doi.org/10.1113/jp280031"
      },
      {
        "titre": "van Erp et al., Training Characteristics of Male and Female Professional Road Cyclists: A 4-Year Retrospective Analysis (IJSPP, 2020)",
        "url": "https://doi.org/10.1123/ijspp.2019-0320"
      },
      {
        "titre": "Vikmoen et al., Strength training improves cycling performance, fractional utilization of VO2max and cycling economy in female cyclists (Scand J Med Sci Sports, 2016)",
        "url": "https://doi.org/10.1111/sms.12468"
      },
      {
        "titre": "Mujika et al., Effects of Increased Muscle Strength and Muscle Mass on Endurance-Cycling Performance (IJSPP, 2016)",
        "url": "https://doi.org/10.1123/ijspp.2015-0405"
      },
      {
        "titre": "Skinner et al., Women Experience the Same Ergogenic Response to Caffeine as Men (Med Sci Sports Exerc, 2019)",
        "url": "https://doi.org/10.1249/mss.0000000000001885"
      },
      {
        "titre": "Viner et al., Energy Availability and Dietary Patterns of Adult Male and Female Competitive Cyclists With Lower Than Expected Bone Mineral Density (Int J Sport Nutr Exerc Metab, 2015)",
        "url": "https://doi.org/10.1123/ijsnem.2015-0073"
      }
    ],
    "voirAussi": [
      "velo-puissance-critique",
      "velo-force-musculation",
      "velo-densite-osseuse",
      "energie-reds",
      "cycle-menstruel"
    ]
  },
  {
    "id": "velo-force-musculation",
    "dossier": "velo",
    "theme": "force",
    "titre": "Musculation pour cyclistes : ce qu'elle apporte, comment la placer dans la saison",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "musculation",
      "force",
      "squat",
      "presse",
      "jambes",
      "cyclistes entraînés",
      "surface musculaire",
      "puissance",
      "économie",
      "entretien de la force",
      "musculation en saison",
      "interférence",
      "charges lourdes"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Ajouter de la **musculation lourde des jambes** à l'entraînement habituel de cyclistes entraînés **améliore** la force, la puissance de sprint, la puissance au seuil et la performance sur 40 minutes, **sans prise de poids** notable.\n- Elle aide aussi à **mieux tenir la fin d'un effort long** : après 185 minutes de vélo, la puissance sur 5 minutes progresse chez ceux qui font de la musculation.\n- Pour **garder** les gains pendant la saison, **une séance par semaine** de maintien suffit dans l'étude de référence.\n- Le gain est **moins grand quand on fait beaucoup de vélo en même temps** : l'adaptation de force est atténuée chez les sportifs d'endurance.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 12 à 20 cyclistes bien entraînés, surtout des hommes, sauf Vikmoen.)*\n- **12 semaines, 2 séances par semaine** : Rønnestad et coll. (*Eur J Appl Physiol*, 2010), 20 cyclistes : quatre exercices des jambes, 3 séries de 4 à 10 répétitions maximum, deux fois par semaine pendant 12 semaines : plus de surface musculaire de la cuisse, de force maximale et de puissance au Wingate ; la puissance à 2 mmol/L de lactate et la puissance moyenne sur 40 min progressent (le groupe sans musculation tendait seulement à progresser sur 40 min) ; VO2max équivalente ; **pas de prise de poids**.\n- **Fin d'un effort long** : Rønnestad et coll. (*Scand J Med Sci Sports*, 2011), mêmes cyclistes : après 185 min de vélo à 44 % de la puissance maximale aérobie, la puissance moyenne sur un effort de 5 min passe de 371 à 400 W avec musculation, sans changement sans ; fréquence cardiaque, lactate et effort perçu plus bas pendant la dernière heure.\n- **Entretien en saison** : Rønnestad et coll. (*Eur J Appl Physiol*, 2010), 12 cyclistes : 12 semaines de préparation avec musculation puis **une séance par semaine** pendant 13 semaines de compétition : la surface musculaire et la force sont conservées, et la performance continue de progresser davantage que sans musculation.\n- **Chez les femmes** : Vikmoen et coll. (*Scand J Med Sci Sports*, 2016), 19 cyclistes, 11 semaines : la musculation lourde améliore la puissance sur 40 min, la fraction de VO2max utilisée et l'économie, par plus de muscle quadriceps et un passage de fibres IIAX-IIX vers IIA.\n- **Revue** : Mujika, Rønnestad, Martin (*IJSPP*, 2016) : la musculation chez les cyclistes d'endurance est tolérée, favorise les adaptations utiles et peut améliorer la performance ; l'entretien de la force en saison est essentiel.\n- **Interférence** : Rønnestad et coll. (*Eur J Appl Physiol*, 2012), 18 sujets : chez des cyclistes qui font beaucoup d'endurance, les gains de force et de masse musculaire sont **plus faibles** que chez des personnes qui ne font que de la musculation ([[entrainement-concurrent]]).",
    "regles": "- Proposer la musculation **en période de préparation** (hors des semaines les plus dures du vélo) : **2 séances par semaine** de jambes lourdes (squat, presse, fentes, soulevé de terre roumain), puis **1 séance d'entretien** pendant les épreuves. C'est le protocole des études ; **un débutant doit apprendre les gestes avec un professionnel** avant de charger lourd.\n- Ne pas la planifier la **veille d'une séance dure** à vélo ni juste avant une épreuve.\n- Ne pas promettre de grosses prises de force : l'adaptation est plus lente quand on fait beaucoup d'endurance.\n- Adapter à l'âge, aux douleurs et aux blessures : **jamais** de charges lourdes sans technique ni en cas de douleur articulaire ([[musculation-bases]], [[force-pour-endurants]]).\n- Pour un cycliste très volumineux (> 12 h par semaine) : une séance courte et bien placée plutôt que deux.",
    "pieges": "- Faire de la musculation « légère » à répétitions élevées en pensant renforcer : les essais utilisent des charges lourdes (4 à 10 répétitions maximum).\n- Arrêter la musculation en début de saison et perdre le bénéfice.\n- Faire des séances à bout de forces, puis rouler dur le lendemain.",
    "sources": [
      {
        "titre": "Rønnestad et al., Effect of heavy strength training on thigh muscle cross-sectional area, performance determinants, and performance in well-trained cyclists (Eur J Appl Physiol, 2010)",
        "url": "https://doi.org/10.1007/s00421-009-1307-z"
      },
      {
        "titre": "Rønnestad et al., Strength training improves 5-min all-out performance following 185 min of cycling (Scand J Med Sci Sports, 2011)",
        "url": "https://doi.org/10.1111/j.1600-0838.2009.01035.x"
      },
      {
        "titre": "Rønnestad et al., In-season strength maintenance training increases well-trained cyclists' performance (Eur J Appl Physiol, 2010)",
        "url": "https://doi.org/10.1007/s00421-010-1622-4"
      },
      {
        "titre": "Vikmoen et al., Strength training improves cycling performance, fractional utilization of VO2max and cycling economy in female cyclists (Scand J Med Sci Sports, 2016)",
        "url": "https://doi.org/10.1111/sms.12468"
      },
      {
        "titre": "Mujika et al., Effects of Increased Muscle Strength and Muscle Mass on Endurance-Cycling Performance (IJSPP, 2016)",
        "url": "https://doi.org/10.1123/ijspp.2015-0405"
      },
      {
        "titre": "Rønnestad et al., High volume of endurance training impairs adaptations to 12 weeks of strength training in well-trained endurance athletes (Eur J Appl Physiol, 2012)",
        "url": "https://doi.org/10.1007/s00421-011-2112-z"
      }
    ],
    "voirAussi": [
      "entrainement-concurrent",
      "musculation-bases",
      "force-pour-endurants"
    ]
  },
  {
    "id": "velo-froid-recuperation",
    "dossier": "velo",
    "theme": "recuperation",
    "titre": "Bain froid et récupération : un petit effet sur les courbatures, utile entre deux efforts rapprochés",
    "sports": [
      "velo",
      "triathlon",
      "course"
    ],
    "motsCles": [
      "bain froid",
      "immersion en eau froide",
      "cryothérapie",
      "récupération",
      "courbatures",
      "glace",
      "récupération active",
      "enchaînement d'efforts",
      "adaptation à l'entraînement",
      "eau à 10-15 degrés"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- L'**immersion en eau froide** (10 à 15 °C, 10 à 15 minutes) soulage **un peu** les courbatures par rapport à ne rien faire, sans effet net sur les **marqueurs objectifs** de récupération.\n- Elle peut **aider à enchaîner deux efforts rapprochés** (par exemple deux manches dans la journée, par forte chaleur) : dans deux études sur cyclistes, la performance du second effort est maintenue après un bain froid et baisse après une récupération active.\n- Utilisée **systématiquement après chaque séance**, elle risque de **freiner une partie des adaptations** à l'entraînement (surtout de force) : à réserver aux moments où la récupération rapide prime.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; beaucoup d'essais sont petits et mal aveuglés : on ne peut pas cacher un bain froid.)*\n- **Courbatures** : Machado et coll. (*Sports Med*, 2016), méta-analyse de 9 essais : le bain froid est légèrement meilleur que la récupération passive pour les courbatures ; la meilleure fenêtre est **11-15 °C et 11-15 min**.\n- **Autres critères** : Hohenauer et coll. (*PLoS One*, 2015), méta-analyse de 36 articles : le froid réduit nettement les courbatures à 24, 48 et 96 h (différence standardisée d'environ −0,7) et l'effort perçu à 24 h ; **aucune preuve** d'effet sur les marqueurs objectifs de récupération sur 96 h ; risque de biais élevé.\n- **Cyclistes, chaleur** : Vaile et coll. (*J Sports Sci*, 2008), 10 cyclistes entraînés : après une récupération active, **4,1 % de travail en moins** au second effort ; aucune différence entre les différents bains froids. Vaile et coll. (*Br J Sports Med*, 2011), 10 sujets : −1,8 % après récupération active contre inchangé (+0,1 %) après le bain froid.\n- **Mécanismes** : White et Wells (*Extrem Physiol Med*, 2013), revue : le froid abaisse la température des tissus et modifie circulation, enflure et conduction nerveuse ; les mécanismes et les protocoles optimaux restent mal définis.\n- **Revue récente** : Kwiecien et McHugh (*Eur J Appl Physiol*, 2021) : le principal bénéfice chez l'humain est la **réduction de la douleur** ; l'usage chronique pendant la musculation **atténue l'effet** de l'entraînement ; le froid est indiqué **quand une récupération rapide est nécessaire entre des efforts**, plutôt qu'après un entraînement de routine.",
    "regles": "- Pour des **courbatures** après un effort inhabituel : proposer **un bain frais (10-15 °C, 10-15 min)** comme confort, en précisant que l'effet est **modeste** ; **ne jamais** l'imposer.\n- **Entre deux efforts le même jour** (contre-la-montre en chaleur, deux manches) : un bain froid est une option raisonnable.\n- Après les **séances de force** ou lors de **blocs de préparation** : **ne pas en faire un réflexe**, pour ne pas freiner les adaptations.\n- **Précautions** : personnes avec problème cardiaque, circulation, hypertension ou Raynaud : **avis médical** avant tout bain froid ; ne jamais rester seul si la tolérance est inconnue.",
    "pieges": "- Croire que le froid « répare » les muscles : les études montrent surtout un effet sur la douleur ressentie.\n- S'en servir après chaque séance de musculation.\n- Confondre cryothérapie locale (glace) et immersion.",
    "sources": [
      {
        "titre": "Machado et al., Can Water Temperature and Immersion Time Influence the Effect of Cold Water Immersion on Muscle Soreness? A Systematic Review and Meta-Analysis (Sports Med, 2016)",
        "url": "https://doi.org/10.1007/s40279-015-0431-7"
      },
      {
        "titre": "Hohenauer et al., The Effect of Post-Exercise Cryotherapy on Recovery Characteristics: A Systematic Review and Meta-Analysis (PLoS One, 2015)",
        "url": "https://doi.org/10.1371/journal.pone.0139028"
      },
      {
        "titre": "Vaile et al., Effect of cold water immersion on repeat cycling performance and thermoregulation in the heat (J Sports Sci, 2008)",
        "url": "https://doi.org/10.1080/02640410701567425"
      },
      {
        "titre": "Vaile et al., Effect of cold water immersion on repeated cycling performance and limb blood flow (Br J Sports Med, 2011)",
        "url": "https://doi.org/10.1136/bjsm.2009.067272"
      },
      {
        "titre": "White & Wells, Cold-water immersion and other forms of cryotherapy: physiological changes potentially affecting recovery from high-intensity exercise (Extrem Physiol Med, 2013)",
        "url": "https://doi.org/10.1186/2046-7648-2-26"
      },
      {
        "titre": "Kwiecien & McHugh, The cold truth: the role of cryotherapy in the treatment of injury and recovery from exercise (Eur J Appl Physiol, 2021)",
        "url": "https://doi.org/10.1007/s00421-021-04683-8"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "velo-ftp-tests",
    "dossier": "velo",
    "theme": "mesure",
    "titre": "Tests de FTP à vélo (20 minutes et ses limites)",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "FTP",
      "test 20 minutes",
      "95 %",
      "seuil fonctionnel",
      "puissance seuil",
      "MLSS",
      "état stable maximal du lactate",
      "test de terrain",
      "protocole de test",
      "répétabilité",
      "60 minutes",
      "point de compensation respiratoire"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- La FTP (« functional threshold power ») est définie comme la puissance qu'on peut tenir environ 1 heure. Le test le plus répandu : **20 minutes à fond régulier, FTP = 95 % de la puissance moyenne**.\n- Le test est **très répétable** (deux tests à une semaine d'écart donnent presque le même résultat). En revanche, la FTP obtenue **n'est pas exactement un seuil physiologique** : selon les études, elle tombe près de l'état stable maximal du lactate (MLSS) ou au-dessus, et **peu de cyclistes tiennent vraiment 1 heure à 95 % de leur 20 minutes**.\n- Conclusion pratique : c'est un **bon repère de travail pour fixer des zones**, pas une vérité à la watt près.",
    "recherche": "*(Tout ce qui suit vient des résumés des articles, lus via Europe PMC ; aucun texte intégral lu. Les échantillons sont de petite taille, surtout des hommes entraînés.)*\n- **Répétabilité** : Klitzke Borszcz et coll. (*Int J Sports Med*, 2020), 25 cyclistes entraînés : le test de 20 min est fiable (coefficient de variation 2,9 %, ICC 0,97) ; l'échauffement de 45 min du protocole l'est moins (CV 5,5 %). Lillo-Beviá et coll. (*J Strength Cond Res*, 2022), 11 cyclistes : erreur standard de mesure ±3 W, plus petit changement détectable ±9 W.\n- **Proche du MLSS (étude favorable)** : Klitzke Borszcz et coll. (*IJSPP*, 2019), 15 cyclistes : la FTP présente un biais de +1,4 % (limites d'accord ±9,2 %) et une corrélation r = 0,91 avec le MLSS ; l'écart est plus grand chez les « entraînés » (±11,8 %) que chez les « très entraînés » (±7,4 %).\n- **Au-dessus du MLSS (études critiques)** : Inglis et coll. (*IJSPP*, 2020), 18 personnes : la puissance au MLSS vaut **88,5 %** de la puissance moyenne du test de 20 min et **93,1 %** de la FTP à 95 % ; après 7 mois d'entraînement, le MLSS monte de 12 W mais pas la FTP. Les auteurs déconseillent de s'en servir comme du MLSS. Lillo-Beviá : le MLSS diffère du test de 20 min de 26 ± 7 W, et du facteur 95 % de 12 ± 7 W ; un facteur individuel (environ 91 %) réduit l'écart.\n- **Autre seuil, le point de compensation respiratoire (RCP)** : Barranco-Gil et coll. (*IJSPP*, 2020), 15 cyclistes : la FTP est très corrélée au RCP (r = 0,86 à 0,93) mais correspond à une puissance **significativement plus basse**, avec ou sans l'échauffement standard.\n- **Tient-on vraiment 1 heure ?** Gough et coll. (préprint 2025, **non relu par des pairs**), 22 cyclistes : le test est reproductible (r = 0,94), mais le temps tenu à 95 % de la FTP20 est de **42 ± 17 min** en moyenne, et seulement 6 sur 22 sont à moins de 10 min de l'heure.\n- **Contre la puissance critique** : Karsten et coll. (*Front Physiol*, 2020), 17 cyclistes : la puissance critique dépasse la FTP de 7 ± 13 W (limites d'accord −19 à +33 W) malgré r = 0,97 ; les deux ne doivent pas être échangés (voir [[velo-puissance-critique]]).",
    "regles": "- Dire que la FTP issue d'un test de 20 min est **une estimation utile**, avec une marge de quelques pourcents, pas une mesure de laboratoire.\n- Si l'utilisateur n'a jamais fait de test, proposer le test de 20 min (échauffement progressif, départ prudent, effort régulier) et recalculer les zones avec 95 % de la puissance moyenne ; son résultat est la seule valeur que l'app doit utiliser pour recalibrer ([[velo-zones-ftp]]).\n- Une variation de quelques watts entre deux tests (≈ ±9 W dans l'étude de Lillo-Beviá) peut n'être que du bruit : ne pas conclure à un progrès ou une baisse sur un petit écart.\n- Si les séances « au seuil » paraissent trop dures ou trop faciles à l'usage, **ajuster à la sensation** plutôt que de se battre pour la valeur exacte de la FTP.\n- Ne jamais promettre que la FTP se tient 1 heure : la présenter comme un repère d'intensité.",
    "pieges": "- Confondre FTP, MLSS, puissance critique et seuil ventilatoire : ce sont des notions voisines qui donnent des watts différents.\n- Faire le test fatigué, mal échauffé ou parti trop fort : le résultat est faux et la FTP sera trop basse ou trop haute.\n- Appliquer la formule à un effort mal réparti (départ à fond puis effondrement).\n- Comparer des FTP de capteurs différents sans tenir compte de leur précision.",
    "sources": [
      {
        "titre": "Klitzke Borszcz et al., Is the Functional Threshold Power Interchangeable With the Maximal Lactate Steady State in Trained Cyclists? (IJSPP, 2019)",
        "url": "https://doi.org/10.1123/ijspp.2018-0572"
      },
      {
        "titre": "Klitzke Borszcz et al., Reliability of the Functional Threshold Power in Competitive Cyclists (Int J Sports Med, 2020)",
        "url": "https://doi.org/10.1055/a-1018-1965"
      },
      {
        "titre": "Inglis et al., Maximal Lactate Steady State Versus the 20-Minute Functional Threshold Power Test in Well-Trained Individuals: \"Watts\" the Big Deal? (IJSPP, 2020)",
        "url": "https://doi.org/10.1123/ijspp.2019-0214"
      },
      {
        "titre": "Lillo-Beviá et al., Is the Functional Threshold Power a Valid Metric to Estimate the Maximal Lactate Steady State in Cyclists? (J Strength Cond Res, 2022)",
        "url": "https://doi.org/10.1519/jsc.0000000000003403"
      },
      {
        "titre": "Barranco-Gil et al., Functional Threshold Power: Relationship With Respiratory Compensation Point and Effects of Various Warm-Up Protocols (IJSPP, 2020)",
        "url": "https://doi.org/10.1123/ijspp.2019-0402"
      },
      {
        "titre": "Karsten et al., Relationship Between the Critical Power Test and a 20-min Functional Threshold Power Test in Cycling (Front Physiol, 2020)",
        "url": "https://doi.org/10.3389/fphys.2020.613151"
      },
      {
        "titre": "Gough et al., The Reliability and Construct Validity of the Functional Threshold Power Test in Recreational Cyclists (préprint, 2025, non relu par des pairs)",
        "url": "https://doi.org/10.20944/preprints202502.0505.v1"
      }
    ],
    "voirAussi": [
      "velo-puissance-critique",
      "velo-zones-ftp"
    ]
  },
  {
    "id": "velo-glucides-effort",
    "dossier": "velo",
    "theme": "nutrition",
    "titre": "Glucides pendant l'effort à vélo : combien par heure",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "glucides pendant l'effort",
      "g/h",
      "60 g",
      "90 g",
      "boisson",
      "gel",
      "ravitaillement",
      "sortie longue",
      "contre-la-montre",
      "dose-réponse",
      "intestin",
      "cyclosportive",
      "énergie",
      "fringale"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Manger des glucides **pendant** un effort de plus de 2 heures améliore la performance, et **plus on en prend, mieux ça marche… jusqu'à un plafond**. Le gain n'est pas linéaire : il se tasse vers **60 à 90 g par heure** selon les études et le type de glucides.\n- Une seule sorte de sucre (le glucose) est absorbée jusqu'à environ **60 g/h**. Au-delà, il faut **mélanger plusieurs sucres** (glucose et fructose) pour que l'intestin suive ([[velo-glucides-fructose]]).\n- Ce plafond est une **limite de l'intestin**, pas de l'appétit : forcer au-delà peut déclencher des ennuis digestifs et même réduire la performance dans une étude.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais sur cyclistes entraînés, majoritairement masculins.)*\n- **Dose faible** : Smith et coll. (*J Appl Physiol*, 2010), 12 cyclistes, 2 h à ~77 % de la VO2pic puis 20 km chronométrés : 15, 30 et 60 g/h de glucose améliorent la puissance moyenne de 7,4 %, 8,3 % et 10,7 % par rapport au placebo ; 60 g/h bat 15 g/h de 3,1 %.\n- **Courbe de 0 à 120 g/h** : Smith et coll. (*Med Sci Sports Exerc*, 2013), 51 cyclistes et triathlètes, 12 boissons (10 à 120 g/h, mélange glucose-fructose-maltodextrine) : amélioration estimée de 1, 2, 3, 4 et 4,7 % à 9, 19, 31, 48 et 78 g/h ; **rendements décroissants au-delà de 78 g/h** (relation courbe, pas droite).\n- **Recommandations par durée** : Jeukendrup (*Sports Med*, 2014), revue : environ 1 h d'effort → un rinçage de bouche ou de petites quantités suffisent ; 2 à 3 h → environ **60 g/h** d'un seul glucide ; **ultra-endurance → environ 90 g/h**, obligatoirement avec **plusieurs glucides transportables** ; à ajuster à la baisse si l'intensité est faible ; ne dépend ni du poids ni du niveau d'entraînement.\n- **Pas de dose-réponse linéaire** : King et coll. (*Physiol Rep*, 2018), 10 cyclistes, 2 h à 77 % de la VO2max puis 30 min chronométrées : 90 g/h de glucose-fructose est la dose optimale pour le chrono et l'utilisation des carburants, mieux que 60 ou 75 g/h de glucose seul.\n- **Trop, c'est trop** : King et coll. (*Eur J Appl Physiol*, 2019), 11 cyclistes, 3 h à 60 % de la VO2max puis 30 min chronométrées : 90 g/h donne un meilleur chrono que 80 ou 100 g/h ; 100 g/h, au-delà de la saturation de l'intestin, fait utiliser plus de glycogène musculaire et dégrade le chrono suivant.",
    "regles": "- **Sortie de moins de 1 h 30** : l'eau suffit pour la plupart des gens ; pas besoin de manger.\n- **Sortie ou épreuve de 2 à 3 h** : viser environ **30 à 60 g/h** de glucides, à répartir toutes les 15 à 20 minutes ; **plus de 3 h** : on peut monter vers **60 à 90 g/h** avec des produits à plusieurs sucres, **à tester d'abord à l'entraînement**.\n- Dire que ces chiffres sont des **repères d'études sur des cyclistes entraînés** : la tolérance digestive est **individuelle** et s'entraîne progressivement ; ne jamais essayer un nouveau produit ou une nouvelle quantité le jour d'une épreuve.\n- Ne jamais prescrire de régime : en cas de diabète, de trouble alimentaire ou de doute médical, orienter vers un professionnel de santé.\n- Pour les efforts **courts et intenses** (moins d'une heure), la dose n'est pas la bonne question.",
    "pieges": "- Confondre grammes de glucides et grammes de produit (un gel contient environ 20 à 25 g de glucides, mais cela dépend de la marque).\n- Prendre 90 g/h sans avoir entraîné son intestin : inconfort digestif.\n- Oublier de boire : manger des glucides concentrés sans liquide ralentit l'absorption.",
    "sources": [
      {
        "titre": "Smith et al., Fuel selection and cycling endurance performance with ingestion of 13C-glucose: evidence for a carbohydrate dose response (J Appl Physiol, 2010)",
        "url": "https://doi.org/10.1152/japplphysiol.91394.2008"
      },
      {
        "titre": "Smith et al., Curvilinear dose-response relationship of carbohydrate (0-120 g·h-1) and performance (Med Sci Sports Exerc, 2013)",
        "url": "https://doi.org/10.1249/mss.0b013e31827205d1"
      },
      {
        "titre": "Jeukendrup, A step towards personalized sports nutrition: carbohydrate intake during exercise (Sports Med, 2014)",
        "url": "https://doi.org/10.1007/s40279-014-0148-z"
      },
      {
        "titre": "King et al., Carbohydrate dose influences liver and muscle glycogen oxidation and performance during prolonged exercise (Physiol Rep, 2018)",
        "url": "https://doi.org/10.14814/phy2.13555"
      },
      {
        "titre": "King et al., Liver and muscle glycogen oxidation and performance with dose variation of glucose-fructose ingestion during prolonged (3 h) exercise (Eur J Appl Physiol, 2019)",
        "url": "https://doi.org/10.1007/s00421-019-04106-9"
      }
    ],
    "voirAussi": [
      "velo-glucides-fructose"
    ]
  },
  {
    "id": "velo-glucides-fructose",
    "dossier": "velo",
    "theme": "nutrition",
    "titre": "Glucose et fructose ensemble : pourquoi mélanger les sucres à vélo",
    "sports": [
      "velo",
      "triathlon",
      "course"
    ],
    "motsCles": [
      "fructose",
      "glucose",
      "maltodextrine",
      "glucides multiples transportables",
      "ratio 2:1",
      "1:0",
      "8",
      "boisson énergétique",
      "gel",
      "absorption",
      "confort digestif",
      "oxydation exogène",
      "transporteurs intestinaux"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- L'intestin absorbe le **glucose** par un « transporteur » qui sature vers **60 g/h**. Le **fructose** passe par un autre : en mélangeant les deux, on absorbe et on brûle **plus de glucides par heure**.\n- Les essais sur cyclistes montrent des gains de **1 à 9 %** de puissance sur des efforts de 2,5 à 3 h avec un mélange glucose-fructose, par rapport à une quantité de calories équivalente de glucose seul.\n- Le **bon ratio** n'est pas fixé : les revues citent entre 0,5 et 1 de fructose pour 1 de glucose ; **2:1 (glucose:fructose)** a été étudié, et un ratio plus proche de 1:0,8 semble absorbé plus vite.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; petits effectifs.)*\n- **Principe** : Jeukendrup (*Curr Opin Clin Nutr Metab Care*, 2010), revue : la limite d'oxydation des glucides vient de l'absorption (saturation des transporteurs) ; en combinant plusieurs glucides transportables, on dépasse cette limite.\n- **Revue critique** : Rowlands et coll. (*Sports Med*, 2015), 14 études sur 2,5-3 h d'effort, surtout à vélo : une boisson fructose:glucose à 0,5-1:1 prise à 1,3-2,4 g/min améliore la puissance moyenne de 1 à 9 % ; les effets sont plus grands à ≥ 1,7 g/min (4-9 %) qu'à 1,4-1,6 g/min (1-3 %) ; les solutions à 0,7-1,0:1 sont absorbées le plus vite ; à 1,5-1,8 g/min, un ratio 0,8:1 donne le plus d'énergie exogène et de puissance. Les auteurs soulignent le manque de données chez les femmes et en ultra-endurance.\n- **100 km** : Triplett et coll. (*Int J Sport Nutr Exerc Metab*, 2010), 9 cyclistes de compétition : boisson glucose-fructose contre glucose seul à calories égales : 204,0 min contre 220,6 min sur 100 km (p = 0,023).\n- **Contre une dose modérée** : Baur et coll. (*Med Sci Sports Exerc*, 2014), 8 cyclistes : le mélange glucose-fructose (1,55 g/min, 2:1) fait gagner du temps contre le placebo et contre le glucose fort (+3,0 % « probable »), mais l'effet contre une dose modérée de glucose (1,03 g/min) est **incertain** (+1,2 %).\n- **Dose optimale du mélange** : King et coll. (2018, 2019) : 90 g/h de glucose-fructose (2:1) donne le meilleur chrono ; 80 et 100 g/h sont moins bons ([[velo-glucides-effort]]).",
    "regles": "- Pour un effort de **plus de 2 h 30 à 3 h** où l'on veut dépasser 60 g/h : conseiller un produit qui contient **glucose (ou maltodextrine) et fructose**, et **le tester à l'entraînement**.\n- Pour un effort plus court ou une quantité plus basse (moins de 60 g/h), **le mélange n'est pas nécessaire** : ne pas le vendre comme indispensable.\n- Ne pas imposer un ratio unique : la littérature n'en désigne pas un seul. Rester sur « un mélange, bien toléré ».\n- En cas de ventre qui se plaint : réduire la quantité, fractionner les prises, essayer un autre format. Ne jamais pousser.",
    "pieges": "- Prendre plus de fructose que de glucose : l'inconfort digestif augmente.\n- Croire qu'un produit « sans maltodextrine » est meilleur ou pire : les études ne l'établissent pas.\n- Conclure d'un essai de laboratoire à ce qui marche sur la route par chaleur.",
    "sources": [
      {
        "titre": "Jeukendrup, Carbohydrate and exercise performance: the role of multiple transportable carbohydrates (Curr Opin Clin Nutr Metab Care, 2010)",
        "url": "https://doi.org/10.1097/mco.0b013e328339de9f"
      },
      {
        "titre": "Rowlands et al., Fructose-Glucose Composite Carbohydrates and Endurance Performance: Critical Review and Future Perspectives (Sports Med, 2015)",
        "url": "https://doi.org/10.1007/s40279-015-0381-0"
      },
      {
        "titre": "Triplett et al., An isocaloric glucose-fructose beverage's effect on simulated 100-km cycling performance compared with a glucose-only beverage (Int J Sport Nutr Exerc Metab, 2010)",
        "url": "https://doi.org/10.1123/ijsnem.20.2.122"
      },
      {
        "titre": "Baur et al., Glucose-fructose enhances performance versus isocaloric, but not moderate, glucose (Med Sci Sports Exerc, 2014)",
        "url": "https://doi.org/10.1249/mss.0000000000000284"
      },
      {
        "titre": "King et al., Carbohydrate dose influences liver and muscle glycogen oxidation and performance during prolonged exercise (Physiol Rep, 2018)",
        "url": "https://doi.org/10.14814/phy2.13555"
      },
      {
        "titre": "King et al., Liver and muscle glycogen oxidation and performance with dose variation of glucose-fructose ingestion during prolonged (3 h) exercise (Eur J Appl Physiol, 2019)",
        "url": "https://doi.org/10.1007/s00421-019-04106-9"
      }
    ],
    "voirAussi": [
      "velo-glucides-effort"
    ]
  },
  {
    "id": "velo-hiit-vs-sit",
    "dossier": "velo",
    "theme": "intensite",
    "titre": "Sprints répétés (SIT) et intervalles (HIIT) à vélo : effets et limites",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "SIT",
      "sprints",
      "sprint interval training",
      "30 secondes",
      "all-out",
      "HIIT",
      "puissance critique",
      "VO2max",
      "cyclistes entraînés",
      "restriction du flux sanguin",
      "VTT",
      "intervalles courts"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Le **sprint interval training (SIT)** : des sprints maximaux de 30 s entrecoupés de récupérations longues. Il améliore la VO2max et la puissance critique chez des cyclistes déjà entraînés, **à condition de l'ajouter à un travail d'endurance** et non de le substituer à tout.\n- Il est **très exigeant** : à réserver à des cyclistes entraînés, en petite quantité.\n- Comparé aux intervalles classiques, **les deux fonctionnent** : le SIT demande peu de temps, le HIIT classique est plus facile à tenir et à répéter.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons de 21 à 28 personnes.)*\n- **8 semaines, VTT** : Hebisz et coll. (*Eur J Appl Physiol*, 2016), 26 cyclistes de VTT bien entraînés : ajouter sprints de 30 s et intervalles de 4 min à l'endurance a été comparé à un entraînement à intensité modérée sans effort maximal ; la puissance fournie à l'épreuve d'effort a augmenté dans les deux groupes, et les auteurs concluent à un effet positif du protocole avec sprints et intervalles sur la VO2max (je n'ai pas lu les chiffres exacts).\n- **6 mois** : Hebisz et coll. (*Appl Physiol Nutr Metab*, 2019), 26 cyclistes : remplacer des séances de HIIT et d'endurance continue par du SIT deux fois par semaine a augmenté la VO2max et un marqueur de croissance vasculaire (VEGF-A) ; hausse de la VO2max relevée à 2 mois dans le groupe SIT seulement (le résumé ne mentionne pas de hausse à 6 mois).\n- **4 semaines, avec ou sans restriction du flux sanguin** : Mitchell et coll. (*J Appl Physiol*, 2019), 21 cyclistes entraînés : le SIT seul augmente la puissance critique (287 → 297 W) ; ajouter une restriction du flux sanguin après la séance n'ajoute rien à la CP mais fait monter la VO2max de 5,9 %. Aucun changement de capillarisation ni de protéines mitochondriales mesurés.\n- **Intervalles courts contre longs** : Rønnestad et coll. (2020, 18 cyclistes d'élite) : 3 séries de 13 × 30 s / 15 s ont mieux amélioré la puissance sur 20 min que 4 × 5 min ([[velo-vo2max-intervalles]]).\n- **Contexte général** : Milanović et coll. (*Sports Med*, 2015), méta-analyse de 28 études sur des adultes non entraînés : le HIIT (dont le sprint) améliore la VO2max de façon comparable à l'endurance continue, avec plus d'effet chez les moins entraînés.",
    "regles": "- Ne proposer le SIT qu'à un cycliste **déjà entraîné** (historique de séances dures) et **sans blessure**, en **une séance par semaine** maximum, jamais en reprise après arrêt.\n- Le présenter comme **un outil parmi d'autres** : un cycliste qui n'aime pas les sprints a les mêmes résultats avec des intervalles de 4 min.\n- Prévoir un échauffement long avant et une récupération réelle après ; ne jamais coller un SIT à une autre séance dure.\n- Ne pas promettre de gains de VO2max chiffrés : les résultats de ces essais sont courts et petits.",
    "pieges": "- Confondre SIT (sprints maximaux de ~30 s) et simples « sprints d'entraînement ».\n- Remplacer tout le volume facile par du SIT : les études l'ajoutent à l'endurance.\n- Tirer d'une étude de 4 semaines des conclusions sur la saison.\n- Les restrictions du flux sanguin sont expérimentales : ne pas les recommander.",
    "sources": [
      {
        "titre": "Hebisz et al., Concomitant application of sprint and high-intensity interval training on maximal oxygen uptake and work output in well-trained cyclists (Eur J Appl Physiol, 2016)",
        "url": "https://doi.org/10.1007/s00421-016-3405-z"
      },
      {
        "titre": "Hebisz et al., Changes in exercise capacity and serum BDNF following long-term sprint interval training in well-trained cyclists (Appl Physiol Nutr Metab, 2019)",
        "url": "https://doi.org/10.1139/apnm-2018-0427"
      },
      {
        "titre": "Mitchell et al., The combined effect of sprint interval training and postexercise blood flow restriction on critical power, capillary growth, and mitochondrial proteins in trained cyclists (J Appl Physiol, 2019)",
        "url": "https://doi.org/10.1152/japplphysiol.01082.2017"
      },
      {
        "titre": "Rønnestad et al., Superior performance improvements in elite cyclists following short-interval vs effort-matched long-interval training (Scand J Med Sci Sports, 2020)",
        "url": "https://doi.org/10.1111/sms.13627"
      },
      {
        "titre": "Milanović et al., Effectiveness of High-Intensity Interval Training (HIT) and Continuous Endurance Training for VO2max Improvements: A Systematic Review and Meta-Analysis of Controlled Trials (Sports Med, 2015)",
        "url": "https://doi.org/10.1007/s40279-015-0365-0"
      }
    ],
    "voirAussi": [
      "velo-vo2max-intervalles"
    ]
  },
  {
    "id": "velo-hydratation",
    "dossier": "velo",
    "theme": "nutrition",
    "titre": "Boire à vélo : la déshydratation nuit-elle vraiment à la performance ?",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "déshydratation",
      "boire à la soif",
      "perte de poids",
      "pertes de sueur",
      "chaleur",
      "contre-la-montre",
      "ad libitum",
      "température corporelle",
      "performance",
      "bidon",
      "sueur"
    ],
    "preuve": "debattu",
    "maj": "2026-11-13",
    "essentiel": "- Les recommandations anciennes disent de ne pas perdre plus de 2 % de son poids en sueur. **Les études sur cyclistes ne sont pas d'accord** : certaines ne voient **aucun effet** jusqu'à 3-4 % de perte en conditions réalistes (vent, route), d'autres mesurent un ralentissement net, surtout **par forte chaleur**.\n- Un point rassemble les sources : **boire selon sa soif** est une stratégie raisonnable pour la plupart des efforts, et **l'intensité et la durée** pèsent plus sur la performance que la déshydratation.\n- En cas de **chaleur forte** ou d'**effort très long**, mieux vaut ne pas jouer avec : la température du corps monte et le risque de coup de chaleur est réel.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 7 à 10 cyclistes pour la plupart.)*\n- **Méta-analyse** : Goulet (*Br J Sports Med*, 2011), 5 études de contre-la-montre à vélo (39 sujets, température moyenne 26 °C) : une perte de poids de 2,2 % par déshydratation produit un effet **non significatif** (+0,06 %) par rapport à rester hydraté ; l'intensité et la durée de l'effort comptent bien plus ; boire **à la soif** est associé à de meilleures performances que boire moins (+5,2 %) ou plus (+2,4 %).\n- **Avec vent réaliste** : Wall et coll. (*Br J Sports Med*, 2015), 10 cyclistes entraînés, 25 km chronométrés à 33 °C avec vent de 32 km/h, sujets non informés de leur état : **aucune différence** de performance entre 0, −2 % ou −3 % de masse corporelle.\n- **Études qui voient un effet** : Logan-Sprenger et coll. (*Physiol Rep*, 2015), 9 hommes, 90 min à 65 % de la VO2pic puis chrono : **13 % plus lents** lorsqu'ils partaient déjà à −2,3 % et finissaient à −3,1 %, avec une température centrale plus haute. Adams et coll. (*Med Sci Sports Exerc*, 2018), 7 cyclistes, 2 h à 35 °C, soif égalisée, état caché : plus lents sur 5 km en côte quand déshydratés (22,3 contre 23,2 km/h). Bardis et coll. (*J Athl Train*, 2013), 10 cyclistes en extérieur à 29 °C : 5,8 % plus lents quand ils partaient déshydratés de 1 %.\n- **Boire à la soif contre boire « comme on veut »** : Armstrong et coll. (*J Athl Train*, 2014) comparent deux manières de boire à vélo sur route ; je n'ai pas lu les chiffres de ce résumé.",
    "regles": "- Conseiller d'**emporter à boire et de boire régulièrement**, sans obsession : **la soif est un guide acceptable** pour la plupart des sorties en conditions tempérées.\n- Par **forte chaleur** ou sur des **efforts longs et intenses**, boire **un peu plus régulièrement** et ne pas attendre d'avoir très soif ; **ne jamais** dire à quelqu'un qu'il peut s'en passer.\n- Ne **pas** donner de chiffre précis de litres par heure comme une vérité : les pertes de sueur varient beaucoup d'une personne à l'autre ; proposer de peser sa perte sur quelques sorties pour se connaître.\n- **Symptômes d'alerte** (nausées, vertiges, confusion, arrêt de la transpiration, frissons par forte chaleur) : s'arrêter, se mettre à l'ombre, boire, appeler les secours si besoin. **Ne pas trop boire non plus** (précaution générale, qui ne vient pas des études ci-dessus : sur de très longs efforts, boire des quantités excessives d'eau seule peut diluer le sodium du sang) ; pour la chaleur, voir [[chaleur-altitude]]. Le sodium ajouté fera l'objet d'une fiche à part.",
    "pieges": "- Appliquer le « 2 % » comme règle absolue : il est contesté en conditions réalistes.\n- Conclure d'un essai en laboratoire sans vent aux conditions réelles de route.\n- Boire de très grandes quantités d'eau seule sur un effort long.",
    "sources": [
      {
        "titre": "Goulet, Effect of exercise-induced dehydration on time-trial exercise performance: a meta-analysis (Br J Sports Med, 2011)",
        "url": "https://doi.org/10.1136/bjsm.2010.077966"
      },
      {
        "titre": "Wall et al., Current hydration guidelines are erroneous: dehydration does not impair exercise performance in the heat (Br J Sports Med, 2015)",
        "url": "https://doi.org/10.1136/bjsports-2013-092417"
      },
      {
        "titre": "Logan-Sprenger et al., The effect of dehydration on muscle metabolism and time trial performance during prolonged cycling in males (Physiol Rep, 2015)",
        "url": "https://doi.org/10.14814/phy2.12483"
      },
      {
        "titre": "Adams et al., Dehydration Impairs Cycling Performance, Independently of Thirst: A Blinded Study (Med Sci Sports Exerc, 2018)",
        "url": "https://doi.org/10.1249/mss.0000000000001597"
      },
      {
        "titre": "Bardis et al., Mild dehydration and cycling performance during 5-kilometer hill climbing (J Athl Train, 2013)",
        "url": "https://doi.org/10.4085/1062-6050-48.5.01"
      },
      {
        "titre": "Armstrong et al., Drinking to thirst versus drinking ad libitum during road cycling (J Athl Train, 2014)",
        "url": "https://doi.org/10.4085/1062-6050-49.3.85"
      }
    ],
    "voirAussi": [
      "chaleur-altitude"
    ]
  },
  {
    "id": "velo-montee-danseuse",
    "dossier": "velo",
    "theme": "technique",
    "titre": "Monter à vélo : intensité des cols, danseuse ou assis, cadence en côte",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "montée",
      "col",
      "grimpeur",
      "danseuse",
      "assis",
      "cadence en côte",
      "intensité en montée",
      "pente",
      "VTT",
      "haute montagne",
      "force",
      "effort en côte",
      "coureur léger"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- En course, les **cols sont des efforts très intenses** : sur de grands tours, les coureurs de classe mondiale montent les cols difficiles à environ **77 % de leur réserve cardiaque**, au niveau de leur seuil.\n- Les cyclistes **légers** font de bons grimpeurs : **rapportée au poids**, la puissance des grimpeurs et des spécialistes du contre-la-montre est **similaire** ; les coureurs plus lourds ont l'avantage sur le plat.\n- **Danseuse ou assis** : les muscles du haut du corps travaillent de la même façon dans les deux positions (même organisation) ; **aucune des études lues ne prouve qu'une position soit plus efficace**.\n- La **cadence** modifie nettement la façon dont on appuie sur les pédales, surtout en côte.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons de 7 à 27 cyclistes.)*\n- **Intensité des cols** : Padilla et coll. (*Eur J Appl Physiol*, 2008), 16 coureurs de classe mondiale, 374 cols des grands tours : réserve de fréquence cardiaque de **77 %** dans les cols hors catégorie et de première catégorie, contre 74 % en seconde catégorie ; les montées sont montées au niveau ou près du seuil lactique.\n- **Couple de pédalage en côte** : Bertucci et coll. (*J Biomech*, 2005), 7 cyclistes assis, à puissance aérobie maximale, à plat (80 et 100 tr/min) et en côte à 9,25 % (60 et 80 tr/min) : le **profil du couple à la manivelle varie sensiblement** selon la cadence et la pente.\n- **Danseuse et assis** : Turpin et coll. (*J Sports Sci*, 2017), 7 muscles du haut du corps, de 100 à 700 W : les mêmes trois groupes d'activité (stabilisation du tronc, accélérations du tronc, soutien du poids) apparaissent debout et assis ; l'un d'eux est décalé dans le cycle de pédalage.\n- **Morphologie** : Impellizzeri et coll. (*Eur J Appl Physiol*, 2008), 27 cyclistes professionnels et 12 VTTistes : spécialistes du contre-la-montre et du plat plus lourds avec plus de surface frontale ; **les paramètres rapportés au poids sont similaires** entre contre-la-montre, grimpeurs et VTT, et plus élevés que chez les spécialistes du plat.\n- **Basse cadence en côte** : Nimmerichter et coll. (*Eur J Appl Physiol*, 2012), 18 cyclistes : 4 semaines d'intervalles à 60 tr/min en côte ont amélioré la puissance sur 20 min en côte (+4,4 %) ([[velo-cadence]]).",
    "regles": "- Préparer une épreuve de montagne en **travaillant des efforts longs au seuil** (voir [[velo-polarise-pyramidal]] et [[velo-vo2max-intervalles]]) et **le rapport puissance/poids**, pas seulement les watts.\n- Conseiller de **partir dans les cols à un effort tenable** : ce sont des efforts presque au seuil, longs, où la gestion de l'effort compte ([[velo-pacing-cm]]).\n- Laisser le cycliste **alterner danseuse et assis** selon son confort ; ne pas imposer l'une ou l'autre.\n- En côte raide avec un **genou sensible**, éviter les très gros braquets à basse cadence ([[velo-douleurs-genou]]).",
    "pieges": "- Se comparer à un grimpeur professionnel en watts absolus plutôt qu'en watts par kilo.\n- Monter un col comme un sprint long.\n- Croire que la danseuse est « plus efficace » : rien ne l'établit dans ces sources.",
    "sources": [
      {
        "titre": "Padilla et al., Exercise intensity and load during uphill cycling in professional 3-week races (Eur J Appl Physiol, 2008)",
        "url": "https://doi.org/10.1007/s00421-007-0602-9"
      },
      {
        "titre": "Bertucci et al., Effects on the crank torque profile when changing pedalling cadence in level ground and uphill road cycling (J Biomech, 2005)",
        "url": "https://doi.org/10.1016/j.jbiomech.2004.05.037"
      },
      {
        "titre": "Turpin et al., Upper limb and trunk muscle activity patterns during seated and standing cycling (J Sports Sci, 2017)",
        "url": "https://doi.org/10.1080/02640414.2016.1179777"
      },
      {
        "titre": "Impellizzeri et al., Level ground and uphill cycling ability in elite female mountain bikers and road cyclists (Eur J Appl Physiol, 2008)",
        "url": "https://doi.org/10.1007/s00421-007-0590-9"
      },
      {
        "titre": "Nimmerichter et al., Effects of low and high cadence interval training on power output in flat and uphill cycling time-trials (Eur J Appl Physiol, 2012)",
        "url": "https://doi.org/10.1007/s00421-011-1957-5"
      }
    ],
    "voirAussi": [
      "velo-cadence",
      "velo-polarise-pyramidal",
      "velo-vo2max-intervalles",
      "velo-pacing-cm",
      "velo-douleurs-genou"
    ]
  },
  {
    "id": "velo-nutrition-apres-effort",
    "dossier": "velo",
    "theme": "nutrition",
    "titre": "Manger et boire juste après un effort à vélo : glycogène, protéines, lait chocolaté",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "après l'effort",
      "récupération nutritionnelle",
      "glycogène",
      "resynthèse",
      "glucides et protéines",
      "lait chocolaté",
      "deux séances dans la journée",
      "lendemain",
      "caféine",
      "repas de récupération",
      "enchaînement"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Quand il y a **moins de 8 à 24 heures** avant le prochain effort important (deux séances dans la journée, étapes, lendemain d'une séance très dure), **manger tôt après l'effort** aide à retrouver ses réserves et à **mieux performer au second effort**.\n- Ajouter des **protéines aux glucides** a augmenté la reconstitution du glycogène dans une étude et amélioré la performance du lendemain dans une autre ; **le lait chocolaté** a donné de bons résultats entre deux efforts épuisants.\n- Si le prochain effort est dans **plusieurs jours**, **un repas normal suffit** : tous ces essais portent sur des enchaînements rapprochés.\n- La **caféine** associée aux glucides a augmenté la reconstitution du glycogène, mais à **8 mg/kg**, une dose très supérieure aux repères habituels : **ne pas le conseiller**.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 6 à 10 sujets, hommes entraînés ; il s'agit d'enchaînements rapprochés.)*\n- **Glucides + protéines** : Berardi et coll. (*Med Sci Sports Exerc*, 2006), 6 cyclistes : un supplément de glucides et de protéines pris tôt après un effort d'1 h a **augmenté la reconstitution du glycogène** par rapport à des glucides seuls ou à un repas plus tardif, **sans différence de performance** à l'effort suivant, 6 h plus tard.\n- **Lait chocolaté** : Karp et coll. (*Int J Sport Nutr Exerc Metab*, 2006), 9 cyclistes entraînés : après des intervalles, 4 h de récupération et un effort à 70 % de la VO2max jusqu'à épuisement : le temps à l'épuisement et le travail total sont **meilleurs avec du lait chocolaté** (ou une boisson de remplacement des liquides) qu'avec une boisson de glucides seule.\n- **Lendemain** : Rustad et coll. (*PLoS One*, 2016), 8 sujets entraînés, effort jusqu'à épuisement puis 2 h de supplément et un second effort 18 h plus tard : temps à l'épuisement **63,5 min avec glucides et protéines**, contre 49,8 min avec glucides seuls et 42,8 min avec un placebo sans énergie.\n- **Caféine** : Pedersen et coll. (*J Appl Physiol*, 2008), 7 sujets entraînés : glucides (4 g/kg) avec 8 mg/kg de caféine pendant 4 h : glycogène plus haut (313 contre 234 mmol/kg de muscle sec), reconstitution 66 % plus rapide.\n- **Glucides entre deux séances** : Cochran et coll. (*J Appl Physiol*, 2010), 10 hommes, deux séances d'intervalles à 3 h d'écart avec boisson glucidique ou placebo entre les deux : la réponse du muscle à la seconde séance dépend de ce qu'on a mangé entre les deux (réserves d'énergie et signaux d'adaptation) ([[velo-entrainement-a-jeun]]).",
    "regles": "- Entre **deux séances importantes séparées de moins d'une journée** : proposer **de manger tôt** (par exemple un repas ou une collation de glucides avec des protéines, du lait chocolaté, du yaourt, des fruits) ; **ne pas imposer de produit particulier**.\n- Pour une séance par jour avec des jours de repos : **repas normal et varié**, sans complément particulier.\n- **Ne jamais** recommander de fortes doses de caféine pour récupérer.\n- Ne pas faire de diagnostic ni de régime : en cas de diabète, de trouble alimentaire ou de doute médical, orienter vers un professionnel ([[nutrition-glucides]], [[proteines-cafeine]]).",
    "pieges": "- Prendre un shaker « de récupération » après chaque sortie facile.\n- Oublier de boire (voir [[velo-hydratation]]).\n- Généraliser à partir de 6 à 10 sujets.",
    "sources": [
      {
        "titre": "Berardi et al., Postexercise muscle glycogen recovery enhanced with a carbohydrate-protein supplement (Med Sci Sports Exerc, 2006)",
        "url": "https://doi.org/10.1249/01.mss.0000222826.49358.f3"
      },
      {
        "titre": "Karp et al., Chocolate milk as a post-exercise recovery aid (Int J Sport Nutr Exerc Metab, 2006)",
        "url": "https://doi.org/10.1123/ijsnem.16.1.78"
      },
      {
        "titre": "Rustad et al., Intake of Protein Plus Carbohydrate during the First Two Hours after Exhaustive Cycling Improves Performance the following Day (PLoS One, 2016)",
        "url": "https://doi.org/10.1371/journal.pone.0153229"
      },
      {
        "titre": "Pedersen et al., High rates of muscle glycogen resynthesis after exhaustive exercise when carbohydrate is coingested with caffeine (J Appl Physiol, 2008)",
        "url": "https://doi.org/10.1152/japplphysiol.01121.2007"
      },
      {
        "titre": "Cochran et al., Carbohydrate feeding during recovery alters the skeletal muscle metabolic response to repeated sessions of high-intensity interval exercise in humans (J Appl Physiol, 2010)",
        "url": "https://doi.org/10.1152/japplphysiol.00659.2009"
      }
    ],
    "voirAussi": [
      "velo-entrainement-a-jeun",
      "nutrition-glucides",
      "proteines-cafeine",
      "velo-hydratation"
    ]
  },
  {
    "id": "velo-pacing-cm",
    "dossier": "velo",
    "theme": "competition",
    "titre": "Gérer son effort à vélo (contre-la-montre, cyclosportive) : départ, régularité, chaleur",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "gestion de l'effort",
      "pacing",
      "contre-la-montre",
      "départ trop rapide",
      "régularité",
      "allure régulière",
      "feedback",
      "expérience",
      "chaleur",
      "ventilateur",
      "home trainer",
      "effort chronométré",
      "stratégie de course"
    ],
    "preuve": "debattu",
    "maj": "2026-11-13",
    "essentiel": "- La **gestion de l'effort** (« pacing ») est la façon de répartir sa puissance sur toute l'épreuve. Les études décrivent plusieurs profils (régulier, négatif, positif, variable, parabolique) ; **aucun n'est démontré meilleur pour toutes les épreuves**.\n- Sur les épreuves de moyenne et de longue durée, les athlètes bien entraînés **ralentissent souvent progressivement après un pic de vitesse** (stratégie dite « positive »), d'après la revue de 2008. Avec l'expérience, ils **choisissent leur effort mieux** : le premier essai sur une distance inconnue est plus lent.\n- Le choix du rythme est **régulé par le cerveau** à partir des sensations, de la distance restante et de l'expérience : **un ordinateur de bord qui affiche la puissance aide à ne pas partir trop fort**.\n- **La chaleur fait baisser la puissance** d'environ 15 % en moyenne dans les études ; **le vent et l'air qui circule** réduisent l'effet, y compris sur home trainer (ventilateur).",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 8 à 29 cyclistes, presque tous des hommes entraînés.)*\n- **Revue générale** : Abbiss et Laursen (*Sports Med*, 2008) décrivent les stratégies (négative, positive, régulière, variable, parabolique) ; ils indiquent que la connaissance manque pour les épreuves de distance moyenne et d'ultra-endurance (plus de 4 h), où les sportifs bien entraînés ralentissent plutôt progressivement après un pic ; l'effort choisi serait régulé par le cerveau selon les sensations et le travail restant.\n- **Départ rapide, fatigue périphérique** : Hettinga et coll. (*Med Sci Sports Exerc*, 2006), 8 cyclistes, trois contre-la-montre de 4 km avec la première moitié imposée (croissante, régulière, décroissante) : la baisse de puissance en fin d'effort est compatible avec une fatigue **périphérique** (des muscles) plutôt qu'avec une limitation centrale ; les ressources anaérobies jouent un rôle clé dans la régulation de l'allure.\n- **Feedback et expérience** : Micklewright et coll. (*Br J Sports Med*, 2010), 29 cyclistes, 20 km : le rythme est influencé par l'interaction entre information donnée (même fausse) et **expérience antérieure**. Mauger et coll. (*Med Sci Sports Exerc*, 2009), 18 cyclistes, quatre contre-la-montre de 4 km : un groupe sans information sur la distance a progressé d'un essai à l'autre ; les auteurs concluent que le retour d'information sur la distance n'est pas indispensable et que l'expérience d'une distance inconnue permet de construire une distance « interne » pour régler son rythme.\n- **Répétabilité** : Thomas et coll. (*Eur J Appl Physiol*, 2012), 17 cyclistes bien entraînés, trois contre-la-montre de 20 km : la stratégie de répartition est **similaire d'un essai à l'autre**, avec plus de variabilité au tout début et à la fin (erreur typique de 6,6 % et 6,8 % sur le premier et le dernier kilomètre).\n- **Chaleur et air** : Junge et coll. (*Temperature*, 2016), revue de 14 études : la puissance moyenne baisse de **15 %** en contre-la-montre par ≥ 30 °C ; la température seule prédit mal l'effet ; le vent généré par la vitesse ou un ventilateur joue fortement ; en intérieur, la puissance se maintient jusqu'à environ 27 °C quand l'air circule, mais **chute** quand l'air est quasiment immobile.",
    "regles": "- Pour un effort chronométré ou une épreuve **de plus de 20 minutes** : conseiller de **partir légèrement sous sa cible** et de relever le rythme si les sensations le permettent, plutôt que de partir trop fort ; **c'est un conseil de prudence, pas une loi démontrée**.\n- Donner une **cible de puissance** calculée à partir de la FTP de l'utilisateur ([[velo-ftp-tests]]) comme repère, avec une marge, et rappeler qu'elle baisse en fin de longue épreuve ([[velo-durabilite]]).\n- **Première fois sur une distance ou un parcours inconnu** : annoncer qu'on sera plus lent et moins précis dans le rythme ; l'expérience améliore la gestion de l'effort.\n- **Chaleur** : prévoir d'abaisser la cible de puissance ; **sur home trainer, utiliser un ventilateur** et ne pas s'entraîner à fond dans une pièce fermée.\n- Ne jamais promettre un rythme « optimal » : les études montrent une **variabilité** d'un essai à l'autre.",
    "pieges": "- Partir trop vite parce qu'on est frais et motivé au départ.\n- Garder la même cible de puissance par 30 °C que par 15 °C.\n- Se fier aux sensations seules sans repère de puissance sur un parcours inconnu.\n- Conclure d'essais en laboratoire à une course réelle avec vent, pente et dépassements.",
    "sources": [
      {
        "titre": "Abbiss & Laursen, Describing and understanding pacing strategies during athletic competition (Sports Med, 2008)",
        "url": "https://doi.org/10.2165/00007256-200838030-00004"
      },
      {
        "titre": "Hettinga et al., Pacing strategy and the occurrence of fatigue in 4000-m cycling time trials (Med Sci Sports Exerc, 2006)",
        "url": "https://doi.org/10.1249/01.mss.0000228956.75344.91"
      },
      {
        "titre": "Micklewright et al., Previous experience influences pacing during 20 km time trial cycling (Br J Sports Med, 2010)",
        "url": "https://doi.org/10.1136/bjsm.2009.057315"
      },
      {
        "titre": "Mauger et al., Influence of feedback and prior experience on pacing during a 4-km cycle time trial (Med Sci Sports Exerc, 2009)",
        "url": "https://doi.org/10.1249/mss.0b013e3181854957"
      },
      {
        "titre": "Thomas et al., Reproducibility of pacing strategy during simulated 20-km cycling time trials in well-trained cyclists (Eur J Appl Physiol, 2012)",
        "url": "https://doi.org/10.1007/s00421-011-1974-4"
      },
      {
        "titre": "Junge et al., Prolonged self-paced exercise in the heat - environmental factors affecting performance (Temperature, 2016)",
        "url": "https://doi.org/10.1080/23328940.2016.1216257"
      }
    ],
    "voirAussi": [
      "velo-ftp-tests",
      "velo-durabilite"
    ]
  },
  {
    "id": "velo-periodisation",
    "dossier": "velo",
    "theme": "planification",
    "titre": "Périodisation du cycliste : par blocs, traditionnelle, ou au jour le jour",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "périodisation",
      "blocs",
      "block periodization",
      "traditionnelle",
      "concentration de charge",
      "cyclistes entraînés",
      "mésocycle",
      "séances d'intervalles",
      "saison",
      "progression",
      "organisation",
      "charge"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- **Périodisation par blocs** : concentrer des séances dures sur une courte période (par exemple une semaine à 5 séances d'intervalles), puis revenir à du facile avec une séance dure par semaine. **Traditionnelle** : quelques séances dures chaque semaine pendant plusieurs semaines, en progression.\n- Les petits essais chez des cyclistes entraînés sont **plutôt favorables aux blocs**. Mais les revues concluent que **la preuve est faible** et qu'**aucune organisation n'est démontrée supérieure** sur 8 à 12 semaines.\n- Ce qui compte vraiment : la **charge totale**, la **récupération**, et une **progression** que l'athlète supporte.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais de 15 à 63 cyclistes.)*\n- **Blocs contre traditionnel, 4 semaines** : Rønnestad et coll. (*Scand J Med Sci Sports*, 2014), 19 cyclistes : le groupe « bloc » (une semaine de 5 séances d'intervalles puis 3 semaines à une séance) a gagné 4,6 % de VO2max, 2,1 % de puissance maximale et 10 % de puissance à 2 mmol/L de lactate ; le groupe traditionnel (2 séances par semaine) n'a rien gagné, à volume égal.\n- **Blocs contre traditionnel, 12 semaines** : Rønnestad et coll. (*Scand J Med Sci Sports*, 2014), 15 cyclistes : VO2max +8,8 % pour les blocs contre +3,7 % ; tendance à un plus grand gain de puissance à 2 mmol/L (+22 % contre +10 %).\n- **Méta-analyse** : Mølmen et coll. (*Open Access J Sports Med*, 2019), 20 études : petits effets favorables aux blocs sur la VO2max (écart standardisé 0,40) et la puissance maximale (0,28) ; **qualité méthodologique faible** (PEDro moyen 3,7/10), à lire avec prudence.\n- **Progression des séances** : Sylta et coll. (*Med Sci Sports Exerc*, 2016), 63 cyclistes, 12 semaines à charge égale : ordre croissant, décroissant ou mixte des formats d'intervalles → mêmes gains (5 à 10 %).\n- **Revue chez les cyclistes sur route** : Galán-Rioja et coll. (*IJSPP*, 2023), 7 études : les deux organisations fonctionnent ; **aucune preuve** ne désigne un modèle supérieur sur 8 à 12 semaines ; peu d'études à l'échelle d'une saison.",
    "regles": "- Ne pas imposer une organisation comme « la meilleure » : proposer ce qui convient à la vie de la personne (disponibilité, récupération).\n- Un **bloc** (semaine très chargée) ne convient qu'à des **cyclistes entraînés** et encadrés, avec une semaine suivante nettement allégée ; ne jamais le proposer à un débutant.\n- La structure habituelle de l'application (montée sur 3 semaines puis semaine allégée) reste une **convention** : l'essentiel est que la charge totale monte progressivement et que la récupération soit placée avant la fatigue ([[periodisation]]).\n- En cas de doute, **la régularité d'un plan supporté** l'emporte sur la forme exacte du plan.",
    "pieges": "- Prendre un essai de 4 semaines sur 19 cyclistes pour une loi.\n- Concentrer des séances dures sans repos suffisant derrière : le risque de surcharge est réel.\n- Oublier que ces cyclistes avaient déjà des années d'entraînement.",
    "sources": [
      {
        "titre": "Rønnestad et al., Block periodization of high-intensity aerobic intervals provides superior training effects in trained cyclists (Scand J Med Sci Sports, 2014)",
        "url": "https://doi.org/10.1111/j.1600-0838.2012.01485.x"
      },
      {
        "titre": "Rønnestad et al., Effects of 12 weeks of block periodization on performance and performance indices in well-trained cyclists (Scand J Med Sci Sports, 2014)",
        "url": "https://doi.org/10.1111/sms.12016"
      },
      {
        "titre": "Mølmen et al., Block periodization of endurance training - a systematic review and meta-analysis (Open Access J Sports Med, 2019)",
        "url": "https://doi.org/10.2147/oajsm.s180408"
      },
      {
        "titre": "Sylta et al., The Effect of Different High-Intensity Periodization Models on Endurance Adaptations (Med Sci Sports Exerc, 2016)",
        "url": "https://doi.org/10.1249/mss.0000000000001007"
      },
      {
        "titre": "Galán-Rioja et al., Training Periodization, Intensity Distribution, and Volume in Trained Cyclists: A Systematic Review (IJSPP, 2023)",
        "url": "https://doi.org/10.1123/ijspp.2022-0302"
      }
    ],
    "voirAussi": [
      "periodisation"
    ]
  },
  {
    "id": "velo-polarise-pyramidal",
    "dossier": "velo",
    "theme": "intensite",
    "titre": "Polarisé, pyramidal ou seuil : répartir les intensités chez les cyclistes",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "polarisé",
      "pyramidal",
      "seuil",
      "répartition des intensités",
      "80/20",
      "zones",
      "volume facile",
      "entraînement polarisé",
      "cyclistes entraînés",
      "VO2max",
      "contre-la-montre",
      "intensité"
    ],
    "preuve": "debattu",
    "maj": "2026-11-13",
    "essentiel": "- Le **polarisé** (environ 80 % du temps très facile, 20 % très dur, presque rien entre les deux) a donné de **meilleurs résultats que le « seuil »** (beaucoup de temps à intensité moyenne) dans plusieurs essais, surtout sur des cyclistes **déjà bien entraînés**.\n- Mais face au **pyramidal** (beaucoup de facile, un peu de moyen, peu de dur), la différence **disparaît** dans la grosse analyse la plus récente. Pour un cycliste de loisir, le pyramidal marche aussi bien, voire mieux.\n- Retenir : **beaucoup de facile + peu de dur et bien dosé**, c'est ce que recommandent toutes les analyses ; polarisé ou pyramidal est un détail qui dépend du niveau.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons petits, pour la plupart des hommes.)*\n- **Essai croisé chez des cyclistes** : Neal et coll. (*J Appl Physiol*, 2013), 12 cyclistes, 6 semaines chacun : polarisé (80/0/20 % du temps en zones basse/moyenne/haute) contre seuil (57/43/0 %). Progression plus grande en polarisé pour la puissance maximale (+8 % contre +3 %), le seuil lactique (+9 % contre +2 %) et la capacité à haute intensité (+85 % contre +37 %). Même 40 km contre la montre amélioré dans les deux cas.\n- **Quatre modèles sur athlètes d'endurance** : Stöggl et Sperlich (*Front Physiol*, 2014), 48 coureurs, cyclistes, triathlètes et skieurs, 9 semaines : le polarisé donne la plus grande hausse de VO2pic (+11,7 %) et les meilleurs gains sur la plupart des variables.\n- **Méta-analyse polarisé contre seuil** : Rosenblat et coll. (*J Strength Cond Res*, 2019) : 4 essais contrôlés (3 pour la méta-analyse), effet moyen favorable au polarisé sur le contre-la-montre (taille d'effet −0,66), mais études de qualité faible (PEDro 4-5/10).\n- **Méta-analyse polarisé contre tous les autres** : Silva Oliveira et coll. (*Sports Med*, 2024), 17 études, 437 sujets : le polarisé est meilleur pour la VO2pic (écart standardisé 0,24), seulement sur les **interventions courtes** et chez les athlètes **très entraînés** (0,46) ; **pas de différence** sur le contre-la-montre, le temps jusqu'à épuisement ou la puissance au seuil.\n- **Analyse la plus récente** : Rosenblat et coll. (*Sports Med*, 2025), méta-analyse en réseau à partir des données individuelles, 13 études, 348 athlètes : **aucune différence** entre polarisé et pyramidal sur la VO2max et le contre-la-montre ; les athlètes **compétitifs** progressent plus en polarisé, les **récréatifs** plus en pyramidal.\n- **Chez les cyclistes sur route** : Galán-Rioja et coll. (*IJSPP*, 2023), revue de 7 études : des modèles pyramidaux et polarisés sont utilisés avec succès ; **aucune preuve** n'en désigne un meilleur sur 8 à 12 semaines.\n- **Revue générale** : Seiler (*IJSPP*, 2010) : chez les athlètes d'endurance de haut niveau, environ 80 % des séances sont à basse intensité et 20 % à haute intensité.",
    "regles": "- Pour un cycliste **de loisir ou débutant** : privilégier un **volume facile** et **une ou deux séances dures bien dosées** par semaine (pyramidal), plutôt qu'un polarisé strict.\n- Pour un cycliste **très entraîné** (8 h par semaine ou plus, historique de séances dures) : le polarisé est une option bien étayée à proposer sans l'imposer.\n- Ne jamais présenter l'un comme « la bonne méthode » : les écarts sont petits, les essais courts et petits, et ils se brouillent selon la façon de mesurer l'intensité.\n- Éviter l'écueil du **« tout au tempo »** : trop de temps à intensité moyenne est ce que les essais classent le moins bien (modèle « seuil »).\n- Les séances « dures » et la répartition des heures se vérifient avec la charge réelle de l'application, pas avec des pourcentages théoriques.",
    "pieges": "- Mesurer l'intensité en **temps passé par zone** ou en **séances** change la répartition obtenue : le même athlète peut paraître polarisé ou pyramidal.\n- Appliquer à un débutant les conclusions obtenues sur des cyclistes de 60-70 mL/kg/min de VO2max.\n- Conclure d'essais de 6 à 12 semaines à ce qui est mieux sur une saison.",
    "sources": [
      {
        "titre": "Neal et al., Six weeks of a polarized training-intensity distribution leads to greater physiological and performance adaptations than a threshold model in trained cyclists (J Appl Physiol, 2013)",
        "url": "https://doi.org/10.1152/japplphysiol.00652.2012"
      },
      {
        "titre": "Stöggl & Sperlich, Polarized training has greater impact on key endurance variables than threshold, high intensity, or high volume training (Front Physiol, 2014)",
        "url": "https://doi.org/10.3389/fphys.2014.00033"
      },
      {
        "titre": "Rosenblat et al., Polarized vs. Threshold Training Intensity Distribution on Endurance Sport Performance: A Systematic Review and Meta-Analysis of Randomized Controlled Trials (J Strength Cond Res, 2019)",
        "url": "https://doi.org/10.1519/jsc.0000000000002618"
      },
      {
        "titre": "Silva Oliveira et al., Comparison of Polarized Versus Other Types of Endurance Training Intensity Distribution on Athletes' Endurance Performance: A Systematic Review with Meta-analysis (Sports Med, 2024)",
        "url": "https://doi.org/10.1007/s40279-024-02034-z"
      },
      {
        "titre": "Rosenblat et al., Which Training Intensity Distribution Intervention will Produce the Greatest Improvements in Maximal Oxygen Uptake and Time-Trial Performance in Endurance Athletes? (Sports Med, 2025)",
        "url": "https://doi.org/10.1007/s40279-024-02149-3"
      },
      {
        "titre": "Galán-Rioja et al., Training Periodization, Intensity Distribution, and Volume in Trained Cyclists: A Systematic Review (IJSPP, 2023)",
        "url": "https://doi.org/10.1123/ijspp.2022-0302"
      },
      {
        "titre": "Seiler, What is best practice for training intensity and duration distribution in endurance athletes? (IJSPP, 2010)",
        "url": "https://doi.org/10.1123/ijspp.5.3.276"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "velo-position-aero",
    "dossier": "velo",
    "theme": "technique",
    "titre": "Position aérodynamique et aspiration : gains et limites",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "aérodynamisme",
      "position aéro",
      "traînée",
      "surface frontale",
      "angle du tronc",
      "contre-la-montre",
      "prolongateurs",
      "aspiration",
      "drafting",
      "peloton",
      "soufflerie",
      "résistance de l'air",
      "vitesse",
      "casque aéro"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Au-dessus d'environ 14 m/s (50 km/h), la **résistance de l'air représente environ 90 % de la puissance** nécessaire sur le plat : la position compte beaucoup, bien plus que le poids.\n- On peut **réduire la traînée de 14 %** en modifiant la position et le matériel de cyclistes professionnels, mais **tout ce qui est aérodynamique n'est pas bon pour tout le monde** (un casque aéro n'a pas aidé tous les coureurs).\n- Se coucher davantage réduit la traînée, mais **fait perdre de la puissance** : l'angle idéal du tronc **dépend de la vitesse**. Au-dessous de 30 km/h, une position plus redressée est préférable.\n- **Rouler dans l'aspiration** d'un autre cycliste réduit énormément l'effort, et l'effet varie d'un cycliste à l'autre : il dépend aussi de **la façon dont on se place**.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; essais en soufflerie ou sur le terrain, très petits échantillons.)*\n- **Part de la traînée** : Debraux et coll. (*Sports Biomech*, 2011), revue : à plus de 14 m/s sur le plat, la traînée aérodynamique est la force résistante principale (environ 90 % de la puissance) ; elle dépend de la **surface frontale effective** ; plusieurs méthodes de terrain, peu coûteuses, donnent des résultats valides par rapport à la soufflerie.\n- **Professionnels en soufflerie** : García-López et coll. (*J Sports Sci*, 2008), 5 cyclistes professionnels : surface de traînée du vélo de contre-la-montre plus faible que celle d'un vélo de course, mais **31 % plus élevée** en position d'effort qu'en position statique ; des changements de position ont réduit la traînée de **14 %** ; le casque aéro n'était **pas favorable à tous**.\n- **Simulation et soufflerie** : Defraeye et coll. (*J Biomech*, 2010) : la simulation numérique donne des surfaces de traînée à environ 7 à 11 % de la mesure en soufflerie ; elle sert à comparer des positions.\n- **Position et puissance** : Fintelman et coll. (*J Biomech*, 2014), 19 cyclistes de contre-la-montre, angles du tronc de 0 à 24° : l'angle optimal **diminue quand la vitesse augmente** ; les pertes aérodynamiques dominent au-dessus de 46 km/h ; **un tronc totalement horizontal n'est pas optimal** ; **sous 30 km/h**, une position plus redressée est avantageuse.\n- **Aspiration** : Edwards et Byrnes (*Med Sci Sports Exerc*, 2007), 13 cyclistes : l'effet d'aspiration augmente avec la surface de traînée du cycliste de tête (réduction du coefficient de traînée de 35,6 à 50,5 % ; gain de puissance de 111 à 159 W) ; **l'effet varie aussi d'un cycliste suiveur à l'autre**, ce qui suggère une part de technique.",
    "regles": "- Pour un **contre-la-montre ou un triathlon** plat et rapide : conseiller de **travailler une position aéro tenable** (confort, respiration) plutôt que la plus basse possible ; **faire tester** la position sur des sorties longues.\n- Pour un **cycliste de loisir** sur sorties vallonnées ou peu rapides : **le confort passe avant l'aéro** ([[velo-position-ajustement]]).\n- Ne jamais pousser une position basse si elle **provoque douleur** de dos, de nuque ou de genou ([[velo-douleurs-dos]]).\n- Rappeler que **rouler en groupe** (aspiration) économise beaucoup d'énergie, mais **exige de la vigilance et de la distance de sécurité** ([[velo-chutes-securite]]).",
    "pieges": "- Copier la position d'un professionnel sans la souplesse et l'entraînement qui vont avec.\n- Acheter du matériel aéro en pensant gagner « à tous les coups ».\n- Se placer dans l'aspiration trop près : risque de chute.",
    "sources": [
      {
        "titre": "Debraux et al., Aerodynamic drag in cycling: methods of assessment (Sports Biomech, 2011)",
        "url": "https://doi.org/10.1080/14763141.2011.592209"
      },
      {
        "titre": "García-López et al., Reference values and improvement of aerodynamic drag in professional cyclists (J Sports Sci, 2008)",
        "url": "https://doi.org/10.1080/02640410701501697"
      },
      {
        "titre": "Defraeye et al., Aerodynamic study of different cyclist positions: CFD analysis and full-scale wind-tunnel tests (J Biomech, 2010)",
        "url": "https://doi.org/10.1016/j.jbiomech.2010.01.025"
      },
      {
        "titre": "Fintelman et al., Optimal cycling time trial position models: aerodynamics versus power output and metabolic energy (J Biomech, 2014)",
        "url": "https://doi.org/10.1016/j.jbiomech.2014.02.029"
      },
      {
        "titre": "Edwards & Byrnes, Aerodynamic characteristics as determinants of the drafting effect in cycling (Med Sci Sports Exerc, 2007)",
        "url": "https://doi.org/10.1249/01.mss.0000239400.85955.12"
      }
    ],
    "voirAussi": [
      "velo-position-ajustement",
      "velo-douleurs-dos",
      "velo-chutes-securite"
    ]
  },
  {
    "id": "velo-position-ajustement",
    "dossier": "velo",
    "theme": "sante",
    "titre": "Réglages du vélo (hauteur de selle, position) : ce que disent les études",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "hauteur de selle",
      "réglage",
      "position sur le vélo",
      "angle du genou",
      "longueur d'entrejambe",
      "confort",
      "bike fit",
      "étude posturale",
      "cintre",
      "selle",
      "entrejambe",
      "posture",
      "pédalage"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Il n'existe **pas de méthode unique prouvée** pour régler une selle. Les formules (pourcentage de l'entrejambe, angle du genou) donnent des **hauteurs différentes** et **ne s'accordent pas** toujours.\n- Repère le plus cité : un **angle de genou de 25 à 35°** à la position basse de la pédale (jambe presque tendue) pour limiter le risque de blessure ; **environ 106 à 110 % de l'entrejambe** pour la performance.\n- De petits changements (**moins de 5 %**) de hauteur modifient les angles du genou et de la hanche mais **pas le travail mécanique** : il n'y a pas de position « parfaite » à la watt près.\n- Le **confort perçu** est un bon guide : une selle trop basse (genou trop fléchi) fatigue et fait mal à l'avant du genou.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu.)*\n- **Revue** : Bini, Hume, Croft (*Sports Med*, 2011) : méthodes variées et non établies ; une variation de 5 % de la hauteur modifie la cinématique du genou d'environ 35 % et les moments de force d'environ 16 % ; effets sur le risque de blessure peu documentés ; limites des études : petits échantillons, cyclistes peu expérimentés.\n- **Deux méthodes, deux hauteurs** : Peveler (*J Strength Cond Res*, 2008) : la littérature recommande 25-35° de flexion du genou pour prévenir les blessures et 109 % de l'entrejambe pour la performance, et ces deux méthodes ne donnent pas la même hauteur. Ferrer-Roca et coll. (*J Strength Cond Res*, 2012), cyclistes bien entraînés : 56,5 % étaient hors de la plage recommandée de 106-109 % de l'entrejambe, et 26 % avaient un angle de genou inapproprié en analyse dynamique ; les auteurs proposent une équation (108,6-110,4 % de l'entrejambe).\n- **Effets mécaniques** : Bini, Hume, Kilding (*Eur J Sport Sci*, 2014), 12 cyclistes et 12 triathlètes : des variations de 5 % (cyclistes) et 7 % (triathlètes) de la hauteur préférée modifient les angles du genou et de la hanche mais pas le travail mécanique des articulations.\n- **Confort** : Priego Quesada et coll. (*J Sports Sci*, 2017), 20 cyclistes : la position la plus inconfortable combine 40° de flexion du genou et 35° du tronc ; le **tronc plus redressé** est le plus confortable pour des cyclistes de loisir ; une plus grande flexion du genou est associée à plus de fatigue et de douleur à l'avant de la cuisse et du genou.",
    "regles": "- Pour un cycliste qui a mal au genou ou au dos : conseiller de **faire contrôler ses réglages par un professionnel formé** (magasin de vélo sérieux, kinésithérapeute, médecin du sport), plutôt que de tout changer soi-même.\n- Si l'utilisateur règle seul : **un seul paramètre à la fois**, par petits pas (quelques millimètres), et **tester sur une ou deux sorties** avant de rechanger.\n- Pour un cycliste de loisir : **le confort passe avant l'aérodynamisme** ; une position plus redressée est acceptable.\n- Rappeler que les repères (pourcentage d'entrejambe, angle de genou) sont des **points de départ**, pas des vérités.",
    "pieges": "- Appliquer une formule unique (« 109 % de l'entrejambe ») sans vérifier l'angle du genou.\n- Changer en même temps selle, cintre et cales.\n- Copier la position d'un professionnel avec une souplesse et un entraînement différents.",
    "sources": [
      {
        "titre": "Bini et al., Effects of bicycle saddle height on knee injury risk and cycling performance (Sports Med, 2011)",
        "url": "https://doi.org/10.2165/11588740-000000000-00000"
      },
      {
        "titre": "Peveler, Effects of saddle height on economy in cycling (J Strength Cond Res, 2008)",
        "url": "https://doi.org/10.1519/jsc.0b013e318173dac6"
      },
      {
        "titre": "Ferrer-Roca et al., Influence of saddle height on lower limb kinematics in well-trained cyclists: static vs. dynamic evaluation in bike fitting (J Strength Cond Res, 2012)",
        "url": "https://doi.org/10.1519/jsc.0b013e318245c09d"
      },
      {
        "titre": "Bini et al., Saddle height effects on pedal forces, joint mechanical work and kinematics of cyclists and triathletes (Eur J Sport Sci, 2014)",
        "url": "https://doi.org/10.1080/17461391.2012.725105"
      },
      {
        "titre": "Priego Quesada et al., Effect of bike-fit in the perception of comfort, fatigue and pain (J Sports Sci, 2017)",
        "url": "https://doi.org/10.1080/02640414.2016.1215496"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "velo-puissance-critique",
    "dossier": "velo",
    "theme": "mesure",
    "titre": "Puissance critique et W′ (modèle puissance-durée)",
    "sports": [
      "velo",
      "triathlon",
      "course"
    ],
    "motsCles": [
      "puissance critique",
      "CP",
      "W'",
      "W prime",
      "modèle puissance-durée",
      "seuil",
      "3 minutes all-out",
      "test 3 min",
      "domaine sévère",
      "intervalles",
      "MLSS",
      "courbe de puissance",
      "fatigue"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- La **puissance critique (CP)** est l'asymptote de la relation puissance-durée : en dessous, les paramètres du corps (lactate, consommation d'oxygène, phosphocréatine) se stabilisent ; au-dessus, ils dérivent jusqu'à l'épuisement. **W′** est la quantité de travail qu'on peut faire au-dessus de la CP.\n- Le modèle est **largement utilisé et bien étayé** en physiologie ; il n'est pas sans critiques. Il sert à comprendre la tenue d'efforts de 2 à 30 minutes, pas à décrire une sortie de plusieurs heures.\n- La CP **ne se confond avec aucun autre seuil** (MLSS, seuils ventilatoires, FTP) : elle est proche mais différente.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu.)*\n- **Cadre théorique** : Poole, Burnley, Vanhatalo, Rossiter, Jones (*Med Sci Sports Exerc*, 2016) : la relation puissance-durée est hyperbolique, très conservée entre espèces et types d'effort ; la CP intègre les profils respiratoire, métabolique et contractile, et sépare l'effort tolérable de celui qui mène à l'épuisement. Jones et Vanhatalo (*Sports Med*, 2017) : W′ est utilisé au-dessus de la CP et se reconstitue en dessous, ce qui permet de modéliser les intervalles, avec des limites (la reconstitution n'est pas simplement linéaire).\n- **Comparaison avec les autres seuils** : méta-analyse de Galán-Rioja et coll. (*Sports Med*, 2020), 9 études, 104 sujets : corrélation globale r = 0,73 ; r = 0,77 avec le MLSS, r = 0,80 avec le RCP, r = 0,76 avec VT1, non significative avec VT2 ; mais la CP **diffère significativement de chacun** (VT1 la sous-estime d'environ 30 %, le MLSS d'environ 11 %, le RCP la surestime d'environ 6 %, VT2 d'environ 21 %).\n- **Test de 3 minutes « all-out »** : Vanhatalo, Doust, Burnley (*MSSE*, 2007), 10 sujets actifs : la puissance de fin de test (287 ± 55 W) n'est pas différente de la CP mesurée par des essais constants (287 ± 56 W, r = 0,99) ; en 2008, le même test détecte un changement de CP après 4 semaines d'intervalles. Wright et coll. (*Int J Sports Med*, 2017), 12 sujets : ils étudient la fiabilité et la validité du test selon le protocole (cadence constante ou résistance fixe) ; je n'ai pas lu leurs chiffres.\n- **Contre la FTP** : Karsten et coll. (2020, 17 cyclistes) trouvent une CP supérieure de 7 ± 13 W à la FTP : ne pas les échanger ([[velo-ftp-tests]]).\n- **La CP baisse après un effort long** : Clark et coll. (*J Appl Physiol*, 2019), 16 participants : la puissance de fin de test de 3 min ne change pas après 40 ou 80 min d'effort soutenu, mais est **9 % plus basse après 2 h** (236 ± 47 W contre 260 ± 37 W) ; boire des glucides (60 g/h) préserve la CP mais pas W′.\n- **Critique** : Dotan (*Eur J Appl Physiol*, 2022) conteste plusieurs usages et interprétations du concept ; le débat est ouvert : d'autres chercheurs lui répondent (Wong et coll., 2023, lettre de réponse).",
    "regles": "- Employer CP et W′ pour **expliquer** pourquoi un effort tient ou non (« au-dessus de ta CP, tu puises dans un réservoir limité »), pas pour promettre un chiffre exact.\n- Ne pas présenter la CP comme équivalente à la FTP ou à un seuil de laboratoire : les écarts sont de l'ordre de quelques pourcents à 10 %.\n- Ne pas déduire la CP d'un seul effort : elle demande plusieurs efforts maximaux de 3 à 20 minutes ou un test dédié ; sans cela, rester sur la FTP et la courbe de puissance de l'utilisateur ([[velo-courbe-puissance]]).\n- Pour la course à pied et la natation, le concept existe aussi (vitesse critique, [[natation-css]]) avec les mêmes limites.",
    "pieges": "- Utiliser la CP pour des sorties de plusieurs heures : le modèle ne décrit pas la fatigue de longue durée.\n- Oublier que les tests de CP exigent des efforts maximaux réellement maximaux.\n- Citer W′ comme un « réservoir » mesuré : c'est un paramètre de modèle.",
    "sources": [
      {
        "titre": "Poole et al., Critical Power: An Important Fatigue Threshold in Exercise Physiology (Med Sci Sports Exerc, 2016)",
        "url": "https://doi.org/10.1249/mss.0000000000000939"
      },
      {
        "titre": "Jones & Vanhatalo, The 'Critical Power' Concept: Applications to Sports Performance with a Focus on Intermittent High-Intensity Exercise (Sports Med, 2017)",
        "url": "https://doi.org/10.1007/s40279-017-0688-0"
      },
      {
        "titre": "Galán-Rioja et al., Relative Proximity of Critical Power and Metabolic/Ventilatory Thresholds: Systematic Review and Meta-Analysis (Sports Med, 2020)",
        "url": "https://doi.org/10.1007/s40279-020-01314-8"
      },
      {
        "titre": "Vanhatalo et al., Determination of critical power using a 3-min all-out cycling test (Med Sci Sports Exerc, 2007)",
        "url": "https://doi.org/10.1249/mss.0b013e31802dd3e6"
      },
      {
        "titre": "Vanhatalo et al., A 3-min all-out cycling test is sensitive to a change in critical power (Med Sci Sports Exerc, 2008)",
        "url": "https://doi.org/10.1249/mss.0b013e318177871a"
      },
      {
        "titre": "Wright et al., The Reliability and Validity of the 3-min All-out Cycling Critical Power Test (Int J Sports Med, 2017)",
        "url": "https://doi.org/10.1055/s-0043-102944"
      },
      {
        "titre": "Clark et al., Dynamics of the power-duration relationship during prolonged endurance exercise and influence of carbohydrate ingestion (J Appl Physiol, 2019)",
        "url": "https://doi.org/10.1152/japplphysiol.00207.2019"
      },
      {
        "titre": "Dotan, A critical review of critical power (Eur J Appl Physiol, 2022)",
        "url": "https://doi.org/10.1007/s00421-022-04922-6"
      }
    ],
    "voirAussi": [
      "velo-ftp-tests",
      "velo-courbe-puissance",
      "natation-css"
    ]
  },
  {
    "id": "velo-reprise-apres-arret",
    "dossier": "velo",
    "theme": "planification",
    "titre": "Désentraînement du cycliste : ce qu'on perd, à quelle vitesse, et comment limiter",
    "sports": [
      "velo",
      "triathlon",
      "course"
    ],
    "motsCles": [
      "désentraînement",
      "arrêt",
      "pause",
      "VO2max",
      "perte de forme",
      "seuil lactique",
      "volume réduit",
      "maintien",
      "confinement",
      "reprise",
      "repos prolongé",
      "entraînement réduit",
      "mitochondries"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Quand on **s'arrête ou qu'on s'entraîne beaucoup moins**, la forme **baisse vite au début** : la VO2max et le volume sanguin diminuent en **moins de 4 semaines** chez l'athlète entraîné, plus lentement ensuite.\n- Mais **tout ne disparaît pas** : après 84 jours sans entraînement, des adaptations musculaires durables (enzymes des mitochondries, seuil lactique) restent **au-dessus du niveau d'un sédentaire**.\n- On limite très bien la perte avec un **entraînement réduit** : **moins de volume**, mais en **gardant l'intensité** et en ne réduisant la fréquence que modérément.\n- Ces études portent sur le **désentraînement** (ce qu'on perd). **Le rythme de la reprise** (combien reprendre au début) ne vient pas d'elles : c'est une **convention de l'application** (voir [[reprise-apres-arret]]).",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; certaines études sont anciennes mais restent des références.)*\n- **Moins de 4 semaines** : Mujika et Padilla (*Sports Med*, 2000, partie I) : chez les athlètes très entraînés, déclin rapide de la VO2max et du volume sanguin, fréquence cardiaque qui monte à l'effort mais sans compenser la baisse du volume d'éjection, donc débit cardiaque max plus bas ; au niveau du muscle, densité capillaire et enzymes oxydatives en baisse ; la force, elle, baisse peu.\n- **Plus de 4 semaines** : Mujika et Padilla (*Sports Med*, 2000, partie II) : la VO2max chute nettement mais reste au-dessus de celle de sédentaires ; les gains récents sont totalement perdus ; **les effets négatifs peuvent être évités ou limités par un entraînement réduit tant que l'intensité est maintenue et la fréquence peu diminuée** ; le volume peut être fortement réduit.\n- **Un cycle de 84 jours** : Coyle et coll. (*J Appl Physiol*, 1985), 7 sujets entraînés suivis à 12, 21, 56 et 84 jours d'arrêt : la fréquence cardiaque, la ventilation et le lactate à effort constant augmentent pendant 56 jours puis se stabilisent ; l'activité des enzymes des mitochondries baisse de 40 % ; à 84 jours, elle reste 50 % au-dessus de celle de sédentaires et le **seuil lactique** reste plus haut (75 % contre 62 % de la VO2max).\n- **Cardio-respiratoire** : Mujika et Padilla (*Med Sci Sports Exerc*, 2001) : chez les athlètes très entraînés, le désentraînement fait chuter rapidement la VO2max, qui reste au-dessus des valeurs de sédentaires.\n- **Un cas réel** : Muriel et coll. (*IJSPP*, 2021), 18 cyclistes professionnels pendant 7 semaines de confinement : volume total en baisse de 33,9 %, tout en home trainer ; 12 h par semaine dont 6 h en zones faibles et 2 h au-dessus du seuil **n'ont pas suffi** à maintenir la performance des puissances sur 5 et 20 minutes.",
    "regles": "- **Pause de moins de 4 semaines** : rassurer ; la reprise se fait par des séances **faciles puis une montée progressive** ; ne pas essayer de « rattraper ».\n- **Pause plus longue** : prévoir une **vraie reprise progressive** ([[reprise-apres-arret]]) avec **aucune séance dure avant que le volume soit revenu** ; ne pas comparer la puissance au niveau d'avant.\n- Pour **maintenir sa forme** (voyage, blessure légère, période chargée) : **garder 1 à 2 séances avec un peu d'intensité** par semaine et réduire le volume plutôt que de tout arrêter ; les études sur athlètes très entraînés **ne garantissent pas** les mêmes résultats pour un débutant.\n- Ne jamais dire « tu as tout perdu » : une partie des acquis reste longtemps.",
    "pieges": "- Appliquer les chiffres de ces études (sportifs d'élite, très entraînés) à un débutant.\n- Reprendre au volume d'avant le premier jour.\n- Confondre pause voulue et surentraînement.",
    "sources": [
      {
        "titre": "Mujika & Padilla, Detraining: loss of training-induced physiological and performance adaptations. Part I: short term insufficient training stimulus (Sports Med, 2000)",
        "url": "https://doi.org/10.2165/00007256-200030020-00002"
      },
      {
        "titre": "Mujika & Padilla, Detraining: loss of training-induced physiological and performance adaptations. Part II: Long term insufficient training stimulus (Sports Med, 2000)",
        "url": "https://doi.org/10.2165/00007256-200030030-00001"
      },
      {
        "titre": "Coyle et al., Effects of detraining on responses to submaximal exercise (J Appl Physiol, 1985)",
        "url": "https://doi.org/10.1152/jappl.1985.59.3.853"
      },
      {
        "titre": "Mujika & Padilla, Cardiorespiratory and metabolic characteristics of detraining in humans (Med Sci Sports Exerc, 2001)",
        "url": "https://doi.org/10.1097/00005768-200103000-00013"
      },
      {
        "titre": "Muriel et al., Training Load and Performance Impairments in Professional Cyclists During COVID-19 Lockdown (IJSPP, 2021)",
        "url": "https://doi.org/10.1123/ijspp.2020-0501"
      }
    ],
    "voirAussi": [
      "reprise-apres-arret"
    ]
  },
  {
    "id": "velo-selle-perinee",
    "dossier": "velo",
    "theme": "sante",
    "titre": "Selle, périnée et engourdissement : ce que disent les études (orientation)",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "selle",
      "périnée",
      "engourdissement",
      "zone génitale",
      "selle sans bec",
      "pression",
      "circulation",
      "long trajet",
      "urogénital",
      "douleur de selle",
      "confort",
      "selle sans nez",
      "distance hebdomadaire"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Un **engourdissement de la zone génitale** après de longues sorties est **très fréquent** chez les cyclistes (50 à 91 % selon les études) ; des troubles de l'érection sont rapportés chez 13 à 24 % des cyclistes dans une revue.\n- La cause principale étudiée est **la compression du périnée** par le nez de la selle : en position assise, l'**apport de sang au pénis baisse** ; **debout sur les pédales, il ne baisse pas**.\n- Une **selle sans bec** divise par plus de deux la pression sur le périnée ; chez des policiers à vélo, 6 mois avec une selle sans bec ont **réduit la pression de 66 %** et amélioré la sensibilité et la fonction érectile.\n- Les études portent **presque uniquement sur des hommes** : la littérature est plus mince pour les cyclistes femmes.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; petits échantillons, essais surtout chez des hommes en bonne santé.)*\n- **Revue** : Leibovitch et Mor (*Eur Urol*, 2005), 62 articles : les problèmes les plus courants sont les syndromes de compression nerveuse avec engourdissement génital (50 à 91 % des cyclistes), puis les troubles de l'érection (13 à 24 %) ; d'autres atteintes sont rares.\n- **Circulation** : Sommer et coll. (*Int J Sports Med*, 2001), 40 hommes sportifs : l'apport de sang au pénis diminue nettement chez plus de 70 % pendant le vélo en position assise ; **pas de changement debout** ; engourdissement chez 61 % ; 19 % de ceux qui roulent **plus de 400 km par semaine** se plaignent de troubles de l'érection ; les auteurs suggèrent de limiter les distances et de faire des pauses.\n- **Forme de la selle** : Schwarzer et coll. (*Eur Urol*, 2002), 20 hommes, quatre selles : la pression d'oxygène au pénis baisse avec toutes les selles, mais **très différemment** selon leur forme (les selles à bec étroit et très rembourrées sont les pires).\n- **Pression au périnée** : Lowe, Schrader, Breitenstein (*Med Sci Sports Exerc*, 2004), 33 policiers à vélo : une selle de course traditionnelle à bec étroit donne **plus de deux fois** la pression au périnée des selles sans bec.\n- **Selle sans bec sur 6 mois** : Schrader, Breitenstein, Lowe (*J Sex Med*, 2008), 90 policiers à vélo : **−66 %** de pression au périnée ; amélioration de la sensibilité du pénis et de l'indice de fonction érectile ; presque tous ont gardé la selle.\n- **Grande enquête** : Awad et coll. (*J Urol*, 2018), 3 932 hommes : les cyclistes n'ont **pas de fonction urinaire ou sexuelle moins bonne** que les nageurs et coureurs, mais **plus de risque de rétrécissement de l'urètre** ; **rouler plus souvent debout** et un **cintre plus haut** sont associés à moins d'engourdissements.",
    "regles": "- Si l'utilisateur signale un **engourdissement qui persiste après la sortie, de la douleur ou un trouble de l'érection** : **conseiller un avis médical**, sans diagnostic ni traitement.\n- Conseils **de confort**, sans promesse : **se lever régulièrement sur les pédales**, faire des **pauses**, **faire vérifier la selle** (largeur, forme, inclinaison) et la position ([[velo-position-ajustement]]), envisager une **selle sans bec ou avec échancrure** ; **réduire les longues sorties** si les symptômes reviennent.\n- **Cyclistes femmes** : dire honnêtement que les études sont rares ; les conseils de confort sont les mêmes ([[velo-femmes]]).\n- Ne jamais minimiser un symptôme répété : c'est le corps qui signale une compression.",
    "pieges": "- Serrer la selle trop haut ou trop inclinée pour « soulager ».\n- Rouler des heures sans jamais se lever.\n- Supposer qu'une selle très rembourrée est plus protectrice : une étude montre le contraire.",
    "sources": [
      {
        "titre": "Leibovitch & Mor, The vicious cycling: bicycling related urogenital disorders (Eur Urol, 2005)",
        "url": "https://doi.org/10.1016/j.eururo.2004.10.024"
      },
      {
        "titre": "Sommer et al., Impotence and genital numbness in cyclists (Int J Sports Med, 2001)",
        "url": "https://doi.org/10.1055/s-2001-16248"
      },
      {
        "titre": "Schwarzer et al., Cycling and penile oxygen pressure: the type of saddle matters (Eur Urol, 2002)",
        "url": "https://doi.org/10.1016/s0302-2838(01"
      },
      {
        "titre": "Lowe et al., Effect of bicycle saddle designs on the pressure to the perineum of the bicyclist (Med Sci Sports Exerc, 2004)",
        "url": "https://doi.org/10.1249/01.mss.0000128248.40501.73"
      },
      {
        "titre": "Schrader et al., Cutting off the nose to save the penis (J Sex Med, 2008)",
        "url": "https://doi.org/10.1111/j.1743-6109.2008.00867.x"
      },
      {
        "titre": "Awad et al., Cycling, and Male Sexual and Urinary Function: Results from a Large, Multinational, Cross-Sectional Study (J Urol, 2018)",
        "url": "https://doi.org/10.1016/j.juro.2017.10.017"
      }
    ],
    "voirAussi": [
      "velo-position-ajustement",
      "velo-femmes"
    ]
  },
  {
    "id": "velo-seuils-lactate",
    "dossier": "velo",
    "theme": "mesure",
    "titre": "Seuils lactiques et ventilatoires à vélo : ce qu'ils mesurent vraiment",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "seuil lactique",
      "LT1",
      "LT2",
      "seuil ventilatoire",
      "VT1",
      "VT2",
      "MLSS",
      "point de compensation respiratoire",
      "Dmax",
      "4 mmol",
      "test d'effort",
      "lactate",
      "état stable maximal du lactate",
      "laboratoire"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Il existe **plusieurs dizaines de façons de définir un « seuil »** à partir du lactate ou de la respiration. Elles ne donnent **pas la même puissance** : le seuil dépend de la méthode, du protocole de test et de l'analyse.\n- Les seuils lactiques **prédisent bien la performance** (corrélations fortes avec des contre-la-montre) et sont **répétables**, mais ils ne sont **pas interchangeables** avec la puissance critique, le MLSS ou la FTP.\n- Pour un cycliste, la bonne question n'est pas « quel est mon seuil exact ? » mais « quelle intensité puis-je répéter en séance ? ».",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu.)*\n- **Revue des concepts** : Faude, Kindermann, Meyer (*Sports Med*, 2009) : 25 concepts de seuil lactique recensés, en 3 catégories (valeurs fixes, première hausse du lactate, rupture de pente/MLSS) ; sur 32 études, la grande majorité montre de fortes corrélations avec la performance d'endurance, surtout en course à pied ; certains seuils peuvent estimer le MLSS.\n- **Répétabilité** : Heuberger et coll. (*PLoS One*, 2018), 48 cyclistes, 5 tests à 2 semaines d'écart : tous les concepts de seuil testés (8) sont répétables (alpha de Cronbach 0,89-0,96, variation intra-sujet 3,4-8,1 %) et prédisent un contre-la-montre de 45 min (r = 0,65-0,94) et une course en côte (r = 0,53-0,76) ; la méthode **Dmax modifiée** est la meilleure, le **seuil fixe à 4 mmol/L** presque aussi bon.\n- **Le protocole change le résultat** : Jamnick et coll. (*PLoS One*, 2018), 17 cyclistes, 5 tests avec paliers de 1 à 10 minutes : beaucoup de méthodes traditionnelles de seuil ne sont **pas valides** par rapport au MLSS (264 ± 39 W) ; la méthode Dmax modifiée (paliers de 4 min) en est la plus proche (écart 1,1 W) ; VO2max et seuil **ne peuvent pas être mesurés en un seul test**.\n- **Seuil ou puissance critique ?** Jones et coll. (*Physiol Rep*, 2019) soutiennent que le MLSS, tel qu'on le mesure, **sous-estime** le vrai état stable maximal, que la puissance critique (CP) est la vraie frontière entre deux domaines d'intensité ; ils demandent de cesser de les considérer comme synonymes. Mattioni Maturana et coll. (*Appl Physiol Nutr Metab*, 2016), 13 sujets : le MLSS (233 ± 41 W) est plus bas que la CP (253 ± 44 W) et que la CP du test de 3 min (250 ± 51 W) ; les limites d'accord sont larges. La méta-analyse de Galán-Rioja (2020) trouve la même chose ([[velo-puissance-critique]]).\n- **Un protocole respiratoire** : Iannetta et coll. (*Med Sci Sports Exerc*, 2020), 10 volontaires : un protocole « palier-rampe-palier » estime la puissance au point de compensation respiratoire ; 30 min à cette puissance donnent un état stable, 5 % au-dessus non pour la majorité.\n- **Aussi la FTP** : le test de 20 min tombe près du MLSS ou au-dessus selon les études ([[velo-ftp-tests]]).",
    "regles": "- Dire que « le seuil » n'est pas un nombre unique : selon la méthode, **l'écart peut atteindre une dizaine de pourcents**.\n- Pour fixer des zones, **partir de la FTP ou de la puissance critique de l'application**, ou d'un test de seuil de l'utilisateur, et ajuster à la sensation ; ne pas demander un test de lactate à une personne qui n'en a pas.\n- Si l'utilisateur donne un seuil de laboratoire, noter la **méthode utilisée** (Dmax, 4 mmol/L, ventilatoire) avant de recalculer ses zones.\n- Ne jamais confondre seuil lactique (LT1/LT2) et seuil de lactate fixe à 4 mmol/L.",
    "pieges": "- Comparer deux tests de laboratoire faits avec des paliers de durées différentes.\n- Utiliser les seuils d'une montre ou d'un capteur sans savoir comment ils sont calculés.\n- Croire qu'un seuil « mesuré » est plus exact qu'une FTP bien testée : les deux ont des marges.",
    "sources": [
      {
        "titre": "Faude et al., Lactate threshold concepts: how valid are they? (Sports Med, 2009)",
        "url": "https://doi.org/10.2165/00007256-200939060-00003"
      },
      {
        "titre": "Heuberger et al., Repeatability and predictive value of lactate threshold concepts in endurance sports (PLoS One, 2018)",
        "url": "https://doi.org/10.1371/journal.pone.0206846"
      },
      {
        "titre": "Jamnick et al., Manipulating graded exercise test variables affects the validity of the lactate threshold and VO2peak (PLoS One, 2018)",
        "url": "https://doi.org/10.1371/journal.pone.0199794"
      },
      {
        "titre": "Jones et al., The maximal metabolic steady state: redefining the 'gold standard' (Physiol Rep, 2019)",
        "url": "https://doi.org/10.14814/phy2.14098"
      },
      {
        "titre": "Mattioni Maturana et al., Can measures of critical power precisely estimate the maximal metabolic steady-state? (Appl Physiol Nutr Metab, 2016)",
        "url": "https://doi.org/10.1139/apnm-2016-0248"
      },
      {
        "titre": "Iannetta et al., A \"Step-Ramp-Step\" Protocol to Identify the Maximal Metabolic Steady State (Med Sci Sports Exerc, 2020)",
        "url": "https://doi.org/10.1249/mss.0000000000002343"
      },
      {
        "titre": "Galán-Rioja et al., Relative Proximity of Critical Power and Metabolic/Ventilatory Thresholds: Systematic Review and Meta-Analysis (Sports Med, 2020)",
        "url": "https://doi.org/10.1007/s40279-020-01314-8"
      }
    ],
    "voirAussi": [
      "velo-puissance-critique",
      "velo-ftp-tests"
    ]
  },
  {
    "id": "velo-tss-ctl",
    "dossier": "velo",
    "theme": "charge-suivi",
    "titre": "Mesurer la charge d'entraînement à vélo (TSS, TRIMP, effort perçu) : ce qui est valide",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "TSS",
      "charge d'entraînement",
      "TRIMP",
      "effort perçu de séance",
      "session RPE",
      "CTL",
      "ATL",
      "forme",
      "fatigue",
      "blessure",
      "suivi de charge",
      "puissance",
      "dose-réponse",
      "indicateurs"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Plusieurs façons de mesurer la charge existent : **TSS** (calculé à partir de la puissance), **TRIMP** (à partir de la fréquence cardiaque) et **effort perçu de la séance** (RPE × durée). Chez des cyclistes de compétition suivis 10 semaines, **toutes** montrent un lien fort avec les progrès de forme, **le TSS et le TRIMP individualisé étant les plus liés**.\n- **Aucun indicateur unique** ne suffit à dire si l'on s'adapte, si l'on est fatigué ou si l'on risque de se blesser. Les revues recommandent de **combiner** des mesures de charge et des mesures de fatigue (sensations, sommeil, questionnaires).\n- L'**effort perçu de séance** est valide et fiable, et il ne coûte rien : c'est un bon complément quand la puissance ou la FC sont indisponibles.\n- Les **chiffres de forme** (CTL, ATL, TSB) sont des **modèles** : utiles pour la tendance, pas des mesures de laboratoire.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons petits, un essai sur des coureurs.)*\n- **Chez les cyclistes** : Sanders et coll. (*IJSPP*, 2017), 15 cyclistes de compétition, 10 semaines de pré-saison : relations **larges à très larges** (r = 0,54-0,81) entre la charge et l'évolution de la puissance à 2 et 4 mmol/L, pour tous les calculs ; les plus fortes avec le TRIMP individualisé (r = 0,81 et 0,77) et le **TSS** (r = 0,75 et 0,79).\n- **Modèle forme-fatigue** : Wallace et coll. (*Eur J Appl Physiol*, 2014), 7 coureurs, 15 semaines : un modèle mathématique (forme/fatigue) reproduit la performance réelle de chaque coureur (corrélations ≈ 0,60-0,70) avec les charges calculées par TSS de course, effort perçu ou TRIMP ; les trois méthodes sont utilisables.\n- **Surveiller sans marqueur unique** : Halson (*Sports Med*, 2014), revue : très peu de marqueurs ont une base scientifique solide ; **aucun marqueur définitif** ; l'écart entre charge externe (puissance) et interne (FC, effort perçu) peut révéler la fatigue ; on y ajoute questionnaires, sommeil, FC de repos et récupération.\n- **Effort perçu de séance** : Haddad et coll. (*Front Neurosci*, 2017), revue : **36 études** confirment la validité, la fiabilité et la cohérence interne de la méthode de Foster (RPE de la séance × durée).\n- **Charge et blessure** : Jones, Griffiths, Mellalieu (*Sports Med*, 2017), revue systématique de 68 études : le lien entre charge sur la durée, marqueurs de fatigue et blessure ou maladie est étudié avec des méthodes **très disparates**, ce qui limite les conclusions.\n- **Concepts** : Impellizzeri et coll. (*Sports Med*, 2023) : distinguer « exposition » (charge externe) et « dose » (charge interne) ; une mesure de charge doit refléter les **mécanismes** du résultat visé pour être valide.",
    "regles": "- Présenter CTL/ATL/TSB comme **une estimation de tendance**, avec une **marge** ; ne jamais en faire un verdict (« tu es à 87 de forme ») ni une règle de blessure.\n- Avec un **capteur de puissance** : TSS ; **sans**, FC ou **effort perçu de la séance** : demander à l'utilisateur de noter son ressenti (1 à 10) en fin de séance.\n- **Croiser** la charge avec les **sensations** : si la charge est modérée mais que l'utilisateur est épuisé, ou l'inverse, **croire l'utilisateur** et alléger ([[charge-forme-fraicheur]], [[surentrainement-fatigue]]).\n- Ne pas déclarer un risque de blessure à partir d'un seul chiffre de charge.",
    "pieges": "- Comparer des TSS calculés avec des FTP différentes.\n- Chercher un chiffre « magique » de ratio charge aiguë/chronique.\n- Oublier que le TSS ignore le stress hors vélo (travail, sommeil, déplacements).",
    "sources": [
      {
        "titre": "Sanders et al., Methods of Monitoring Training Load and Their Relationships to Changes in Fitness and Performance in Competitive Road Cyclists (IJSPP, 2017)",
        "url": "https://doi.org/10.1123/ijspp.2016-0454"
      },
      {
        "titre": "Wallace et al., A comparison of methods for quantifying training load: relationships between modelled and actual training responses (Eur J Appl Physiol, 2014)",
        "url": "https://doi.org/10.1007/s00421-013-2745-1"
      },
      {
        "titre": "Halson, Monitoring training load to understand fatigue in athletes (Sports Med, 2014)",
        "url": "https://doi.org/10.1007/s40279-014-0253-z"
      },
      {
        "titre": "Haddad et al., Session-RPE Method for Training Load Monitoring: Validity, Ecological Usefulness, and Influencing Factors (Front Neurosci, 2017)",
        "url": "https://doi.org/10.3389/fnins.2017.00612"
      },
      {
        "titre": "Jones et al., Training Load and Fatigue Marker Associations with Injury and Illness: A Systematic Review of Longitudinal Studies (Sports Med, 2017)",
        "url": "https://doi.org/10.1007/s40279-016-0619-5"
      },
      {
        "titre": "Impellizzeri et al., Understanding Training Load as Exposure and Dose (Sports Med, 2023)",
        "url": "https://doi.org/10.1007/s40279-023-01833-0"
      }
    ],
    "voirAussi": [
      "charge-forme-fraicheur",
      "surentrainement-fatigue"
    ]
  },
  {
    "id": "velo-veterans",
    "dossier": "velo",
    "theme": "profils",
    "titre": "Cyclistes vétérans (55 ans et plus) : muscle, rendement, os, cadence",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "vétérans",
      "master",
      "cyclistes âgés",
      "60 ans",
      "65 ans",
      "vieillissement",
      "muscle",
      "rendement",
      "cadence",
      "densité osseuse",
      "fibres musculaires",
      "capillaires",
      "séniors",
      "âge"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Chez des cyclistes **très actifs de 55 à 79 ans**, le **muscle de la cuisse change peu avec l'âge** (peu de différence de fibres, de taille et de mitochondries) : l'inactivité explique en grande partie le « vieillissement » du muscle.\n- Le **rendement du pédalage est plus faible** chez les cyclistes âgés à toutes les cadences, et **les hautes cadences leur sont plus défavorables** : ils choisissent spontanément une cadence plus basse.\n- **Les os** : des cyclistes vétérans de piste ont des os du tibia et du radius **plus solides** que des sédentaires ; mais chez d'autres vétérans de la route, la **densité osseuse** baisse davantage que chez des non-sportifs ([[velo-densite-osseuse]]). Les résultats dépendent de la **discipline** (sprint ou distance) et de la mesure.\n- **Entraîner les vétérans comme les jeunes** n'est pas toujours efficace : une étude montre que des intervalles à **basse cadence** n'ont rien apporté à des vétérans.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; échantillons petits (8 à 90) ; études transversales surtout.)*\n- **Muscle** : Pollock et coll. (*Aging Cell*, 2018), 90 cyclistes très actifs (hommes et femmes, 55 à 79 ans) : à part une légère baisse de la densité des capillaires chez les hommes, **aucun paramètre musculaire mesuré n'est associé à l'âge** ; les auteurs concluent à peu d'effet de l'âge sur le muscle chez des sujets sélectionnés pour être actifs.\n- **Rendement et cadence** : Sacchetti et coll. (*Med Sci Sports Exerc*, 2010), 8 cyclistes jeunes (24 ans) et 8 âgés (66 ans) : le rendement est **plus faible** chez les âgés à toutes les cadences (40 à 120 tr/min) et aux deux puissances testées ; il leur est **plus défavorable de pédaler vite** ([[velo-cadence]]).\n- **Os des cyclistes de piste** : Wilks et coll. (*Med Sci Sports Exerc*, 2009), cyclistes vétérans de piste (sprint et distance) contre sédentaires de 30 à 82 ans : les sprinteurs ont les os les plus solides (plus de 10 % de plus au tibia, plus de 8 % au radius) ; la solidité du tibia est **bien conservée avec l'âge** dans tous les groupes.\n- **Densité osseuse sur 7 ans** : Nichols et Rauh (*J Strength Cond Res*, 2011), 19 cyclistes vétérans et 18 non-sportifs : plus de déclin chez les cyclistes ; ceux qui faisaient de la musculation ou de l'impact perdaient moins d'os ([[velo-densite-osseuse]]).\n- **Entraînement** : Kristoffersen et coll. (*Front Physiol*, 2014), 22 cyclistes vétérans de 47 ans : 12 semaines d'intervalles à 40 tr/min à intensité modérée n'ont **aucun effet** ; le groupe à cadence libre progresse en VO2max et en puissance.",
    "regles": "- Ne **pas présumer** qu'un vétérans perd forcément en capacité : traiter la personne **selon ses données** (volume, puissance, sensations).\n- **Laisser la cadence libre**, sans imposer de hautes cadences.\n- Insister sur la **musculation** et les **exercices à impact** en complément du vélo pour les os ([[velo-force-musculation]], [[veterans]]).\n- Prévoir **plus de récupération** et **un bilan médical** avant de reprendre un entraînement intense après 40 ans en l'absence de pratique ou de symptômes cardiaques ([[reprise-apres-arret]]).\n- Ne jamais présenter un âge comme une limite fixe.",
    "pieges": "- Tirer de cyclistes d'élite masters des règles pour des vétérans de loisir.\n- Oublier le risque de fracture en cas de chute ([[velo-chutes-securite]]).\n- Ne pas parler d'os ni de force à un cycliste de 60 ans.",
    "sources": [
      {
        "titre": "Pollock et al., Properties of the vastus lateralis muscle in relation to age and physiological function in master cyclists aged 55-79 years (Aging Cell, 2018)",
        "url": "https://doi.org/10.1111/acel.12735"
      },
      {
        "titre": "Sacchetti et al., Different effect of cadence on cycling efficiency between young and older cyclists (Med Sci Sports Exerc, 2010)",
        "url": "https://doi.org/10.1249/mss.0b013e3181e05526"
      },
      {
        "titre": "Wilks et al., Forearm and tibial bone measures of distance- and sprint-trained master cyclists (Med Sci Sports Exerc, 2009)",
        "url": "https://doi.org/10.1249/mss.0b013e31818a0ec8"
      },
      {
        "titre": "Nichols & Rauh, Longitudinal changes in bone mineral density in male master cyclists and nonathletes (J Strength Cond Res, 2011)",
        "url": "https://doi.org/10.1519/jsc.0b013e3181c6a116"
      },
      {
        "titre": "Kristoffersen et al., Low cadence interval training at moderate intensity does not improve cycling performance in highly trained veteran cyclists (Front Physiol, 2014)",
        "url": "https://doi.org/10.3389/fphys.2014.00034"
      }
    ],
    "voirAussi": [
      "velo-densite-osseuse",
      "velo-cadence",
      "velo-force-musculation",
      "veterans",
      "reprise-apres-arret",
      "velo-chutes-securite"
    ]
  },
  {
    "id": "velo-vo2max-intervalles",
    "dossier": "velo",
    "theme": "intensite",
    "titre": "Intervalles de haute intensité à vélo : 4×4, 4×8, 30/15, ordre et formats",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "intervalles",
      "VO2max",
      "4x4",
      "4x8",
      "4x16",
      "30/15",
      "intervalles courts",
      "intervalles longs",
      "HIIT",
      "haute intensité",
      "puissance aérobie maximale",
      "cyclistes",
      "format"
    ],
    "preuve": "probable",
    "maj": "2026-11-13",
    "essentiel": "- Les intervalles de haute intensité font monter la VO2max et la puissance chez les cyclistes, **à condition d'être faits pour de vrai** (intensité maximale tolérable) et **dosés** (peu de séances par semaine).\n- **Quel format est le meilleur ?** Les essais donnent des résultats différents, ce qui prouve que **le format compte moins que l'effort total bien dosé**. Dans un essai, 4 × 8 min a donné les plus gros gains globaux chez des cyclistes de loisir ; dans un autre, des **intervalles courts** (30 s / 15 s) ont battu des intervalles longs de 5 min chez des cyclistes **d'élite**.\n- **L'ordre ne compte pas** : faire 4×16 puis 4×8 puis 4×4, ou l'inverse, ou mélangé, donne les mêmes gains si la charge totale est la même.",
    "recherche": "*(Résumés lus via Europe PMC ; aucun texte intégral lu ; les échantillons sont de 9 à 63 cyclistes.)*\n- **Durée du travail et intensité** : Seiler et coll. (*Scand J Med Sci Sports*, 2013), 35 cyclistes de loisir, 7 semaines, 2 séances par semaine : 4×8 min a donné le plus gros gain global (**+11,4 %** en moyenne sur la VO2pic, la puissance à la VO2pic et la puissance à 4 mmol/L), contre 4,2 % (faible intensité seule), 5,6 % (4×16) et 5,5 % (4×4). Les auteurs concluent que l'intensité et la durée cumulée interagissent : 32 min de travail à ~90 % de la FC max rapportent plus que 16 min à ~95 %, malgré un effort perçu plus bas.\n- **Ordre des formats** : Sylta et coll. (*Med Sci Sports Exerc*, 2016), 63 cyclistes, 12 semaines, 24 séances : groupe croissant (4×16 puis 4×8 puis 4×4), décroissant ou mixte : tous progressent de 5 à 10 % (puissance sur 40 min, puissance pic, VO2pic) ; **aucune différence entre les trois organisations**, à charge totale égale.\n- **Courts contre longs chez des élites** : Rønnestad et coll. (*Scand J Med Sci Sports*, 2020), 18 cyclistes d'élite (VO2max 73 mL/kg/min), 3 semaines, 3 séances par semaine : intervalles courts (3 séries de 13 × 30 s / 15 s) contre longs (4 × 5 min) à effort perçu égal. Les courts progressent plus sur la puissance moyenne de 20 min (+4,7 % contre −1,4 %) et sur la puissance à 4 mmol/L de lactate ; pas de différence sur la VO2max.\n- **Varier la puissance dans l'intervalle** : Bossi et coll. (*IJSPP*, 2020), 14 cyclistes : des intervalles avec variation de puissance font passer plus de temps à plus de 90 % de la VO2max (410 s contre 286 s) à durée et puissance moyenne égales, sans effort perçu plus élevé.\n- **Pourquoi les intervalles marchent** : méta-analyse de Milanović et coll. (*Sports Med*, 2015), 28 études, 723 adultes en bonne santé (non cyclistes) : l'entraînement par intervalles améliore la VO2max d'environ 5,5 mL/kg/min par rapport à pas d'entraînement, un peu plus pour les moins entraînés et les interventions plus longues.\n- **Organiser dans le temps** : Rønnestad et coll. (*Scand J Med Sci Sports*, 2014), 19 cyclistes, 4 semaines : une semaine de 5 séances d'intervalles puis 3 semaines à une séance par semaine (bloc) a augmenté la VO2max de 4,6 % ; l'organisation habituelle (2 séances par semaine) n'a rien changé, à volume égal.",
    "regles": "- Proposer **une séance d'intervalles par semaine** au cycliste de loisir, **deux** à un cycliste entraîné avec de l'historique, **pas plus** sans suivi.\n- Le **format** (4×4, 4×8, 30/15, 5×5) se choisit selon l'envie et la facilité d'exécution : l'essentiel est la **qualité de l'effort** (intensité maximale tenable) et la **récupération** entre les séances. Varier les formats est sans risque.\n- Pour un cycliste très entraîné : les intervalles courts répétés (30/15) sont une option étayée par un essai chez des élites.\n- Ne **pas promettre** un gain de VO2max chiffré : ils varient de 4 à 11 % selon les études et les niveaux de départ.\n- Respecter la règle « pas de séance dure collée à une autre » ; en reprise après arrêt, **pas d'intervalles tant que le volume n'est pas revenu** (voir [[reprise-apres-arret]]).",
    "pieges": "- Des intervalles « à peu près durs » : c'est justement l'effort maximal tenable qui distingue les formats gagnants dans l'étude de Seiler.\n- Empiler 5 séances d'intervalles en une semaine hors cadre d'un bloc encadré.\n- Conclure d'un essai de 3 semaines chez des élites à ce qui marche chez un débutant.",
    "sources": [
      {
        "titre": "Seiler et al., Adaptations to aerobic interval training: interactive effects of exercise intensity and total work duration (Scand J Med Sci Sports, 2013)",
        "url": "https://doi.org/10.1111/j.1600-0838.2011.01351.x"
      },
      {
        "titre": "Sylta et al., The Effect of Different High-Intensity Periodization Models on Endurance Adaptations (Med Sci Sports Exerc, 2016)",
        "url": "https://doi.org/10.1249/mss.0000000000001007"
      },
      {
        "titre": "Rønnestad et al., Superior performance improvements in elite cyclists following short-interval vs effort-matched long-interval training (Scand J Med Sci Sports, 2020)",
        "url": "https://doi.org/10.1111/sms.13627"
      },
      {
        "titre": "Bossi et al., Optimizing Interval Training Through Power-Output Variation Within the Work Intervals (IJSPP, 2020)",
        "url": "https://doi.org/10.1123/ijspp.2019-0260"
      },
      {
        "titre": "Milanović et al., Effectiveness of High-Intensity Interval Training (HIT) and Continuous Endurance Training for VO2max Improvements: A Systematic Review and Meta-Analysis of Controlled Trials (Sports Med, 2015)",
        "url": "https://doi.org/10.1007/s40279-015-0365-0"
      },
      {
        "titre": "Rønnestad et al., Block periodization of high-intensity aerobic intervals provides superior training effects in trained cyclists (Scand J Med Sci Sports, 2014)",
        "url": "https://doi.org/10.1111/j.1600-0838.2012.01485.x"
      }
    ],
    "voirAussi": [
      "reprise-apres-arret"
    ]
  },
  {
    "id": "velo-zones-ftp",
    "dossier": "velo",
    "theme": "mesure",
    "titre": "Vélo : FTP, zones de puissance et « sweet spot »",
    "sports": [
      "velo",
      "triathlon"
    ],
    "motsCles": [
      "FTP",
      "zones de puissance",
      "Coggan",
      "sweet spot",
      "seuil",
      "watts",
      "test de 20 minutes",
      "puissance",
      "home trainer"
    ],
    "preuve": "pratique",
    "maj": "2026-11-07",
    "essentiel": "- Le **FTP** est la puissance qu'on peut tenir environ une heure. Les **zones de Coggan** s'en déduisent en pourcentages. Dans l'application, les zones sont **recalculées à l'affichage** à partir du FTP, jamais stockées.\n- Le « sweet spot » est un usage de terrain populaire, pas une méthode prouvée par des essais comparatifs.",
    "recherche": "- Je n'ai trouvé **aucune étude évaluée par des pairs** sur le sweet spot ; les sources sont des calculateurs, des guides et un podcast.\n- Les zones de Coggan s'accordent à peu près : zone 3 (tempo) ≈ 76 à 90 % du FTP, zone 4 (seuil) ≈ 91 à 105 %.\n- Le sweet spot est donné entre **85 et 94 %** du FTP selon les sources : les définitions se **recouvrent** avec la zone 3 et la zone 4.\n- L'argument : un bon compromis entre bénéfice d'adaptation et fatigue, mais c'est un argument de coach, pas un résultat d'essai.\n- Aucune des sources trouvées ne compare le sweet spot au seuil sur un contre-la-montre.",
    "regles": "- Dire que le sweet spot est **utile et populaire** mais **pas prouvé le plus efficace**.\n- Si le FTP est ancien ou n'a jamais été testé, avertir que les zones peuvent être fausses et proposer un test ou une estimation à partir des meilleures sorties récentes.\n- Programme : volume facile, une à deux séances de qualité (seuil, sweet spot ou VO2max) par semaine selon le niveau.\n- Ne jamais afficher de watts inventés : citer seulement les zones fournies par l'application.",
    "pieges": "- Mélanger des zones de FC et de puissance.\n- Comparer le FTP entre extérieur, home trainer et capteurs différents.",
    "sources": [
      {
        "titre": "Training Zones part 2: Cycling (Scientific Triathlon)",
        "url": "https://scientifictriathlon.com/tts29/"
      },
      {
        "titre": "Cycling Power Zones: The 7-Zone Model Explained",
        "url": "https://movementrebels.com/guides/cycling-power-zones"
      },
      {
        "titre": "Sweet spot (sports) – Wikipédia",
        "url": "https://en.wikipedia.org/wiki/Sweet_spot_(sports"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "veterans",
    "dossier": "commun",
    "theme": "profils",
    "titre": "Sportifs vétérans (la quarantaine et au-delà)",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon",
      "muscu",
      "hyrox"
    ],
    "motsCles": [
      "vétéran",
      "master",
      "âge",
      "40 ans",
      "50 ans",
      "60 ans",
      "vieillissement",
      "récupération plus lente",
      "déclin",
      "cœur d'athlète"
    ],
    "preuve": "probable",
    "maj": "2026-11-07",
    "essentiel": "- La baisse de performance avec l'âge est en grande partie liée à la **baisse de volume et d'intensité** de l'entraînement. Continuer à s'entraîner, **y compris en intensité**, ralentit nettement le déclin.\n- La récupération est un peu plus longue pour certains, mais l'effet de l'âge est peut-être **plus petit qu'on le croit**.",
    "recherche": "- Revues narratives (pas de revue systématique trouvée) : le déclin d'endurance chez les vétérans est surtout médié par la réduction de la vitesse et du volume de l'entraînement. Maintenir intensité et volume peut ralentir la baisse de VO2max.\n- Récupération (Borges et al., 2016) : l'effet de l'âge sur la récupération serait **plus faible qu'on le pensait** ; la sédentarité jouerait un rôle important. Recherche limitée.\n- L'**arrêt** de l'entraînement fait baisser la VO2max plus vite que l'âge seul.\n- Cœur : le remodelage cardiaque lié aux années de gros volume est un sujet **débattu** (revue 2025).",
    "regles": "- Garder **une à deux séances d'intensité** par semaine si la santé le permet, avec **plus de jours faciles** entre deux séances dures si le ressenti le demande.\n- Ajouter 1 à 2 séances de **force** par semaine (maintien musculaire et osseux, connaissance générale non rechargée ici).\n- Plus on est âgé ou sédentaire avant de commencer, plus l'**avis médical** est important avant une reprise intensive (examen cardiovasculaire conseillé). \n- Douleur thoracique, essoufflement anormal, malaise, palpitations : arrêter, consulter, ne pas insister.\n- Ne pas parler de « trop vieux pour progresser ».",
    "pieges": "- Stéréotyper selon l'âge : se baser sur les données de l'utilisateur.\n- Réduire l'intensité à zéro « par précaution ».",
    "sources": [
      {
        "titre": "Age-Related Changes in Performance and Recovery Kinetics in Masters Athletes: A Narrative Review (2016)",
        "url": "https://doi.org/10.1123/japa.2015-0021"
      },
      {
        "titre": "Endurance exercise performance in Masters athletes: age-associated changes and underlying physiological mechanisms",
        "url": "https://www.semanticscholar.org/paper/Endurance-exercise-performance-in-Masters-athletes:-Tanaka-Seals/894f10accaa0bfe9da3744eb99ebe6f6bfe90b1e"
      },
      {
        "titre": "Endurance performance in masters athletes (2008)",
        "url": "https://link.springer.com/article/10.1007/s11556-008-0029-2"
      },
      {
        "titre": "Cardiovascular Remodeling and Potential Controversies in Master Endurance Athletes (2025)",
        "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12300461/"
      }
    ],
    "voirAussi": []
  },
  {
    "id": "zone-2",
    "dossier": "commun",
    "theme": "endurance",
    "titre": "La zone 2 (ce qu'on sait et ce qu'on ne sait pas)",
    "sports": [
      "course",
      "velo",
      "natation",
      "triathlon"
    ],
    "motsCles": [
      "zone 2",
      "z2",
      "endurance fondamentale",
      "lactate",
      "LT1",
      "seuil aérobie",
      "mitochondries",
      "longévité",
      "facile",
      "base aérobie"
    ],
    "preuve": "debattu",
    "maj": "2026-11-07",
    "essentiel": "- La zone 2 est l'allure **confortable, sous le premier seuil** (on peut parler en phrases courtes). C'est la base du volume facile de presque tous les plans.\n- Les affirmations très fortes (« la zone 2 est la seule zone qui fait travailler les mitochondries », « 30 minutes à haute intensité valent 60 minutes de zone 2 ») **ne sont pas établies** par des essais contrôlés.",
    "recherche": "- Consensus d'experts (*IJSPP*, 2025) : la zone 2 se place juste sous le premier seuil lactique ou ventilatoire, avec des adaptations variées. Les seuils lactique et ventilatoire s'écartent beaucoup l'un de l'autre : on ne peut pas les échanger.\n- Revue critique (*Sports Medicine*, 2025, « Much Ado About Zone 2 ») : selon un résumé secondaire, les données actuelles **ne prouvent pas** que la zone 2 soit l'intensité optimale pour la capacité mitochondriale ou l'oxydation des graisses. La définition de LT1 varie (environ 1,5 à 2 mmol/L selon les sources).\n- Le débat de fond : l'effet de l'intensité elle-même est difficile à séparer de l'effet du volume total dans les essais chez l'humain.\n- Les thèses de San-Millán sont reprises par des sources populaires, je n'ai pas pu les vérifier dans ses publications.",
    "regles": "- Présenter la zone 2 comme **le socle de volume facile**, pas comme une zone magique.\n- Repère pratique sans test de laboratoire : on peut tenir une conversation, la fréquence cardiaque ne dérive pas fortement en 60 minutes. Sinon utiliser les zones calculées par l'application.\n- Ne **jamais** promettre des bénéfices précis (longévité, mitochondries, graisse) comme des faits.\n- Si l'utilisateur ne fait que de la zone 2, lui dire que c'est un bon socle, et que des séances dures dosées apportent autre chose.",
    "pieges": "- Confondre une zone 2 d'un modèle à 5 zones avec celle d'un modèle à 7 zones.\n- Un test de lactate ou des seuils ventilatoires ne s'obtiennent pas en lisant une montre : sans mesure, rester sur la sensation et les zones de l'application.",
    "sources": [
      {
        "titre": "What Is \"Zone 2 Training\"? Experts' Viewpoint… (IJSPP, 2025)",
        "url": "https://journals.humankinetics.com/view/journals/ijspp/20/11/article-p1614.xml"
      },
      {
        "titre": "Much Ado About Zone 2 (Sports Medicine, 2025)",
        "url": "https://www.fisiologiadelejercicio.com/wp-content/uploads/2025/06/Much-Ado-About-Zone-2.pdf"
      },
      {
        "titre": "Zone 2 Training Research (résumé secondaire)",
        "url": "https://getfitcraft.com/science/zone-2-training-research"
      }
    ],
    "voirAussi": []
  }
];
