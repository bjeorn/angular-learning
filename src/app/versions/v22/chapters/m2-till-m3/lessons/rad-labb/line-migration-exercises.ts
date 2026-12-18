import { Component, input } from '@angular/core';
import { LineMigrationLab, Migreringsuppgift } from './line-migration-lab';

/*
 * Lektionssidan skickar bara `exerciseId` till en övningskomponent. De här omslagen väljer vilken
 * fil som ska migreras.
 */

/** Lektionen om temafilen: en M2-temafil ska bli ett M3-tema med mat.theme(). */
export const TEMAFIL: Migreringsuppgift = {
  filnamn: 'styles.scss',
  language: 'scss',
  fore: `@use '@angular/material' as mat;
@use './theme-colors' as brand;
`,
  rader: [
    {
      fore: '@include mat.core();',
      alternativ: [
        { id: 'behall', kod: '@include mat.core();' },
        { id: 'bort', kod: null },
      ],
      ratt: 'bort',
      forklaring:
        'mat.core() gör ingenting i Material 22 och är utfasad. Raden kan tas bort direkt.',
    },
    {
      fore: '$primary: mat.m2-define-palette(mat.$m2-indigo-palette, 500);',
      alternativ: [
        { id: 'behall', kod: '$primary: mat.m2-define-palette(mat.$m2-indigo-palette, 500);' },
        { id: 'm3', kod: '$primary: mat.$indigo-palette;' },
        { id: 'bort', kod: null },
      ],
      ratt: 'bort',
      forklaring:
        'Paletterna kommer nu från _theme-colors.scss, som schematicen genererade från ' +
        'teamets färger. Det finns ingen M3-palett som heter $indigo-palette.',
    },
    {
      fore: '$accent: mat.m2-define-palette(mat.$m2-pink-palette, A200, A100, A400);',
      alternativ: [
        {
          id: 'behall',
          kod: '$accent: mat.m2-define-palette(mat.$m2-pink-palette, A200, A100, A400);',
        },
        { id: 'secondary', kod: '$secondary: brand.$tertiary-palette;' },
        { id: 'bort', kod: null },
      ],
      ratt: 'bort',
      forklaring:
        'Accentfärgen gavs till schematicen som tertiary och finns som brand.$tertiary-palette.',
    },
    {
      fore: '$theme: mat.m2-define-light-theme((color: (primary: $primary, accent: $accent)));',
      alternativ: [
        {
          id: 'behall',
          kod: '$theme: mat.m2-define-light-theme((color: (primary: $primary, accent: $accent)));',
        },
        { id: 'bort', kod: null },
      ],
      ratt: 'bort',
      forklaring: 'Med mat.theme() finns inget temaobjekt att spara i en variabel.',
    },
    {
      fore: 'html { @include mat.all-component-themes($theme); }',
      alternativ: [
        { id: 'behall', kod: 'html { @include mat.all-component-themes($theme); }' },
        { id: 'objekt', kod: 'html { @include mat.theme($theme); }' },
        {
          id: 'm3',
          kod: `html {
  color-scheme: light dark;
  @include mat.theme((
    color: (primary: brand.$primary-palette, tertiary: brand.$tertiary-palette),
    typography: Roboto,
    density: 0,
  ));
}`,
        },
      ],
      ratt: 'm3',
      forklaring:
        'mat.theme() tar en karta med färg, typografi och täthet, inte ett M2-objekt. ' +
        'color-scheme gör att temat följer användarens läge.',
    },
    {
      fore: '.dark-theme { @include mat.all-component-colors($dark-theme); }',
      alternativ: [
        { id: 'behall', kod: '.dark-theme { @include mat.all-component-colors($dark-theme); }' },
        { id: 'palett', kod: '.dark-theme { @include mat.theme((color: mat.$azure-palette)); }' },
        { id: 'scheme', kod: '.dark-theme { color-scheme: dark; }' },
      ],
      ratt: 'scheme',
      forklaring:
        'Färgerna är skrivna med light-dark(), så mörkt läge är bara color-scheme: dark. En ' +
        'annan palett ger andra färger, inte mörkt läge.',
    },
    {
      fore: '@include mat.typography-hierarchy($theme);',
      alternativ: [
        { id: 'behall', kod: '@include mat.typography-hierarchy($theme);' },
        { id: 'klasser', kod: 'html { @include mat.system-classes(); }' },
      ],
      ratt: 'klasser',
      forklaring:
        '$theme finns inte längre. mat.system-classes() ger klasser som mat-font-headline-md, ' +
        'mat-bg-surface och mat-shadow-2, som ersätter M2:s typografi- och elevationsklasser.',
    },
  ],
  klar:
    'Temafilen är migrerad: inga M2-objekt kvar, ett mat.theme() och mörkt läge via ' +
    'color-scheme. Hela filen kompilerar mot Material 22.',
};

/** Lektionen om egna komponenter: en M2-theme-mixin ska bli vanliga stilar med systemvariabler. */
export const KORT: Migreringsuppgift = {
  filnamn: 'kort.scss',
  language: 'scss',
  fore: `@use '@angular/material' as mat;`,
  efter: `}`,
  rader: [
    {
      fore: `@use 'sass:map';`,
      alternativ: [
        { id: 'behall', kod: `@use 'sass:map';` },
        { id: 'bort', kod: null },
      ],
      ratt: 'bort',
      forklaring: 'Det finns ingen temakarta att plocka värden ur längre.',
    },
    {
      fore: '@mixin kort-theme($theme) {',
      alternativ: [
        { id: 'behall', kod: '@mixin kort-theme($theme) {' },
        { id: 'host', kod: ':host {' },
      ],
      ratt: 'host',
      forklaring:
        'Stilarna flyttar in i komponentens egen stilfil. Ingen behöver inkludera en mixin ' +
        'med temat.',
    },
    {
      fore: '  $background: map.get(mat.m2-get-color-config($theme), background);',
      alternativ: [
        {
          id: 'behall',
          kod: '  $background: map.get(mat.m2-get-color-config($theme), background);',
        },
        { id: 'bort', kod: null },
      ],
      ratt: 'bort',
      forklaring: 'Systemvariablerna finns redan på sidan. Inget behöver hämtas ur temat.',
    },
    {
      fore: '  background: mat.m2-get-color-from-palette($background, card);',
      alternativ: [
        { id: 'vit', kod: '  background: #ffffff;' },
        { id: 'container', kod: '  background: var(--mat-sys-primary-container);' },
        { id: 'yta', kod: '  background: var(--mat-sys-surface-container-low);' },
      ],
      ratt: 'yta',
      forklaring:
        'M2:s card-bakgrund blir en surface-container-nivå. Ett elevated card i Material har ' +
        'surface-container-low.',
    },
    {
      fore: '  color: mat.m2-get-color-from-palette($foreground, text);',
      alternativ: [
        { id: 'on-primary', kod: '  color: var(--mat-sys-on-primary);' },
        { id: 'on-surface', kod: '  color: var(--mat-sys-on-surface);' },
      ],
      ratt: 'on-surface',
      forklaring: 'Text på en yta har on-surface. on-primary hör till primary-bakgrunden.',
    },
    {
      fore: '  @include mat.m2-typography-level($config, body-1);',
      alternativ: [
        { id: 'body-1', kod: '  font: var(--mat-sys-body-1);' },
        { id: 'mixin', kod: '  @include mat.typography-body-large;' },
      ],
      ratt: 'mixin',
      forklaring:
        'body-1 blir body-large. Mixinen från Material 22 sätter både font och ' +
        'letter-spacing. Variabeln --mat-sys-body-1 finns inte.',
    },
    {
      fore: '  border-bottom: 1px solid mat.m2-get-color-from-palette($foreground, divider);',
      alternativ: [
        {
          id: 'outline-variant',
          kod: '  border-bottom: 1px solid var(--mat-sys-outline-variant);',
        },
        { id: 'primary', kod: '  border-bottom: 1px solid var(--mat-sys-primary);' },
      ],
      ratt: 'outline-variant',
      forklaring: 'Avdelare har outline-variant, samma färg som mat-divider använder.',
    },
    {
      fore: '  @include mat.elevation(8);',
      alternativ: [
        { id: 'behall', kod: '  @include mat.elevation(8);' },
        { id: 'level', kod: '  box-shadow: var(--mat-sys-level2);' },
      ],
      ratt: 'level',
      forklaring:
        'M2:s 25 nivåer blir sex. level2 motsvarar ungefär de mellersta M2-nivåerna och följer ' +
        'temat.',
    },
  ],
  klar:
    'Komponenten läser temat direkt: ingen mixin, ingen temakarta och inga hårdkodade färger. ' +
    'Den följer ljust och mörkt läge utan extra kod.',
};

@Component({
  selector: 'app-theme-file-exercise',
  imports: [LineMigrationLab],
  template: `<app-line-migration-lab [uppgift]="uppgift" [exerciseId]="exerciseId()" />`,
})
export class ThemeFileExercise {
  readonly exerciseId = input<string>();
  protected readonly uppgift = TEMAFIL;
}

@Component({
  selector: 'app-component-scss-exercise',
  imports: [LineMigrationLab],
  template: `<app-line-migration-lab [uppgift]="uppgift" [exerciseId]="exerciseId()" />`,
})
export class ComponentScssExercise {
  readonly exerciseId = input<string>();
  protected readonly uppgift = KORT;
}
