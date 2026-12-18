import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om migreringen: egna komponenter som läste M2-temat. */
export const lesson: Lesson = {
  id: 'egna-komponenter',
  title: 'Egna komponenter utan theme-mixins',
  intro:
    'I en M2-app har ofta varje egen komponent en theme-mixin som tar emot temat och plockar ' +
    'ut färger och typografi. I M3 behövs inga sådana mixins. Komponenten läser ' +
    'systemvariablerna direkt i sin egen stilfil. Lektionen visar hur mixinen försvinner, ' +
    'vilken variabel som ersätter vilket M2-anrop och hur du ger din komponent ett eget ' +
    'API för färger som andra kan ändra.',
  objectives: [
    'Känna igen M2-mönstret med theme-mixins för egna komponenter',
    'Ersätta m2-get-color-from-palette med rätt systemvariabel',
    'Använda typografi-mixinsen från Material 22 i stället för m2-typography-level',
    'Bygga hover och disabled med state layer-variablerna',
    'Ge en egen komponent CSS-variabler som faller tillbaka på temat',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'M2-mönstret: en theme-mixin per komponent',
      description:
        'Komponentens färger kunde inte stå i komponentens egen stilfil, eftersom de bara ' +
        'fanns i Sass-objektet. Därför fick varje komponent en mixin som den globala ' +
        'temafilen inkluderade, en gång per tema.',
      files: [
        {
          name: '_kort-theme.scss',
          language: 'scss',
          code: `@use 'sass:map';
@use '@angular/material' as mat;

@mixin color($theme) {
  $config: mat.m2-get-color-config($theme);
  $primary: map.get($config, primary);
  $background: map.get($config, background);
  $foreground: map.get($config, foreground);

  .kort {
    background: mat.m2-get-color-from-palette($background, card);
    color: mat.m2-get-color-from-palette($foreground, text);
  }
  .kort-titel {
    color: mat.m2-get-color-from-palette($primary, default);
  }
}

@mixin typography($theme) {
  $config: mat.m2-get-typography-config($theme);
  .kort-titel {
    @include mat.m2-typography-level($config, headline-6);
  }
}`,
        },
        {
          name: 'styles.scss',
          language: 'scss',
          code: `@use './app/kort/kort-theme' as kort;

html {
  @include mat.all-component-themes($light-theme);
  @include kort.color($light-theme);
  @include kort.typography($light-theme);
}

.dark-theme {
  @include mat.all-component-colors($dark-theme);
  @include kort.color($dark-theme);
}`,
        },
      ],
      notes: [
        {
          file: '_kort-theme.scss',
          lines: '10-17',
          text:
            'Selektorerna är globala, eftersom mixinen inkluderas i den globala stilfilen. ' +
            'Komponentens inkapsling hjälper inte.',
        },
        {
          file: 'styles.scss',
          lines: '5-6',
          text: 'Varje ny komponent måste läggas till här. Glömmer man det saknar komponenten färger.',
        },
        {
          file: 'styles.scss',
          lines: '11',
          text: 'Samma färgregler en gång till för mörkt läge.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Samma komponent i M3',
      description:
        'Mixinen, importen i temafilen och det mörka temat försvinner. Stilarna står i ' +
        'komponentens egen fil och är inkapslade som alla andra stilar.',
      files: [
        {
          name: 'kort.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;

:host {
  display: block;
  padding: 16px;
  background: var(--mat-sys-surface-container-low);
  color: var(--mat-sys-on-surface);
  border-radius: var(--mat-sys-corner-medium);
}

.kort-titel {
  @include mat.typography-headline-small;
  color: var(--mat-sys-primary);
}`,
        },
      ],
      notes: [
        {
          lines: '6-7',
          text:
            'M2:s card-bakgrund och text blir en surface-container-nivå och ' +
            '<code>on-surface</code>. Mörkt läge följer med automatiskt.',
        },
        {
          lines: '12',
          text:
            '<code>headline-6</code> mappas till <code>headline-small</code>. Mixinen kom i ' +
            'Material 22.0 och sätter både <code>font</code> och <code>letter-spacing</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Översättningstabell för vanliga anrop',
      description:
        'Vänsterkolumnen är M2-anropet <code>m2-get-color-from-palette($palett, nyckel)</code>. ' +
        'Högerkolumnen är variabeln som ersätter det.',
      files: [
        {
          name: 'oversattning.scss',
          language: 'scss',
          code: `// ($primary, default)               -> var(--mat-sys-primary)
// ($primary, default-contrast)      -> var(--mat-sys-on-primary)
// ($primary, lighter)               -> var(--mat-sys-primary-container)
//                                      + var(--mat-sys-on-primary-container)
// ($accent, default)                -> var(--mat-sys-tertiary)
// ($warn, default)                  -> var(--mat-sys-error)
// ($background, background)         -> var(--mat-sys-surface)
// ($background, card)               -> var(--mat-sys-surface-container-low)
// ($background, hover)              -> state layer, se nedan
// ($foreground, text)               -> var(--mat-sys-on-surface)
// ($foreground, secondary-text)     -> var(--mat-sys-on-surface-variant)
// ($foreground, divider)            -> var(--mat-sys-outline-variant)
// ($foreground, disabled-text)      -> on-surface med 38 % opacitet`,
        },
      ],
      notes: [
        {
          lines: '3-4',
          text:
            'En ljusare nyans av primary var ofta en bakgrund. I M3 är det en container, och ' +
            'texten på den har sin egen roll.',
        },
        {
          lines: '8',
          text:
            'Välj nivå efter hur mycket ytan ska framträda. Materials elevated card använder ' +
            '<code>surface-container-low</code>, filled card <code>surface-container-highest</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Hover, fokus och disabled',
      description:
        'M2 hade färdiga nycklar för hover och disabled. M3 beskriver dem som en state layer: ' +
        'textfärgen blandad med en opacitet som temat bestämmer.',
      files: [
        {
          name: 'rad.scss',
          language: 'scss',
          code: `.rad:hover {
  background: color-mix(
    in srgb,
    var(--mat-sys-on-surface) calc(var(--mat-sys-hover-state-layer-opacity) * 100%),
    transparent
  );
}

.rad:focus-visible {
  background: color-mix(
    in srgb,
    var(--mat-sys-on-surface) calc(var(--mat-sys-focus-state-layer-opacity) * 100%),
    transparent
  );
}

.rad.disabled {
  color: color-mix(in srgb, var(--mat-sys-on-surface) 38%, transparent);
}`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            'Opaciteten är 0,08 för hover och 0,12 för fokus. Samma värden som Materials egna ' +
            'komponenter använder, och de följer temat om någon ändrar dem.',
        },
        {
          lines: '18',
          text:
            'Disabled-text är <code>on-surface</code> med 38 %, som i Material. Med ' +
            '<code>color-mix()</code> påverkas bara texten, inte bakgrunden som med ' +
            '<code>opacity</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ett eget API med CSS-variabler',
      description:
        'I M2 kunde temat skickas in med en annan palett för att ge en komponent andra färger. ' +
        'I M3 ger du komponenten egna CSS-variabler med temat som reserv. Den som använder ' +
        'komponenten sätter variabeln, och komponentens interna stilar förblir privata.',
      files: [
        {
          name: 'kort.scss',
          language: 'scss',
          code: `:host {
  background: var(--kort-bakgrund, var(--mat-sys-surface-container-low));
  color: var(--kort-text, var(--mat-sys-on-surface));
}`,
        },
        {
          name: 'kampanj.scss',
          language: 'scss',
          code: `.kampanj {
  --kort-bakgrund: var(--mat-sys-tertiary-container);
  --kort-text: var(--mat-sys-on-tertiary-container);
}`,
        },
      ],
      notes: [
        {
          file: 'kort.scss',
          lines: '2-3',
          text:
            'Andra värdet i <code>var()</code> används när variabeln inte är satt. Utan ' +
            'anpassning följer kortet temat.',
        },
        {
          file: 'kampanj.scss',
          lines: '2-3',
          text:
            'Alla kort inne i <code>.kampanj</code> får tertiary-färger. Byt alltid bakgrund ' +
            'och text som ett par.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Systemvariabler i en app som fortfarande har M2-tema',
      description:
        '<code>mat.all-component-themes()</code> skriver inte ut några ' +
        '<code>--mat-sys-*</code>-variabler. En komponent som redan läser dem får ingen färg ' +
        'alls. Lägg till <code>mat.m2-theme()</code> under migreringen.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `html {
  @include mat.all-component-themes($light-theme);
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `html {
  @include mat.all-component-themes($light-theme);
  @include mat.m2-theme($light-theme);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Hårdkodad hover-färg',
      description:
        'Svart med fyra procents opacitet var en vanlig hover i M2. På en mörk yta syns den ' +
        'inte alls.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.rad:hover {
  background: rgba(0, 0, 0, 0.04);
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.rad:hover {
  background: color-mix(
    in srgb,
    var(--mat-sys-on-surface) calc(var(--mat-sys-hover-state-layer-opacity) * 100%),
    transparent
  );
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'font-variabeln utan letter-spacing',
      description:
        '<code>font</code> är en kortform som inte innehåller <code>letter-spacing</code>. ' +
        'Nivåer som <code>label-small</code> har en tracking som då försvinner. Mixinen sätter ' +
        'båda.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.etikett {
  font: var(--mat-sys-label-small);
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;

.etikett {
  @include mat.typography-label-small;
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Flytta stilarna från theme-mixinen till komponentens egen stilfil.',
      'Välj variabel efter roll: yta, text på ytan, accent eller avdelare.',
      'Använd <code>mat.typography-*</code>-mixinsen för text, så följer tracking med.',
      'Bygg hover och fokus med state layer-opaciteterna från temat.',
      'Ge komponenter som ska kunna färgas egna CSS-variabler med temat som reserv.',
    ],
    dont: [
      'Behålla theme-mixins med <code>m2-get-color-from-palette()</code> efter migreringen.',
      'Hårdkoda hover- och disabled-färger med <code>rgba()</code>.',
      'Låta andra komponenter skriva CSS mot din komponents interna klasser.',
      'Läsa <code>--mat-sys-*</code> i en M2-app utan <code>mat.m2-theme()</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'kort-scss',
      title: 'Översätt en theme-mixin',
      instructions:
        'Kortets M2-stilar står rad för rad. Välj för varje rad vad den ska bli i M3. Koden ' +
        'under listan visar komponentens nya stilfil.',
      component: () =>
        import('./rad-labb/line-migration-exercises').then((m) => m.ComponentScssExercise),
      hints: [
        'En theme-mixin behövs inte. Stilarna kan ligga direkt på komponentens värdelement.',
        'Tänk på vad färgen är till för: yta, text på yta eller avdelare.',
        'body-1 heter body-large i M3.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'var',
        type: 'single',
        prompt: 'Var står en egen komponents temafärger i M3?',
        options: [
          { id: 'a', text: 'I en theme-mixin som temafilen inkluderar' },
          { id: 'b', text: 'I komponentens egen stilfil, som systemvariabler' },
          { id: 'c', text: 'I en global fil per läge' },
        ],
        correct: ['b'],
        explanation: 'Variablerna finns redan på sidan. Komponenten läser dem där den behöver dem.',
      },
      {
        id: 'divider',
        type: 'single',
        prompt: 'Vad ersätter <code>m2-get-color-from-palette($foreground, divider)</code>?',
        options: [
          { id: 'a', text: '<code>var(--mat-sys-outline-variant)</code>' },
          { id: 'b', text: '<code>var(--mat-sys-surface-variant)</code>' },
          { id: 'c', text: '<code>var(--mat-sys-on-surface)</code>' },
        ],
        correct: ['a'],
        explanation: 'Avdelare och diskreta ramar har <code>outline-variant</code>.',
      },
      {
        id: 'hover',
        type: 'single',
        prompt: 'Hur bygger du en hover-bakgrund som fungerar i båda lägena?',
        options: [
          { id: 'a', text: '<code>rgba(0, 0, 0, 0.04)</code>' },
          {
            id: 'b',
            text: '<code>on-surface</code> blandad med <code>--mat-sys-hover-state-layer-opacity</code>',
          },
          { id: 'c', text: '<code>var(--mat-sys-primary)</code> med <code>opacity: 0.08</code>' },
        ],
        correct: ['b'],
        explanation:
          'State layer-färgen är textfärgen på ytan, som byter med läget. Opacity på elementet ' +
          'gör även innehållet genomskinligt.',
      },
      {
        id: 'mixin',
        type: 'multiple',
        prompt: 'Vad gör <code>@include mat.typography-body-large</code>?',
        options: [
          { id: 'a', text: 'Sätter <code>font: var(--mat-sys-body-large)</code>' },
          { id: 'b', text: 'Sätter <code>letter-spacing</code> från temats tracking' },
          { id: 'c', text: 'Laddar typsnittet' },
        ],
        correct: ['a', 'b'],
        explanation:
          'Mixinen kom i Material 22.0. Typsnittet måste laddas separat, till exempel från ' +
          'Google Fonts.',
      },
      {
        id: 'api',
        type: 'single',
        prompt: 'Ett kort ska kunna få tertiary-färger i en kampanjsektion. Vad är bäst?',
        options: [
          { id: 'a', text: 'Kampanjsektionen skriver CSS mot kortets interna klasser' },
          {
            id: 'b',
            text: 'Kortet läser <code>var(--kort-bakgrund, …)</code> och sektionen sätter variabeln',
          },
          { id: 'c', text: 'En theme-mixin för kortet med en annan palett' },
        ],
        correct: ['b'],
        explanation:
          'Egna CSS-variabler med temat som reserv är ett stabilt API. Interna klasser kan ' +
          'ändras utan att någon märker det.',
      },
    ],
  },
  summary: [
    'Theme-mixins för egna komponenter behövs inte i M3.',
    'Varje M2-anrop har en variabel: card blir en surface-container, text blir ' +
      '<code>on-surface</code>, divider blir <code>outline-variant</code>.',
    'Typografi-mixinsen från Material 22 sätter font och letter-spacing.',
    'Hover, fokus och disabled byggs med state layer-variablerna.',
    'Egna CSS-variabler med temat som reserv ger komponenten ett stabilt API.',
  ],
  readMore: [
    {
      title: 'Theming your components',
      url: 'https://material.angular.dev/guide/theming-your-components',
      source: 'material',
      description: 'Alla systemvariabler, klasser och avsnittet om M2-mixins.',
    },
    {
      title: 'Theming Angular Material',
      url: 'https://material.angular.dev/guide/theming',
      source: 'material',
    },
  ],
};
