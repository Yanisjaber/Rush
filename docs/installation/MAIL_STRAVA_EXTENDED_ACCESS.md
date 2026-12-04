# Brouillon : question à Strava sur l'IA et la conservation des données

Brouillon du 4 déc. 2026, **pas envoyé**. Il remplace le premier brouillon (demande d'Extended Access, adaptée d'un mail de la marque Kieslect), jugé dangereux : il décrivait un « AI coaching assistant » alors que la Politique API de Strava (en vigueur le 1er juin 2026) interdit l'IA sur les données de l'API (section 5.3, voir `SOURCES_ACTIVITES.md` et la tâche « Conformité Strava » de `A_FAIRE.md`).

**Ordre** : poser d'abord cette question, **ne rien dire d'autre** tant que la réponse n'est pas là. La demande d'Extended Access vient après.

Avant l'envoi :
- Relire toi-même la Politique API (https://www.strava.com/legal/api_policy), surtout 3.5, 5.3, 5.5, 5.10, 6.2 et 7.4.
- Vérifier que tout ce que dit le mail est vrai de l'app telle qu'elle est (ce que le Coach lit, ce qu'on stocke).
- Le brouillon est en anglais ; le mettre à jour si les faits changent.
- Compléter les `[…]`. Vérifier l'adresse de contact de Strava pour les développeurs avant d'envoyer.

---

**Subject**: Question on AI-assistant and data retention rules for Strava API app (client ID [client ID])

Dear Strava Developer Support Team,

I am the developer of Rush, a mobile training app for endurance and strength athletes. Users connect their own Strava account through OAuth. The app is in closed testing on iOS with [nombre] testers, and I want to be compliant with the API Policy (effective June 1, 2026) before any wider release.

Two points of the Policy are unclear to me, and I would like your guidance:

1. **AI features.** Rush includes an optional training assistant that discusses an athlete's training with that same athlete. Section 5.3 prohibits the use of API data in connection with the operation of an AI Application, and 5.10 prohibits disclosing it to AI providers. Is such an assistant, for the user's own data and with their consent, permitted in any tier? If not, we will keep Strava data out of it entirely and use only data the athlete enters or imports from other sources. Could you confirm that approach is compliant?
2. **Storage.** Section 6.2 limits caching to seven days. Rush shows an athlete their own history (progress, personal records). Is storing an athlete's own activities for as long as their account stays connected permitted, with deletion on disconnection, revocation or account deletion (7.4), or must the data be re-fetched from the API?

We would also like to know whether an application can be moved to Extended Access, and the typical timeline, but only once these two points are clear.

Thank you for your time.

Best regards,
[Prénom Nom]
[E-mail de contact]
