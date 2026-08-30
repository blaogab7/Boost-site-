# Boost — site connecté à SMM Reseller

## Ce que contient ce dossier
- `index.html`, `style.css`, `app.js` — la page que voient tes clients
- `api/services.js`, `api/order.js`, `api/status.js`, `api/balance.js` — le "backend" qui garde ta clé API secrète et parle à SMM Reseller à ta place

## Étape 1 — Récupérer tes clés
- **SMM Reseller** : smmreseller.in → menu → "Compte" → copie ta clé API
- **CinetPay** : crée un compte marchand sur cinetpay.com → connecte-toi sur app-new.cinetpay.com/login → menu "Intégrations" → copie ton `APIKEY` et ton `SITE_ID`

## Étape 2 — Déployer le site (gratuit, via Vercel)
1. Va sur https://vercel.com et crée un compte gratuit
2. Installe l'app "Vercel" ou utilise leur interface web "Import Project" en glissant ce dossier (ou en le connectant à un dépôt GitHub)
3. Une fois le projet importé, va dans **Settings → Environment Variables** et ajoute :
   - `SMM_API_KEY` = ta clé API SMM Reseller
   - `MARKUP_PERCENT` = ta marge en % (ex: `30` pour +30% sur le prix de gros)
   - `USD_TO_XAF` = taux de conversion USD→FCFA actuel (ex: `610`, à mettre à jour de temps en temps)
   - `ADMIN_SECRET` = un mot de passe que TOI seul connais (pour consulter ton solde en sécurité)
   - `CINETPAY_APIKEY` = ta clé API CinetPay
   - `CINETPAY_SITE_ID` = ton site_id CinetPay
   - `SITE_URL` = l'adresse de ton site une fois déployé (ex: `https://boost-toncompte.vercel.app`) — **à ajouter après le premier déploiement**, puis redéployer
4. Clique "Deploy" — Vercel te donne un lien du type `boost-toncompte.vercel.app`
5. Retourne dans Environment Variables, ajoute `SITE_URL` avec ce lien exact, puis redéploie (bouton "Redeploy")

## Comment fonctionne le paiement
1. Le client remplit la commande + son nom/numéro Mobile Money
2. Il est redirigé vers la page de paiement CinetPay
3. Une fois payé, CinetPay notifie automatiquement ton site (`/api/payment/notify`)
4. Ton site revérifie le paiement auprès de CinetPay (sécurité), puis passe la commande chez SMM Reseller automatiquement

⚠️ **Limitation actuelle (MVP)** : le site ne garde pas d'historique des commandes (pas de base de données). Si un client veut suivre sa commande, redirige-le vers ton WhatsApp avec sa preuve de paiement — ce sera à améliorer plus tard avec une vraie base de données si ton activité grandit.

⚠️ **CinetPay ne couvre que l'Afrique francophone** (Cameroun, Côte d'Ivoire, Sénégal, RDC, etc. — une dizaine de pays). Pour l'Afrique anglophone, il faudra un autre prestataire plus tard (Flutterwave, Paystack).

## Étape 3 — Vérifier que ça marche
- Ouvre ton lien : la liste des services doit se charger automatiquement avec les prix en FCFA (déjà avec ta marge appliquée)
- Passe une commande test sur un compte à toi pour vérifier que tout fonctionne
- Pour voir ton solde fournisseur : va sur `tonsite.vercel.app/api/balance?admin_secret=TON_MOT_DE_PASSE`

## Sécurité — pourquoi c'est fait comme ça
Ta clé API n'apparaît JAMAIS dans le code visible par tes visiteurs (index.html, app.js). Elle vit uniquement dans les variables d'environnement de Vercel, lues par les fichiers du dossier `api/`, qui s'exécutent sur le serveur — pas dans le navigateur du client. Personne ne peut donc la voler pour vider ton solde.

## Pour ajuster tes prix
Change `MARKUP_PERCENT` dans les variables d'environnement Vercel à tout moment (pas besoin de modifier le code), puis redéploie (Vercel le fait automatiquement).
