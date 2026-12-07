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
