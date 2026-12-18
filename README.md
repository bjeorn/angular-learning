# Angular Learning

En lärplattform för Angular och Angular Material (M3), byggd med Angular 22.
Plattformen ska innehålla interaktiva övningar, quiz, visualiseringar av koncept,
best practice och många förklarade exempel. Allt tillstånd lever bara under sessionen.

## Teknik

- **Angular 22** med standalone-komponenter, zoneless change detection, signals
  och ny control flow (`@if`, `@for`, `@switch`)
- **Angular Material 22** med Material 3-tema (egna paletter) och ljust/mörkt läge
- **Vitest** för enhetstester (via `@angular/build:unit-test`)
- **ESLint** (angular-eslint) och **Prettier**
- **GitHub Actions** kör format, lint, test och build på varje PR

## Kom igång

Kräver Node 22.22+ eller 24.15+ (se `.nvmrc`) och **npm 12+**. Uppgradera npm med:

```bash
npm install -g npm@12
```

`.npmrc` har `engine-strict=true`, så en äldre npm avbryter installationen med `EBADENGINE`.

npm 12 kör inte paketens install-skript om de inte är godkända. Fältet `allowScripts` i
`package.json` listar de skript som uttryckligen nekats (esbuild, lmdb, msgpackr-extract,
@parcel/watcher). De behövs inte, eftersom färdigbyggda binärer installeras som optional
dependencies. Granska nya med `npm install-scripts ls`.

```bash
npm install
npm start          # utvecklingsserver på http://localhost:4200
```

## Skript

| Kommando               | Vad det gör                             |
| ---------------------- | --------------------------------------- |
| `npm start`            | Startar utvecklingsservern              |
| `npm test`             | Kör Vitest i watch-läge                 |
| `npm run test:ci`      | Kör testerna en gång (som i CI)         |
| `npm run lint`         | ESLint för TypeScript och templates     |
| `npm run format`       | Formaterar all kod med Prettier         |
| `npm run format:check` | Kontrollerar formatering utan att ändra |
| `npm run build`        | Produktionsbygge till `dist/`           |

## Tema

- Paletterna genereras med
  `ng generate @angular/material:theme-color` och ligger i
  `src/styles/_theme-colors.scss` (primär `#6750A4`, sekundär `#00796B`, tertiär `#C2185B`).
  Kör schematicen igen med nya färger för att byta tema.
- `src/styles.scss` applicerar temat med `mat.theme()` på `<html>`. Färgerna använder
  CSS-funktionen `light-dark()`, så läget styrs helt av `color-scheme`.
- `ThemeService` (`src/app/theme/`) håller valt läge (system, ljust, mörkt) i en signal
  och sätter klassen `theme-light` eller `theme-dark` på `<html>`. `ThemeToggle` är
  knappen som växlar läge.
- Använd Materials systemvariabler (`var(--mat-sys-primary)` osv.) i egna komponenter
  så följer de temat automatiskt.

## Struktur

```
src/app/
  core/
    models/course.model.ts   CourseVersion: en kursversion med sina kapitel
    models/lesson.model.ts   Datamodellen: Chapter, LessonRef, Lesson och sektionstyperna
    content/versions.ts      Alla kursversioner (VERSIONS) och token COURSE_VERSIONS
    content/course.service.ts  CourseService: aktuell version och kapitel (från URL:en) + länkar
    progress/progress.ts     ProgressService: framsteg i signaler, bara för sessionen
  layout/shell/              Verktygsrad + sidonavigering + innehållsyta
  lesson/
    chapter.routes.ts        Routes per kapitel (lazy via loadChildren)
    chapter-overview/        Kapitlets startsida
    lesson-page/             Renderar en lektions sektioner
    sections/                Kodexempel, quiz och värd för övningar/visualiseringar
  versions/<version>/        En kursversion, t.ex. v22
    <version>.course.ts      Versionens metadata och kapitel i ordning
    chapters/<kapitel>/      Ett kapitel: <kapitel>.chapter.ts + lektionsinnehåll
  pages/                     Startsida och 404
```

### Routes

| URL                                      | Visar                         | Laddas                                   |
| ---------------------------------------- | ----------------------------- | ---------------------------------------- |
| `/`                                      | Omdirigerar till `/v22`       |                                          |
| `/<version>`                             | Versionens startsida          | lazy                                     |
| `/<version>/kapitel/<kapitel>`           | Kapitelöversikten             | kapitlets routes lazy via `loadChildren` |
| `/<version>/kapitel/<kapitel>/<lektion>` | En lektion                    | lektionens innehåll lazy via en resolver |
| `/kapitel/...`                           | Gamla adresser, till aktuella |                                          |

Kapitlens metadata (titlar, lektionslistor) laddas direkt så att sidonavigeringen kan visa
dem. Lektionernas innehåll och komponenter laddas först när man öppnar lektionen.

### Kursversioner

Kursen är skriven för en viss version av Angular och Angular Material. Varje version har sitt
eget innehåll under `versions/<version>/` och sina egna URL:er under `/<version>/`, så att en
äldre version kan ligga kvar när en ny läggs till. Versionen som visas syns i verktygsraden,
där man också byter version. Framsteg räknas per version.

Lägga till en ny version, t.ex. Angular 23:

1. Kopiera `versions/v22/` till `versions/v23/` och byt namn på `v22.course.ts` till
   `v23.course.ts` (exporten `V23`, `id: 'v23'`, `label`, `angular`, `material`, `highlights`).
2. Lägg in `V23` först i `VERSIONS` i `core/content/versions.ts`. Sätt `status: 'aktuell'` på
   den nya och `status: 'äldre'` på den gamla. Den första aktuella versionen är standard.
3. Uppdatera lektionerna i den nya mappen för det som ändrats i versionen.

Komponenter bygger länkar med `CourseService.chapterLink()` och ska inte skriva `/v22/...` själva.

### Lägga till en lektion

1. Skriv innehållet som ett `Lesson`-objekt, t.ex. `versions/v22/chapters/signals/lessons/signal-och-computed.ts`
   som exporterar `export const lesson: Lesson = { ... }`. Lektionen följer
   [lektionsmallen](#lektionsmallen). `versions/v22/chapters/signals/lessons/signal-och-computed.ts` använder
   alla delar.
2. Registrera den i kapitlets `lessons` i `versions/v22/chapters/signals/signals.chapter.ts`:

   ```ts
   {
     id: 'signal-och-computed',
     title: 'signal() och computed()',
     summary: 'Skrivbara och härledda signaler.',
     level: 'grund',
     estimatedMinutes: 20,
     load: () => import('./lessons/signal-och-computed').then((m) => m.lesson),
   }
   ```

3. Interaktiva delar (visualiseringar och övningar) är vanliga standalone-komponenter som
   anges med en loader, t.ex. `component: () => import('./viz/graf').then((m) => m.Graf)`.
   En övningskomponent kan deklarera `exerciseId = input<string>()` och anropa
   `inject(ProgressService).completeExercise(id)` när den är löst. Behöver samma komponent
   användas med olika mål, gör ett litet omslag per övning (se
   `versions/v22/chapters/signals/lessons/signalgraf/graph-exercises.ts`).

### Lektionsmallen

Alla lektioner har samma delar, i samma ordning och med samma rubriker, så att läsaren
känner igen sig. Ordningen bestäms av `LessonPage`, inte av innehållet, och typen `Lesson`
kräver de obligatoriska delarna. Valfria delar som saknas hoppas över och numreringen anpassas.

| Del                    | Fält           | Krav                                               |
| ---------------------- | -------------- | -------------------------------------------------- |
| Ingress                | `intro`        | Ett par meningar om vad lektionen handlar om       |
| Efter lektionen kan du | `objectives`   | 2-5 mål som börjar med ett verb                    |
| 1. Genomgång           | `walkthrough`  | `explanation`, `code`, `callout`, `visualization`  |
| 2. Vanliga misstag     | `pitfalls`     | Valfri. `code` (fel/rätt-flikar) eller `callout`   |
| 3. Best practice       | `bestPractice` | Både `do` och `dont`                               |
| 4. Öva                 | `exercises`    | Valfri. En eller flera övningar                    |
| 5. Testa dig själv     | `quiz`         | Minst en fråga                                     |
| 6. Sammanfattning      | `summary`      | 3-6 korta punkter                                  |
| 7. Läs mer             | `readMore`     | Länkar till angular.dev eller material.angular.dev |

`src/app/core/content/lesson-template.spec.ts` laddar alla registrerade lektioner och kontrollerar
det som typerna inte kan uttrycka: antal mål och punkter, att quizsvaren finns bland
alternativen, unika id:n, att länkarna går till den officiella dokumentationen och att varje
`<dfn>` finns i ordlistan.

### Sektionstyper

| `kind`          | Används till                                               |
| --------------- | ---------------------------------------------------------- |
| `explanation`   | Löptext med rubrik                                         |
| `code`          | Kodexempel med en flik per fil och förklaringar per rad    |
| `callout`       | Tips, info eller varning                                   |
| `visualization` | Interaktiv visualisering (lazy komponent)                  |
| `exercise`      | Övning med instruktioner, ledtrådar, lösning och komponent |

Quizfrågor har ett (`single`) eller flera (`multiple`) rätta svar. Länkar under "Läs mer" har
en `source` (`guide`, `api`, `tutorial` eller `material`) som styr ikon och etikett.

Text i innehållet får innehålla enkel inline-HTML (`<code>`, `<strong>`, `<em>`, `<dfn>`).
Den renderas med `[innerHTML]` och saneras av Angular. Länka inte med `<a href>` i lektionstext:
en vanlig länk laddar om sidan och nollställer sessionens framsteg.

### Termer och språk

Lektionerna är skrivna på svenska, men läsaren behöver känna igen de engelska termerna från
dokumentationen, felmeddelanden och sökresultat. Därför gäller:

- Löptexten skrivs på svenska.
- Namn på API:er och kod står som de heter, i `<code>`.
- Etablerade engelska begrepp som utvecklare söker på (provider, guard, resolver, interceptor,
  pipe, harness, fixture, debounce ...) behålls på engelska.
- En svensk term som översätter ett engelskt begrepp markeras med `<dfn>` första gången den
  förekommer i en lektion: `<dfn>ändringsdetektering</dfn>`. Står ordet i böjd form anges
  grundformen i `title`: `<dfn title="injektor">injektorn</dfn>`.

Alla termer, svenska och engelska, står i `src/app/core/content/glossary.ts`, som också visas på
sidan Ordlista (`/<version>/ordlista`). `TermsDirective` (`src/app/shared/terms/`) gör varje
`<dfn>` i en lektion fokuserbar och visar den engelska termen i en tooltip. Den fungerar med mus,
tangentbord och pekskärm, och Escape döljer den. Lägg till termen i ordlistan innan den används;
annars fallerar `lesson-template.spec.ts`.

### Framsteg

`ProgressService` håller klara lektioner, quizresultat och klara övningar i signaler.
Inget sparas: en omladdning av sidan nollställer allt, och knappen i verktygsraden
nollställer manuellt.
