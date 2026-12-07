import { Routes } from '@angular/router';
import { Home } from './Components/home/home';
import { UserProfile } from './Components/user-profile/user-profile';
import { FriendList } from './Components/friend-list/friend-list';
import { Notifications } from './Components/notifications/notifications';
import { ConferenceList } from './Components/conference-list/conference-list';
import { InscriptionConference } from './Components/inscription-conference/inscription-conference';
import { NotFound } from './Components/not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'accueil', pathMatch: 'full' },
  { path: 'accueil', component: Home, title: 'Accueil — Conferencia' },
  { path: 'profil', component: UserProfile, title: 'Profil — Conferencia' },
  { path: 'amis', component: FriendList, title: 'Amis — Conferencia' },
  { path: 'notifications', component: Notifications, title: 'Notifications — Conferencia' },

  {
    path: 'conferences/ajouter',
    loadComponent: () => import('./Components/add-conference/add-conference').then(module => module.AddConference),
    title: 'Ajouter une conférence — Conferencia'
  },
  {
    path: 'conferences', component: ConferenceList, title: 'Conférences — Conferencia',
    children: [
      { path: 'inscription/:id/:title', component: InscriptionConference, title: 'Inscription — Conferencia' }
    ]
  },
  { path: 'inscription/:id/:title', component: InscriptionConference, title: 'Inscription — Conferencia' },
  { path: '**', component: NotFound, title: 'Page introuvable — Conferencia' }
];
