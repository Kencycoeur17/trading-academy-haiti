# Trading Academy Haïti™ — MVP 1.0

Application éducative statique, sans dépendance externe, en créole haïtien. Simulation uniquement. Aucun ordre réel, dépôt, retrait, levier ou connexion de wallet.

## Démarrage

Extraire le ZIP, ouvrir un terminal à la racine et lancer `npm run dev` (ou `python3 -m http.server 8000 --directory public`). Ouvrir `http://localhost:8000` dans un navigateur. Sur un hébergeur, servir les fichiers statiques via HTTPS. Le service worker met en cache les fichiers après la première visite réussie. Le mode hors ligne de la PWA et l'installation nécessitent un contexte sécurisé (HTTPS ou localhost). La version HTML autonome fournie séparément est un aperçu sans service worker.

## Modules

Dashboard, Academy (8 ateliers de 60 minutes, 24 questions), Trading Lab (3 scénarios, ordres au marché/limite, stop et take profit), Market Watch, Virtual Wallet, Trading Quiz, Risk Calculator, Glossary (45 termes), Trading Journal, Backtesting, Resource Center, Admin local.

Les données restent dans le stockage local du navigateur (localStorage) et peuvent être effacées par celui-ci. L'admin n'a pas d'authentification : il s'agit d'un outil local, pas d'un espace multi-utilisateur. Ne pas saisir de données personnelles. Le rapport JSON permet de conserver une copie des résultats.

Le Market Watch tente une requête publique CoinGecko à la demande, sans clé et sans données personnelles. Si le fournisseur exige une clé, limite les appels ou bloque CORS, aucune donnée inventée n'est affichée ; une intégration serveur avec clé protégée sera nécessaire. Les données disponibles en cache sont datées. Les marchés simulés sont indépendants des prix réels.

Le laboratoire utilise des clôtures fictives et des mèches illustratives, avec frais et slippage paramétrables. Pas de moteur de matching ni de liquidité réelle. Les ordres limites ne réservent pas les fonds ; ils peuvent être rejetés à l'exécution. Le backtest est une démonstration sur trois séries fictives courtes, sans valeur prédictive. Le quiz final reprend des questions de cours.

## Vérifications et limites

Syntaxe JS vérifiée avec Node. Test Chromium avec contenu injecté et stockage simulé : 12 écrans, navigation mobile, déblocage des huit niveaux, achat/vente fictifs, calcul de risque, journal, backtest, ajout de note admin et sérialisation des données. Pas d'erreur JavaScript détectée sur ce parcours. L'environnement interdit la navigation locale et file:// ; le vrai service worker, la persistance après fermeture, le flux CoinGecko en direct et l'installation sur téléphone restent à valider sur un serveur HTTPS. Aucun hébergement externe n’a été créé.

## Suite

Pour un pilote multi-élèves : authentification, rôles côté serveur, base de données, synchronisation et protection des données des mineurs, tests PWA Android/iOS, intégration de marché avec clé serveur si nécessaire. La version actuelle privilégie la légèreté : HTML/CSS/JS au lieu de Next.js, migration possible ensuite.

## Structure du dépôt

- `public/` : application et fichiers PWA.
- `tests/` : tests de régression Node.js sans dépendance externe.
- `.github/workflows/ci.yml` : vérifications automatiques sur push et pull request.
- `vercel.json` : hébergement statique et en-têtes de sécurité.
- `docs/DEPLOYMENT.md` : procédure de déploiement et validation.
- `SECURITY.md` : périmètre et confidentialité.

Exécuter `npm test` pour les contrôles locaux. Le test du moteur est effectué dans une VM Node, pas dans un navigateur réel. La licence de redistribution n’est pas définie ; aucune licence open source n’est accordée par ce dépôt.
