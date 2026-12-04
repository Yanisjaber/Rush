# Brouillon : demande d'Extended Access à Strava

Brouillon du 4 déc. 2026, **pas envoyé**. Adapté d'un mail de la marque de montres Kieslect (qui demandait le même passage du palier « Developer », limité à 10 000 athlètes, au palier « Extended Access »). À remplir : les `[…]`.

Avant l'envoi :
- Relire les conditions d'API actuelles de Strava, surtout sur l'usage des données par une IA (la phrase sur le coach IA en dépend).
- Vérifier que ce qui est dit sur le stockage (jetons chiffrés, suppression à la déconnexion et à la suppression du compte) est exact.
- Avoir une adresse publique pour la politique de confidentialité (`docs/POLITIQUE_CONFIDENTIALITE.md` n'est pas encore en ligne).
- Le nombre de testeurs : à compter dans la base si besoin.

Voir aussi `SOURCES_ACTIVITES.md`.

---

**Objet** : Extended Access request for Rush (API application, client ID [client ID])

Dear Strava Developer Support Team,

I am the developer of Rush, a mobile training and recovery app for endurance and strength athletes (running, cycling, swimming, strength, Hyrox, triathlon). Users connect their Strava account through OAuth, and Rush imports their activities to compute training load, personal records and progress, and to power an AI coaching assistant.

Rush is currently in closed testing on iOS (TestFlight) with [nombre] testers. We are preparing a public release and would like to understand the requirements for Extended Access before launch:

1. What are the eligibility requirements for Extended Access?
2. What documentation do you need (privacy policy, screenshots, brand-guideline compliance)?
3. Can our existing application be upgraded, or should we create a new one?
4. What is the typical review timeline?

We store Strava tokens encrypted, only read the data the user authorizes, and delete it when a user disconnects or deletes their account. We are happy to share more about our architecture and data handling.

Thank you for your time.

Best regards,
[Prénom Nom]
[E-mail de contact]
