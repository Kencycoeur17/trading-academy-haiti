# Déploiement Vercel

1. Importer le dépôt GitHub dans Vercel (New Project).
2. Framework Preset : Other ; Root Directory : racine ; Output Directory : public ; Build Command : aucun.
3. Aucune variable d'environnement requise pour la simulation.
4. Déployer une prévisualisation HTTPS, vérifier la navigation, les 8 niveaux, le simulateur, les calculs, la console et l'installation PWA.
5. Vérifier hors ligne après chargement complet, puis réactiver la connexion et tester Market Watch. Un échec de CoinGecko ne doit pas empêcher la formation.
6. Tester sur Android et iOS avant partage public. L'espace formateur est uniquement local, non sécurisé pour la gestion d'élèves réels.

Lors d'une mise à jour du cache PWA, incrémenter le nom CACHE dans public/sw.js. Aucune API de transaction réelle ni clé privée ne doit être ajoutée.
