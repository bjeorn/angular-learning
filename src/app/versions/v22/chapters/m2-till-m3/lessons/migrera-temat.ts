import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om migreringen: temafilen från M2-objekt till mat.theme(). */
export const lesson: Lesson = {
  id: 'migrera-temat',
  title: 'Migrera temafilen steg för steg',
  intro:
    'Temafilen är det första som ska bytas, och det går att göra i små steg. Lektionen visar ' +
    'en väg som fungerar i en riktig app: inventera, ta fram paletter från teamets ' +
    'varumärkesfärger, byt till <code>mat.theme()</code> och låt <code>color-scheme</code> ' +
    'sköta mörkt läge. Har ni mycket egen SCSS kan <code>mat.m2-theme()</code> ge er ' +
    'systemvariablerna redan innan utseendet byts.',
  objectives: [
    'Inventera vad i en M2-app som påverkas av migreringen',
    'Ta fram M3-paletter från varumärkesfärger med theme-color-schematicen',
    'Ersätta m2-define-light-theme och all-component-themes med mat.theme()',
    'Byta ett separat mörkt tema mot color-scheme',
    'Migrera gradvis med mat.m2-theme() när det behövs',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Steg 1: inventera',
      description:
        'Sök igenom koden innan du ändrar något. Varje träff hör till ett av stegen i den här ' +
        'eller de två följande lektionerna.',
      files: [
        {
          name: 'terminal',
          language: 'bash',
          code: `# Temafilen och andra globala stilar
grep -rn "m2-define\\|all-component-\\|typography-hierarchy\\|elevation-classes" src

# Egna theme-mixins
grep -rn "m2-get-color\\|m2-get-typography\\|m2-typography-level" src

# Mallar med M2-attribut och -klasser
grep -rn 'color="\\(primary\\|accent\\|warn\\)"' src
grep -rn "mat-elevation-z\\|mat-headline-\\|mat-subtitle-\\|mat-body-" src

# CSS mot Materials interna klasser
grep -rn "\\.mdc-\\|\\.mat-mdc-\\|::ng-deep" src`,
        },
      ],
      notes: [
        {
          lines: '1-2',
          text: 'Temafilen, oftast <code>styles.scss</code> eller <code>_theme.scss</code>. Den här lektionen.',
        },
        {
          lines: '4-5',
          text: 'Egna komponenter som läser temat. Nästa lektion.',
        },
        {
          lines: '7-9',
          text:
            'Mallar som förlitar sig på M2-beteende. Lektionen om komponenter som beter sig ' +
            'annorlunda.',
        },
        {
          lines: '11-12',
          text:
            'Stilar som skriver över Materials DOM. De går ofta sönder i M3 och ska bli ' +
            '<code>overrides</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Steg 2: paletter från varumärkesfärgerna',
      description:
        'M2-paletterna går inte att använda i <code>mat.theme()</code>. Schematicen genererar ' +
        'tonala paletter från en hex-färg, med kontrast som räcker för tillgänglighet.',
      files: [
        {
          name: 'terminal',
          language: 'bash',
          code: `ng generate @angular/material:theme-color \\
  --primary-color="#3f51b5" \\
  --tertiary-color="#ff4081" \\
  --directory=src/styles/`,
        },
        {
          name: '_theme-colors.scss',
          language: 'scss',
          code: `// Genererad fil (förkortad)
$_palettes: (
  primary: (
    0: #000000,
    10: #00105c,
    ...
    40: #4355b9,
    ...
    100: #ffffff,
  ),
  secondary: (...),
  tertiary: (...),
  neutral: (...),
  neutral-variant: (...),
  error: (...),
);

$primary-palette: map.merge(map.get($_palettes, primary), $_rest);
$tertiary-palette: map.merge(map.get($_palettes, tertiary), $_rest);`,
        },
      ],
      notes: [
        {
          file: 'terminal',
          lines: '2',
          text:
            'Teamets gamla primary-färg, till exempel nyans 500 ur M2:s indigo-palett. Utan ' +
            'flaggor frågar schematicen efter färgerna.',
        },
        {
          file: 'terminal',
          lines: '3',
          text:
            'M2:s accent-färg blir tertiary. secondary, neutral och error räknas fram från ' +
            'primary om du inte anger dem.',
        },
        {
          file: 'terminal',
          lines: '4',
          text:
            'Avsluta katalogen med <code>/</code>. Utan snedstreck hamnar filen bredvid ' +
            'katalogen, som <code>src/styles_theme-colors.scss</code>.',
        },
        {
          file: '_theme-colors.scss',
          lines: '7',
          text:
            '#3f51b5 gav ton 40 = #4355b9. Din hex-färg blir inte nödvändigtvis exakt ton 40, alltså <code>primary</code> i ' +
            'ljust läge. Paletten byggs kring färgens kulör så att alla toner får rätt ljushet.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Steg 3: den nya temafilen',
      description: 'Före och efter för en typisk M2-app med ljust och mörkt läge.',
      files: [
        {
          name: 'fore.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;

@include mat.core();

$primary: mat.m2-define-palette(mat.$m2-indigo-palette, 500);
$accent: mat.m2-define-palette(mat.$m2-pink-palette, A200, A100, A400);

$light-theme: mat.m2-define-light-theme((
  color: (primary: $primary, accent: $accent),
  typography: mat.m2-define-typography-config(),
  density: 0,
));
$dark-theme: mat.m2-define-dark-theme((
  color: (primary: $primary, accent: $accent),
));

@include mat.elevation-classes();
@include mat.app-background();

html {
  @include mat.all-component-themes($light-theme);
  @include mat.typography-hierarchy($light-theme);
}

.dark-theme {
  @include mat.all-component-colors($dark-theme);
}`,
        },
        {
          name: 'efter.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;
@use './styles/theme-colors' as brand;

html {
  color-scheme: light dark;

  @include mat.theme((
    color: (
      primary: brand.$primary-palette,
      tertiary: brand.$tertiary-palette,
    ),
    typography: Roboto,
    density: 0,
  ));
  @include mat.system-classes();
  @include mat.strong-focus-indicators();

  &.light-theme {
    color-scheme: light;
  }
  &.dark-theme {
    color-scheme: dark;
  }
}

body {
  background: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
  font: var(--mat-sys-body-medium);
}`,
        },
      ],
      notes: [
        {
          file: 'fore.scss',
          lines: '3',
          text: '<code>mat.core()</code> gör ingenting i Material 22 och är utfasad. Ta bort den.',
        },
        {
          file: 'fore.scss',
          lines: '17-18',
          text:
            'Elevationsklasserna och <code>mat-app-background</code> ersätts av systemvariabler ' +
            'och klasserna från <code>mat.system-classes()</code>.',
        },
        {
          file: 'efter.scss',
          lines: '2',
          text: 'Den genererade filen från steg 2.',
        },
        {
          file: 'efter.scss',
          lines: '7-14',
          text:
            'Ett anrop i stället för två temaobjekt och fyra mixins. Typsnittet måste fortfarande ' +
            'laddas, till exempel i <code>index.html</code>.',
        },
        {
          file: 'efter.scss',
          lines: '15',
          text:
            'Klasser som <code>mat-font-headline-md</code>, <code>mat-bg-surface-container</code> ' +
            'och <code>mat-shadow-2</code>. Behövs bara om mallarna använder klasser.',
        },
        {
          file: 'efter.scss',
          lines: '18-23',
          text:
            'Klassen som teamets växlare sätter finns kvar, men den byter bara ' +
            '<code>color-scheme</code>. Ingen CSS skrivs ut två gånger.',
        },
        {
          file: 'efter.scss',
          lines: '26-30',
          text:
            'M3 sätter inte sidans bakgrund åt dig. Det gjorde <code>mat-app-background</code> ' +
            'i M2.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Bara ljust eller bara mörkt läge',
      paragraphs: [
        'Ska appen alltid vara ljus anger du <code>theme-type: light</code> i färgkartan, till ' +
          'exempel <code>color: (primary: brand.$primary-palette, theme-type: light)</code>. ' +
          'Då skrivs färgerna ut som vanliga värden i stället för med <code>light-dark()</code>, ' +
          'och användarens systeminställning spelar ingen roll. <code>theme-type: dark</code> ' +
          'fungerar på samma sätt.',
        'Standard är <code>color-scheme</code>: båda lägena finns och CSS-egenskapen ' +
          '<code>color-scheme</code> väljer. Det är det du vill ha om appen har en växlare.',
      ],
    },
    {
      kind: 'code',
      title: 'Gradvis: systemvariabler med M2-utseende',
      description:
        'Har ni många egna komponenter kan ni börja med dem. <code>mat.m2-theme()</code> skriver ' +
        'ut <code>--mat-sys-*</code>-variabler med värden från ert M2-tema. Komponenterna kan ' +
        'flyttas till variablerna en i taget medan appen ser ut som förut. När allt läser ' +
        'variabler byter ni temat i ett enda steg.',
      files: [
        {
          name: 'styles.scss',
          language: 'scss',
          code: `html {
  @include mat.all-component-themes($light-theme);
  @include mat.m2-theme($light-theme);
  @include mat.system-classes();
}

.dark-theme {
  @include mat.all-component-colors($dark-theme);
  @include mat.m2-theme($dark-theme);
}`,
        },
      ],
      notes: [
        {
          lines: '3',
          text:
            'Nu finns till exempel <code>--mat-sys-primary</code> med indigo 500 och ' +
            '<code>--mat-sys-surface</code> med M2:s bakgrund.',
        },
        {
          lines: '9',
          text: 'Det mörka temat får egna värden för samma variabler.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Förbyggt tema?',
      text:
        'Använder appen en förbyggd CSS-fil som <code>indigo-pink.css</code> är det ett M2-tema. ' +
        'De förbyggda M3-temana heter <code>azure-blue.css</code>, <code>rose-red.css</code>, ' +
        '<code>cyan-orange.css</code> och <code>magenta-violet.css</code>. Enligt ' +
        'theming-guiden tas M2-filerna bort i en framtida version.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Ge mat.theme() ett M2-objekt',
      description:
        '<code>mat.theme()</code> tar en karta med <code>color</code>, ' +
        '<code>typography</code> och <code>density</code>. Ett temaobjekt från ' +
        '<code>m2-define-light-theme()</code> är något annat. Sass ger inget fel, men ' +
        'variablerna blir trasiga, som <code>--mat-sys-primary: light-dark(, )</code>, och ' +
        'webbläsaren ignorerar dem. Komponenterna tappar sina färger utan någon varning.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `html {
  @include mat.theme($light-theme);
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `html {
  @include mat.theme((
    color: (primary: brand.$primary-palette, tertiary: brand.$tertiary-palette),
    typography: Roboto,
  ));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ett andra tema för mörkt läge',
      description:
        'Vanan från M2 är att definiera ett mörkt tema till. Det fungerar, men alla ' +
        'variabler skrivs ut en gång till och två färgdefinitioner måste hållas i synk. ' +
        'Dessutom står <code>color-scheme</code> kvar på <code>light</code>, så webbläsarens ' +
        'egna delar, som scrollbars och inbyggda formulärkontroller, förblir ljusa.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.dark-theme {
  @include mat.theme((
    color: (primary: brand.$primary-palette, theme-type: dark),
  ));
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.dark-theme {
  color-scheme: dark;
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma bakgrunden',
      description:
        'I M2 gav <code>mat-app-background</code> eller <code>mat-sidenav-container</code> ' +
        'sidan rätt bakgrund. Tas klassen bort utan ersättning blir sidan vit även i mörkt ' +
        'läge, med ljus text som knappt syns.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<body class="mat-app-background">`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `body {
  background: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Inventera med sökningar innan du ändrar något, och dela upp arbetet efter fynden.',
      'Generera paletter från teamets färger med <code>ng generate @angular/material:theme-color</code>.',
      'Ge M2:s accent-färg som <code>tertiary</code> till schematicen.',
      'Låt en klass byta <code>color-scheme</code>, inte färgerna.',
      'Använd <code>mat.m2-theme()</code> för att flytta egna komponenter först när de är många.',
    ],
    dont: [
      'Blanda <code>all-component-themes()</code> och <code>mat.theme()</code> för samma element ' +
        'när migreringen är klar.',
      'Definiera ett andra tema för mörkt läge.',
      'Ta bort <code>mat-app-background</code> utan att sätta bakgrunden med systemvariabler.',
      'Förvänta dig att varumärkesfärgens hex-värde blir exakt <code>primary</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'temafil',
      title: 'Migrera temafilen',
      instructions:
        'Här är en M2-temafil rad för rad. Välj för varje rad om den ska bort, stå kvar eller ' +
        'bytas. Paletterna är redan genererade till <code>_theme-colors.scss</code> och ' +
        'importerade som <code>brand</code>. Koden under listan visar resultatet.',
      component: () =>
        import('./rad-labb/line-migration-exercises').then((m) => m.ThemeFileExercise),
      hints: [
        'Allt som definierar eller tar emot ett temaobjekt hör till M2.',
        'Mörkt läge kräver ingen ny färgdefinition.',
        'Klasserna som ersätter M2:s typografi- och elevationsklasser kommer från en annan mixin.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'palett',
        type: 'single',
        prompt: 'Hur får du teamets M2-färger in i ett M3-tema?',
        options: [
          {
            id: 'a',
            text: 'Skicka <code>mat.m2-define-palette()</code> till <code>mat.theme()</code>',
          },
          {
            id: 'b',
            text: 'Generera paletter med <code>ng generate @angular/material:theme-color</code>',
          },
          { id: 'c', text: 'Sätt <code>--mat-sys-primary</code> till hex-färgen i CSS' },
        ],
        correct: ['b'],
        explanation:
          'Schematicen bygger tonala paletter från en färg. M2-paletter fungerar inte i ' +
          '<code>mat.theme()</code>, och att sätta systemvariabler direkt hoppar över ' +
          'kontrollen av namnen.',
      },
      {
        id: 'morkt',
        type: 'single',
        prompt:
          'Teamets växlare sätter klassen <code>dark-theme</code>. Vad ska klassen göra i M3?',
        options: [
          { id: 'a', text: 'Inkludera <code>mat.theme()</code> med <code>theme-type: dark</code>' },
          { id: 'b', text: 'Sätta <code>color-scheme: dark</code>' },
          { id: 'c', text: 'Inkludera <code>mat.all-component-colors()</code>' },
        ],
        correct: ['b'],
        explanation:
          'Temats färger är skrivna med <code>light-dark()</code>. Det räcker att byta ' +
          '<code>color-scheme</code>.',
      },
      {
        id: 'core',
        type: 'single',
        prompt: 'Vad gör <code>@include mat.core()</code> i Material 22?',
        options: [
          { id: 'a', text: 'Skriver ut ripple- och overlay-stilar' },
          { id: 'b', text: 'Ingenting; mixinen är tom och utfasad' },
          { id: 'c', text: 'Den krävs före <code>mat.theme()</code>' },
        ],
        correct: ['b'],
        explanation: 'Mixinen är tom sedan stilarna flyttades till komponenterna. Ta bort raden.',
      },
      {
        id: 'm2theme',
        type: 'single',
        prompt: 'Vad är <code>mat.m2-theme()</code> till för?',
        options: [
          { id: 'a', text: 'Att ge ett M2-tema M3:s utseende' },
          {
            id: 'b',
            text: 'Att skriva ut <code>--mat-sys-*</code>-variabler med värden från ett M2-tema',
          },
          { id: 'c', text: 'Att generera M2-paletter från en hex-färg' },
        ],
        correct: ['b'],
        explanation:
          'Med variablerna på plats kan egna komponenter migreras först, medan appen behåller ' +
          'M2-utseendet.',
      },
      {
        id: 'ljust',
        type: 'single',
        prompt: 'Appen ska alltid vara ljus, oavsett systeminställning. Hur?',
        options: [
          { id: 'a', text: '<code>theme-type: light</code> i färgkartan' },
          { id: 'b', text: 'Ta bort <code>typography</code> ur temat' },
          { id: 'c', text: 'Använd <code>m2-define-light-theme()</code>' },
        ],
        correct: ['a'],
        explanation:
          'Med <code>theme-type: light</code> skrivs färgerna ut utan <code>light-dark()</code>. ' +
          'Att sätta <code>color-scheme: light</code> på <code>html</code> fungerar också.',
      },
    ],
  },
  summary: [
    'Inventera först: temafil, theme-mixins, mallar och CSS mot interna klasser.',
    'Generera paletter från teamets färger; accent blir <code>tertiary</code>.',
    'Ett <code>mat.theme()</code> ersätter temaobjekt, <code>all-component-themes()</code> och ' +
      'det mörka temat.',
    'Mörkt läge är <code>color-scheme</code>; <code>theme-type</code> låser ett läge.',
    '<code>mat.m2-theme()</code> ger systemvariabler med M2-värden för en gradvis migrering.',
  ],
  readMore: [
    {
      title: 'Theming Angular Material',
      url: 'https://material.angular.dev/guide/theming',
      source: 'material',
      description: 'mat.theme(), theme-type, förbyggda teman och overrides.',
    },
    {
      title: 'Theming your components: Material Design 2 Support',
      url: 'https://material.angular.dev/guide/theming-your-components',
      source: 'material',
      description: 'mat.m2-theme() och hur M2-mixins ersätts av variabler.',
    },
  ],
};
