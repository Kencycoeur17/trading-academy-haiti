# Groupe d'apprentissage : recette et mise en service

- `/app/calendar` : calendrier individuel, heure d'Haïti, historique d'apprentissage et séances planifiées sur l'appareil. Pas de synchronisation du calendrier ni promesse de démarrage hors ligne à froid.
- `/app/espace-eleve` : code privé remis par l'animateur, quiz corrigés côté serveur, progression et étoiles synchronisées. Les anciens résultats invités ne sont pas importés.
- `/academy-portal` : pas de lien dans la navigation, aucune indexation demandée ; accès et mutations contrôlés par session serveur. Un code long aléatoire n'est pas une adresse secrète. L'admin crée un pseudo, délivre le code en privé, peut le remplacer et fermer l'accès. Les codes ne sont jamais inclus dans un lien et ne sont stockés qu'en empreinte.
- Les étoiles récompensent les niveaux, pas les gains du simulateur. Les élèves mineurs ou d'âge non confirmé ne sont jamais mis en vedette. La mise en vedette est réservée à l'espace connecté, sous pseudo approprié, et désactivée tant que l'élève adulte n'a pas donné son accord.

## Activer sur un Preview isolé

1. Utiliser une base PostgreSQL **dédiée à l'Académie**, isolée de la production et de Fiaxy. Exécuter `docs/cohort/schema.sql` avec un rôle de migration ; donner au rôle d'exécution accès uniquement aux trois tables de cette base. Ne pas utiliser de données réelles en Preview.
2. Entrer `ACADEMY_DATABASE_URL` et `ACADEMY_ADMIN_KEY` dans les variables serveur sensibles de Vercel **Preview** de la branche cible. Générer une clé admin avec 32 octets aléatoires encodés en Base64URL (43 caractères), à garder dans un gestionnaire ; aucun secret dans le dépôt ou dans une variable publique. Sans les deux variables, l'accès reste désactivé.
3. Redéployer la branche Preview en HTTPS. Vérifier invité isolé, faux élève, admin, effacement/révocation avant toute collecte réelle. Vérifier durées de conservation, accès aux sauvegardes et politique d'effacement avant invitation réelle. Prévoir une suppression régulière des sessions expirées et une rotation des clés ; révoquer les sessions admin lors d'une rotation.
4. Ne pas collecter de nom complet, contact, date de naissance ni résultat de trading. Ne pas créer d'élève identifiable en Preview. En production, utiliser une base et des secrets distincts ; privilégier un fournisseur d'identité avec MFA si plusieurs animateurs administrent le système.

La notation vérifie les réponses côté serveur, mais le quiz reste pédagogique : les réponses peuvent être révisées et l'outil ne délivre pas de certification surveillée.
