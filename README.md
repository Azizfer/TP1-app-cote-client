# Conferencia

Application Angular 21 de gestion des conférences, réalisée progressivement pour les Prosits.

## Démarrage

Node.js 24 et npm sont nécessaires. Depuis le dossier du projet :

```powershell
npm ci
npm start
```

Ouvrir http://localhost:4200.

## Prosits 1 et 2

- Composants indépendants : header, navbar, profil, amis, notifications et footer.
- Profil modifiable avec signal() ; noms des amis modifiables avec ngModel.
- Notifications affichables, masquables et supprimables.
- Conférences à venir (jour courant inclus), recherche par titre sans distinction de casse.
- @for, @if et messages pour les listes vides ; pipes uppercase et date.
- Inscription : +1 participant par clic, capacité maximale protégée et couleurs via ngClass.
- Sélection d'une conférence : input() transmet ses données au composant ConferenceDetails ; output() remonte la demande d'inscription au parent.

Les données sont des exemples en mémoire : elles sont réinitialisées au rechargement.

## Vérification

```powershell
npm run build
npm run verify
```


## Prosit 3

- ConferenceService centralise le catalogue, la recherche et le contrôle de capacité.
- BookingService réserve une place et partage le nombre de conférences distinctes réservées avec la navbar.
- inject() et providedIn: 'root' assurent le partage d'une même instance entre les composants.
- Les données et les détails se mettent à jour grâce aux signals et à computed().

Chaque clic ajoute un participant conformément au Prosit 1. Le compteur de la navbar compte les conférences distinctes, pas le nombre de clics.


## Routage

Le header, la navbar et le footer sont communs. Le contenu central dépend de la route active :

| Adresse | Écran |
| --- | --- |
| /accueil | Accueil et accès aux conférences |
| /profil | Profil avec signals |
| /amis | Liste des amis avec ngModel |
| /notifications | Notifications interactives |
| /conferences | Recherche, liste et détails |
| /inscription/:id/:title | Confirmation sur une nouvelle page |
| /conferences/inscription/:id/:title | Confirmation dans la route enfant, sous la liste |
| Toute autre adresse | Page 404 |

routerLink et routerLinkActive remplacent les liens d'ancrage. withComponentInputBinding() transmet les paramètres aux input() de la confirmation. Le catalogue est toujours la référence pour le titre affiché et la capacité : une URL incorrecte ou une conférence complète/passée ne permet pas de réserver.

La confirmation ajoute une seule place puis redirige vers /conferences. Une inscription immédiate reste possible depuis la liste ou les détails. Les deux chemins de confirmation ne réservent rien avant le clic sur Confirmer.


## Ajouter une conférence

Depuis la liste, le lien Ajouter une conférence ouvre /conferences/ajouter. La route utilise loadComponent() et un import dynamique : le formulaire n'est chargé qu'à l'ouverture de cette page.

Le formulaire réactif contrôle le titre (3 à 100 caractères), la description (10 à 1 000), le lieu (2 à 100), la date (aujourd'hui ou après) et une capacité entière strictement positive. Les espaces seuls sont refusés. Les messages apparaissent après interaction ; Ajouter reste désactivé tant que les données sont invalides.

ConferenceService vérifie aussi les données, génère un identifiant unique et initialise nbParticipants à 0. Un ajout valide redirige vers la liste, affiche une confirmation et rend la conférence immédiatement disponible pour la recherche, les détails et l'inscription. Les données restent en mémoire et se réinitialisent au rechargement.
