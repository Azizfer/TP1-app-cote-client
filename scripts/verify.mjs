// Exercices de comportement : véritables signals et injection Angular, sans navigateur.
// La compilation Angular séparée vérifie les templates et les liaisons input/output.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';
import '@angular/compiler';
import * as core from '@angular/core';
import * as common from '@angular/common';
import * as forms from '@angular/forms';
import * as router from '@angular/router';

const root = path.resolve(import.meta.dirname, '..');
const nativeRequire = createRequire(import.meta.url);
const externals = { '@angular/core': core, '@angular/common': common, '@angular/forms': forms, '@angular/router': router };
const cache = new Map();
// Date fixe pour que les exemples de 2027 restent testables dans les années suivantes.
class TestDate extends Date {
  constructor(...args) { super(...(args.length ? args : [2026, 11, 7, 12])); }
}
function load(relativePath) {
  const filename = path.resolve(root, relativePath);
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} };
  cache.set(filename, module);
  const source = fs.readFileSync(filename, 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, experimentalDecorators: true
  }}).outputText;
  vm.runInNewContext(js, {
    module, exports: module.exports, Date: TestDate,
    require(name) {
      if (name.startsWith('.')) return load(path.resolve(path.dirname(filename), name + '.ts'));
      return externals[name] ?? nativeRequire(name);
    }
  }, { filename });
  return module.exports;
}

const { ConferenceList } = load('src/app/Components/conference-list/conference-list.ts');
const { ConferenceDetails } = load('src/app/Components/conference-details/conference-details.ts');
const servicePath = 'src/app/services/conference.service.ts';
const usesServices = fs.existsSync(path.join(root, servicePath));
const providers = [];
let ConferenceService;
let BookingService;
if (usesServices) {
  ({ ConferenceService } = load(servicePath));
  ({ BookingService } = load('src/app/services/booking.service.ts'));
  providers.push(
    { provide: ConferenceService, useFactory: () => new ConferenceService() },
    { provide: BookingService, useFactory: () => new BookingService() }
  );
}
const injector = core.createEnvironmentInjector(providers, core.Injector.NULL);
const component = core.runInInjectionContext(injector, () => new ConferenceList());
const details = core.runInInjectionContext(injector, () => new ConferenceDetails());

if (!usesServices) {
  const original = component.conferencesList()[0];
  component.conferencesList.set([
    { ...original, id: 1, title: 'Angular 21 Conference', date: new TestDate(2027, 10, 15) },
    { ...original, id: 2, title: 'Signals Workshop', date: new TestDate(2027, 10, 30), maxParticipants: 30, nbParticipants: 24 },
    { ...original, id: 3, title: 'Web Conference', date: new TestDate(2027, 10, 20), maxParticipants: 50, nbParticipants: 50 },
    { ...original, id: 4, title: 'Angular passée', date: new TestDate(2025, 4, 10) },
    { ...original, id: 5, title: 'Angular du jour', date: new TestDate(2026, 11, 7) }
  ]);
  assert(component.upcomingConferences().some(conf => conf.id === 5), 'Le jour courant doit être inclus');
  component.conferencesList.update(list => list.filter(conf => conf.id !== 5));
}

component.searchTerm.set('  aNgUlAr  ');
assert.deepEqual(Array.from(component.filteredConferences(), conf => conf.id), [1], 'Recherche partielle et insensible à la casse, sans conférence passée');
component.searchTerm.set('introuvable');
assert.equal(component.filteredConferences().length, 0);
component.searchTerm.set('');
assert.deepEqual(Array.from(component.filteredConferences(), conf => conf.id), [1, 2, 3]);

const low = component.conferencesList().find(conf => conf.id === 2);
component.selectConference(low);
component.register(low);
assert.equal(component.selectedConference().nbParticipants, 25, 'Les détails suivent les changements de la liste');
for (let i = 0; i < 20; i++) component.register(low);
assert.equal(component.selectedConference().nbParticipants, 30, 'Un ancien objet sélectionné ne permet pas de dépasser la capacité');
component.register(component.conferencesList().find(conf => conf.id === 3));
assert.equal(component.conferencesList().find(conf => conf.id === 3).nbParticipants, 50);

let emitted = null;
const subscription = details.register.subscribe(conf => emitted = conf);
const available = component.conferencesList().find(conf => conf.id === 1);
details.onRegister(available);
assert.equal(emitted.id, 1, 'Le composant enfant émet la conférence au parent');
emitted = null;
details.onRegister(component.selectedConference());
assert.equal(emitted, null, 'Le composant enfant bloque une conférence complète');
subscription.unsubscribe();

if (usesServices) {
  const conferenceService = injector.get(ConferenceService);
  const bookingService = injector.get(BookingService);
  assert.equal(bookingService.bookedCount(), 1, 'Les clics répétés sur la même conférence comptent une seule conférence réservée');
  assert.equal(bookingService.book(9999), false, 'Identifiant inconnu refusé');
  assert.equal(bookingService.book(3), false, 'Conférence complète refusée');
  assert.equal(bookingService.book(4), false, 'Conférence passée refusée');
  assert.equal(bookingService.book(1), true);
  assert.equal(bookingService.bookedCount(), 2);
  const secondList = core.runInInjectionContext(injector, () => new ConferenceList());
  assert.equal(secondList.conferencesList(), conferenceService.conferences(), 'Les composants partagent le catalogue');
  assert.equal(secondList.conferencesList().find(conf => conf.id === 1).nbParticipants, 76);
}

const registrationPath = 'src/app/Components/inscription-conference/inscription-conference.ts';
const usesRouting = fs.existsSync(path.join(root, registrationPath));
if (usesRouting) {
  const { routes } = load('src/app/app.routes.ts');
  assert.equal(routes[0].redirectTo, 'accueil');
  assert.equal(routes.at(-1).path, '**');
  assert(routes.find(route => route.path === 'conferences').children.some(route => route.path === 'inscription/:id/:title'));
  assert(routes.some(route => route.path === 'inscription/:id/:title'));

  const { InscriptionConference } = load(registrationPath);
  const navigations = [];
  const routingInjector = core.createEnvironmentInjector([
    { provide: router.Router, useValue: { navigate: async commands => { navigations.push(commands); return true; } } }
  ], injector);
  const makeConfirmation = id => {
    const instance = core.runInInjectionContext(routingInjector, () => new InscriptionConference());
    // Simulation des valeurs livrées aux input() par le routeur.
    instance.id = core.signal(id);
    instance.title = core.signal('Titre reçu par URL');
    return instance;
  };
  const invalid = makeConfirmation('invalide');
  await invalid.confirm();
  assert.equal(invalid.conference(), null);
  assert(invalid.error());
  const full = makeConfirmation('3');
  await full.confirm();
  assert(full.error());
  const past = makeConfirmation('4');
  await past.confirm();
  assert(past.error());
  assert.equal(navigations.length, 0);
  const valid = makeConfirmation('1');
  const before = injector.get(ConferenceService).getById(1).nbParticipants;
  await valid.confirm();
  await valid.confirm();
  assert.equal(injector.get(ConferenceService).getById(1).nbParticipants, before + 1, 'Une confirmation ne réserve qu’une fois');
  assert.equal(navigations.length, 1);
  assert.equal(navigations[0][0], '/conferences');
  routingInjector.destroy();
}

const creationPath = 'src/app/Components/add-conference/add-conference.ts';
const usesCreation = fs.existsSync(path.join(root, creationPath));
if (usesCreation) {
  const { routes } = load('src/app/app.routes.ts');
  const creationRoute = routes.find(route => route.path === 'conferences/ajouter');
  assert.equal(typeof creationRoute.loadComponent, 'function', 'La création utilise une route lazy');
  assert.equal(creationRoute.component, undefined, 'Aucune référence eager au formulaire dans la route');
  const AddConference = await creationRoute.loadComponent();
  const service = injector.get(ConferenceService);
  const originalCount = service.conferences().length;
  const draft = { title: '  Nouvelle conférence  ', description: 'Une description de conférence valide.', date: new TestDate(2027, 11, 7), place: '  Tunis  ', maxParticipants: 12 };
  for (const invalidDraft of [
    { ...draft, title: '   ' },
    { ...draft, description: 'court' },
    { ...draft, place: ' ' },
    { ...draft, date: new TestDate(2025, 1, 1) },
    { ...draft, date: new TestDate(NaN) },
    { ...draft, maxParticipants: 0 },
    { ...draft, maxParticipants: -1 },
    { ...draft, maxParticipants: 1.5 }
  ]) assert.equal(service.addConference(invalidDraft), null, 'Données invalides refusées par le service');
  assert.equal(service.conferences().length, originalCount);
  const created = service.addConference(draft);
  assert(created);
  assert.equal(created.title, 'Nouvelle conférence');
  assert.equal(created.place, 'Tunis');
  assert.equal(created.nbParticipants, 0);
  assert(service.searchByTitle('NOUVELLE').some(conf => conf.id === created.id));
  const second = service.addConference({ ...draft, date: new TestDate(2026, 11, 7) });
  assert(second, 'Une création pour le jour courant est acceptée');
  assert.notEqual(second.id, created.id, 'Identifiants uniques');
  assert.equal(service.conferences().length, originalCount + 2);
  const { parseLocalDate } = load('src/app/Models/conference-validation.ts');
  assert.equal(parseLocalDate('2027-02-30'), null, 'Jour inexistant refusé');
  assert.equal(parseLocalDate('2027-13-01'), null);
  assert.equal(parseLocalDate('2028-02-29').getDate(), 29, 'Année bissextile acceptée');

  const navigations = [];
  const formInjector = core.createEnvironmentInjector([
    { provide: router.Router, useValue: { navigate: async (commands, extras) => { navigations.push({ commands, extras }); return true; } } }
  ], injector);
  const formComponent = core.runInInjectionContext(formInjector, () => new AddConference());
  assert.equal(formComponent.form.invalid, true);
  await formComponent.add();
  assert.equal(navigations.length, 0);
  assert.equal(service.conferences().length, originalCount + 2);
  const formValue = { title: 'Création depuis le formulaire', description: 'Une conférence ajoutée par le formulaire.', date: '2027-12-07', place: 'Ariana', maxParticipants: 20 };
  formComponent.form.setValue({ ...formValue, date: '2027-02-30', maxParticipants: 1.5 });
  assert(formComponent.form.controls.date.invalid);
  assert(formComponent.form.controls.maxParticipants.invalid);
  formComponent.form.setValue(formValue);
  assert.equal(formComponent.form.valid, true);
  await formComponent.add();
  await formComponent.add();
  assert.equal(service.conferences().length, originalCount + 3, 'Un double clic ne crée pas de doublon');
  assert.equal(navigations.length, 1);
  assert.equal(navigations[0].commands[0], '/conferences');
  assert(service.getById(navigations[0].extras.queryParams.added));
  formInjector.destroy();
}

injector.destroy();
console.log('Vérifications réussies : recherche, dates, inscription, capacité, sélection et output' + (usesServices ? ', services partagés et compteur.' : '.'));
if (usesRouting) console.log('Routage vérifié : routes statiques/enfant/404, confirmation valide ou refusée, redirection et protection du double clic.');
if (usesCreation) console.log('Création vérifiée : lazy loading, champs obligatoires, dates, capacité, ajout réactif, identifiants uniques, redirection et double clic.');
