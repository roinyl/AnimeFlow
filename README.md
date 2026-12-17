# AnimeFlow

Une application anime multiplateforme créée avec Expo, React Native et TypeScript. Elle fonctionne sur le web et sur téléphone. Le catalogue vient de l’API publique AniList ; les données personnelles sont enregistrées dans Firebase.

## Fonctionnalités

- Catalogue AniList : recherche, filtres par genre, pagination, états de chargement, erreur et liste vide.
- Interface responsive : cartes de posters sur ordinateur, liste compacte sur téléphone.
- Thèmes clair et sombre, sélection mémorisée sur l’appareil.
- Navigation Expo Router : onglets, pile, route dynamique `/anime/[id]` et page `+not-found`.
- Compte Firebase par e-mail/mot de passe.
- Trois collections Firestore privées : `favorites`, `watchlist` et `reviews` (CRUD complet).
- Watchlist regroupée avec une `SectionList` et synchronisée en temps réel.

## Lancer l’application

Prérequis : Node.js LTS et npm.

```bash
npm install
npm start
```

Expo affiche un QR code pour Expo Go. Appuie sur `w` ou lance `npm run web` pour le navigateur. Les vérifications disponibles :

```bash
npm run typecheck
npm run lint
npm test
npm run build:web
```

Les tests navigateur utilisent Microsoft Edge et nécessitent le serveur web Expo actif : `npm run test:e2e`. Ils vérifient notamment recherche, filtre, navigation, fiche dynamique et persistance du thème.

Le catalogue AniList est public et n’a pas besoin de clé API. La limite peut varier ; l’application traite les réponses de limitation et permet de réessayer.

## Configurer Firebase

La partie catalogue fonctionne sans configuration Firebase. Les comptes et sauvegardes nécessitent un projet Firebase :

1. Crée un projet sur Firebase
2. Ajoute une application Web dans les paramètres du projet et copie sa configuration.
3. Active **Authentication → Sign-in method → Email/Password**.
4. Crée une base **Firestore Database**.
5. Copie `.env.example` vers `.env` et remplace chaque valeur par celle de Firebase.
6. Applique les règles du fichier `firestore.rules` dans l’onglet Rules de Firestore.
7. Redémarre Expo après avoir modifié `.env`.

Les valeurs `EXPO_PUBLIC_*` sont intégrées au client et ne sont pas des secrets. Ne place jamais de clé privée de compte de service dans l’application.

### Collections

Les documents sont isolés sous `users/{uid}/` :

- `favorites/{animeId}` : titre, image, note personnelle ;
- `watchlist/{animeId}` : titre, image, statut de suivi ;
- `reviews/{animeId}` : titre, image, note sur 10, texte de l’avis.

Chaque membre voit uniquement ses propres sous-collections. La watchlist, les favoris et les avis sont abonnés en temps réel pendant la session.

## Architecture

- `app/` : routes Expo Router et assemblage des écrans ; les vues ne font aucun appel réseau direct.
- `src/models/` : modèles AniList et Firebase, fonctions pures de regroupement et validation.
- `src/services/` : client GraphQL AniList, authentification et accès Firestore.
- `src/hooks/` : logique de catalogue (recherche temporisée, filtres, pagination).
- `src/context/` : utilisateur connecté et données partagées entre les écrans.
- `src/components/` : composants d’interface réutilisables.

## Déploiement Web

Construis le site avec `npm run build:web`.

