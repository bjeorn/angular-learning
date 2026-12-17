# Angular Learning

En lärplattform för Angular och Angular Material (M3), byggd med Angular 22.
Plattformen ska innehålla interaktiva övningar, quiz, visualiseringar av koncept,
best practice och många förklarade exempel. Allt state lever bara under sessionen.

## Teknik

- **Angular 22** med standalone-komponenter, zoneless change detection, signals
  och ny control flow (`@if`, `@for`, `@switch`)
- **Angular Material 22** med Material 3-tema (egna paletter) och ljust/mörkt läge
- **Vitest** för enhetstester (via `@angular/build:unit-test`)
- **ESLint** (angular-eslint) och **Prettier**
- **GitHub Actions** kör format, lint, test och build på varje PR

## Kom igång

Kräver Node 22.22+ eller 24.15+ (se `.nvmrc`).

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
