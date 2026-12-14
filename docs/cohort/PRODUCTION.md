# Checklist de mise en production
- Ne pas promouvoir un ancien Preview. Utiliser le commit validé par Quality checks et le build Vercel READY.
- Les trois secrets ACADEMY_DATABASE_URL, ACADEMY_ADMIN_KEY et ACADEMY_PIN_PEPPER doivent être configurés pour Production. Conserver exactement le pepper des PIN existants; ne pas le régénérer. Utiliser le rôle academy_runtime, jamais le compte postgres.
- Définir une stratégie de sauvegarde Supabase et protéger les anciens Preview. Les branches Preview partagent actuellement la base: limiter leur accès; préférer une base de recette distincte avant d'ouvrir les inscriptions au public.
- Le test navigateur de CI utilise exclusivement PostgreSQL local, des identifiants synthétiques et un navigateur Chromium; aucun secret réel ni données élèves ne sont nécessaires.
- Le service worker ne stocke aucun document privé, ni API, ni flux RSC. En mode avion, un écran de révision et un calculateur fictif sont disponibles; les fonctions serveur exigent une connexion.
- Alertes internes et son facultatif sont disponibles lorsque la page est ouverte. Push arrière-plan, email, SMS et WhatsApp non configurés; ne pas collecter de coordonnées de mineurs sans politique et consentement appropriés.
- Examiner les quotas et la protection anti-abus, tester sur un téléphone réel, puis vérifier les paramètres de production et faire une inscription de recette contrôlée avant ouverture.
