import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om migreringen: hur M2 och M3 tänker olika om ett tema. */
export const lesson: Lesson = {
  id: 'vad-andrades',
  title: 'Vad ändrades från M2 till M3',
  intro:
    'Material 3 är inte bara nya färger och rundare hörn. Hela sättet att bygga ett tema har ' +
    'ändrats: i M2 var temat ett Sass-objekt som skickades runt till mixins, i M3 är det CSS-' +
    'variabler som alla komponenter läser. Lektionen ger dig kartan från M2:s begrepp till M3:s, ' +
    'så att resten av migreringen blir begriplig.',
  objectives: [
    'Förklara skillnaden mellan ett M2-tema (Sass-objekt) och ett M3-tema (systemvariabler)',
    'Översätta primary, accent, warn och palettnyanser till M3:s color roles',
    'Para ihop M2:s typografinivåer med M3:s type scale',
    'Ersätta mat-elevation-z-klasser med level-variablerna',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Två sätt att tänka på ett tema',
      paragraphs: [
        'I M2 byggde du ett <code>$theme</code> med <code>m2-define-light-theme()</code> och ' +
          'skickade det till <code>mat.all-component-themes()</code>. Sass räknade fram färgerna ' +
          'och skrev in dem i varje komponents CSS. Ville en egen komponent ha temats färger ' +
          'skrev du en theme-mixin som tog emot samma <code>$theme</code> och plockade ut värden ' +
          'med <code>m2-get-color-from-palette()</code>.',
        'Mörkt läge var ett andra <code>$theme</code> som skickades till ' +
          '<code>mat.all-component-colors()</code> under en klass som <code>.dark-theme</code>. ' +
          'Alla färgregler fanns alltså två gånger i CSS:en.',
        'I M3 skriver <code>mat.theme()</code> ut systemvariabler, ' +
          '<code>--mat-sys-primary</code>, <code>--mat-sys-body-large</code> och så vidare, och ' +
          'komponenterna läser variablerna. Det finns inget objekt att skicka runt. Egna ' +
          'komponenter läser samma variabler direkt i sin egen stilfil, och mörkt läge är bara ett ' +
          'annat <code>color-scheme</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: samma app med M2- och M3-tema',
      description:
        'Båda filerna kompilerar med Material 22. M2-API:erna finns kvar med prefixet ' +
        '<code>m2-</code>, så en gammal app fungerar tills du migrerar.',
      files: [
        {
          name: 'm2-tema.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;

$primary: mat.m2-define-palette(mat.$m2-indigo-palette, 500);
$accent: mat.m2-define-palette(mat.$m2-pink-palette, A200, A100, A400);
$warn: mat.m2-define-palette(mat.$m2-red-palette);

$light: mat.m2-define-light-theme((
  color: (primary: $primary, accent: $accent, warn: $warn),
  typography: mat.m2-define-typography-config(),
  density: 0,
));
$dark: mat.m2-define-dark-theme((
  color: (primary: $primary, accent: $accent, warn: $warn),
));

html {
  @include mat.all-component-themes($light);
}

.dark-theme {
  @include mat.all-component-colors($dark);
}`,
        },
        {
          name: 'm3-tema.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;

html {
  color-scheme: light dark;

  @include mat.theme((
    color: (
      primary: mat.$azure-palette,
      tertiary: mat.$rose-palette,
    ),
    typography: Roboto,
    density: 0,
  ));
}

.dark-theme {
  color-scheme: dark;
}`,
        },
      ],
      notes: [
        {
          file: 'm2-tema.scss',
          lines: '3-5',
          text:
            'M2-paletter har nyanser från 50 till 900 och A100 till A700. Du valde själv vilken ' +
            'nyans som var standard, ljusare och mörkare.',
        },
        {
          file: 'm2-tema.scss',
          lines: '7-14',
          text: 'Två temaobjekt, ett per läge. Objekten är Sass-värden och finns inte i webbläsaren.',
        },
        {
          file: 'm2-tema.scss',
          lines: '20-22',
          text: 'Mörkt läge skriver ut alla komponenters färger en gång till, under klassen.',
        },
        {
          file: 'm3-tema.scss',
          lines: '6-13',
          text:
            'Ett anrop. Ingen nyans väljs: varje color role tar en bestämd ton ur paletten, olika ' +
            'i ljust och mörkt läge.',
        },
        {
          file: 'm3-tema.scss',
          lines: '16-18',
          text:
            'Mörkt läge kräver ingen ny färgdefinition, bara <code>color-scheme</code>. Färgerna ' +
            'är skrivna med <code>light-dark()</code>.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Från paletter till color roles',
      paragraphs: [
        'En M2-palett var en lista nyanser, och komponenterna använde den nyans du valt. En ' +
          'M3-palett är en tonal palette med toner från 0 (svart) till 100 (vitt). Du väljer ' +
          'aldrig ton själv. Varje color role tar en bestämd ton: i ljust läge är ' +
          '<code>primary</code> ton 40, <code>on-primary</code> ton 100, ' +
          '<code>primary-container</code> ton 90 och <code>on-primary-container</code> ton 30. ' +
          'I mörkt läge vänds skalan: 80, 20, 30 och 90.',
        'M2:s tre paletter blir fler roller i M3. <code>primary</code> är fortfarande ' +
          '<code>primary</code>. <code>accent</code> motsvaras av <code>tertiary</code>, och ' +
          '<code>warn</code> av <code>error</code>. <code>secondary</code> är ny: en dämpad ' +
          'färg nära primary som Material använder för tonal-knappar, valda chips och markerade ' +
          'rader i listor.',
        'M2:s <code>background</code>- och <code>foreground</code>-paletter, med nycklar som ' +
          '<code>card</code>, <code>text</code> och <code>divider</code>, ersätts av ' +
          '<code>surface</code>, fem nivåer av <code>surface-container</code>, ' +
          '<code>on-surface</code>, <code>on-surface-variant</code> för sekundär text och ' +
          '<code>outline-variant</code> för avdelare.',
      ],
    },
    {
      kind: 'visualization',
      title: 'Toner och roller',
      caption:
        'Azure-paletten från Material, ton 0 till 100. Växla läge och se vilken ton varje roll ' +
        'tar. Samma palett räcker för båda lägena.',
      component: () => import('./ton-visualisering/tone-roles').then((m) => m.ToneRoles),
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'accent blir tertiary, inte secondary',
      text:
        'Namnet secondary lockar, men Materials egen bakåtkompatibla mixin ' +
        '<code>mat.color-variants-backwards-compatibility()</code> översätter ' +
        '<code>color="accent"</code> till <code>tertiary</code> och <code>color="warn"</code> ' +
        'till <code>error</code>. Har teamet en accentfärg i M2 är det den du anger som ' +
        '<code>tertiary</code> i <code>mat.theme()</code>.',
    },
    {
      kind: 'code',
      title: 'Typografi: från 13 nivåer till type scale',
      description:
        'M2 hade nivåer som <code>headline-1</code> till <code>headline-6</code>, ' +
        '<code>subtitle-1</code> och <code>body-1</code>. M3 har en type scale med fem roller i ' +
        'tre storlekar. Översättningen nedan är den Material själv använder när ' +
        '<code>mat.typography-hierarchy()</code> får <code>$back-compat: true</code>.',
      files: [
        {
          name: 'typografi.scss',
          language: 'scss',
          code: `// M2-nivå          M3-nivå
// headline-1   ->   display-large
// headline-2   ->   display-medium
// headline-3   ->   display-small
// headline-4   ->   headline-large
// headline-5   ->   headline-medium
// headline-6   ->   headline-small
// subtitle-1   ->   title-large
// subtitle-2   ->   title-medium
// body-1       ->   body-large
// body-2       ->   body-large
// caption      ->   label-small

.rubrik {
  font: var(--mat-sys-headline-small);
}

.brodtext {
  font: var(--mat-sys-body-large);
}`,
        },
      ],
      notes: [
        {
          lines: '2-7',
          text:
            'De sex rubriknivåerna i M2 blir display och headline i M3. M3 har dessutom ' +
            '<code>title-small</code>, <code>body-medium</code>, <code>body-small</code> och tre ' +
            'label-nivåer som saknar M2-motsvarighet.',
        },
        {
          lines: '10-11',
          text:
            'Båda body-nivåerna blir <code>body-large</code>. Fetstilen i M2:s ' +
            '<code>body-2</code> får du med <code>font-weight</code> om du behöver den.',
        },
        {
          lines: '12',
          text:
            '<code>caption</code> blir <code>label-small</code>. M2:s <code>button</code> och ' +
            '<code>overline</code> har ingen direkt motsvarighet; Material-knapparna använder ' +
            '<code>label-large</code>.',
        },
        {
          lines: '14-20',
          text:
            'I egna komponenter läser du nivån som en variabel. Hela <code>font</code>-värdet ' +
            '(storlek, radhöjd, vikt, typsnitt) kommer från temat.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Elevation: från 25 nivåer till 6',
      description:
        'M2 hade klasserna <code>mat-elevation-z0</code> till <code>mat-elevation-z24</code>. ' +
        'M3 har sex nivåer, <code>level0</code> till <code>level5</code>, och använder dessutom ' +
        'färg för att visa höjd: en yta som ligger högre får en högre ' +
        '<code>surface-container</code>-nivå.',
      files: [
        {
          name: 'fore.html',
          language: 'html',
          code: `<div class="panel mat-elevation-z8">...</div>`,
        },
        {
          name: 'efter.scss',
          language: 'scss',
          code: `.panel {
  background: var(--mat-sys-surface-container);
  box-shadow: var(--mat-sys-level2);
  border-radius: var(--mat-sys-corner-medium);
}`,
        },
        {
          name: 'efter.html',
          language: 'html',
          code: `<div class="panel mat-bg-surface-container mat-shadow-2 mat-corner-md">...</div>`,
        },
      ],
      notes: [
        {
          file: 'fore.html',
          lines: '1',
          text:
            'Klasserna finns bara om temat inkluderar <code>mat.elevation-classes()</code>. ' +
            'Många M2-appar gjorde det, så sök efter dem vid migreringen.',
        },
        {
          file: 'efter.scss',
          lines: '2-3',
          text:
            'Ytfärg och skugga tillsammans. Många M3-komponenter, som outlined och filled cards, ' +
            'har ingen skugga alls utan skiljer sig bara med färg.',
        },
        {
          file: 'efter.html',
          lines: '1',
          text:
            'Samma sak med klasserna från <code>mat.system-classes()</code>: ' +
            '<code>mat-shadow-1</code> till <code>mat-shadow-5</code>.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Hårdkoda en ton ur paletten',
      description:
        'Det känns som att välja nyans 500 i M2, men en fast ton följer inte läget. I mörkt ' +
        'läge är <code>primary</code> ton 80, och ton 40 blir mörk text på mörk bakgrund.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.rubrik {
  // ton 40 i azure-paletten
  color: #005cbb;
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.rubrik {
  color: var(--mat-sys-primary);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Behålla M2:s typografiklasser i mallarna',
      description:
        'Klasser som <code>mat-headline-5</code> och <code>mat-body-2</code> kommer från ' +
        'M2:s <code>typography-hierarchy</code>. Utan den, eller utan ' +
        '<code>$back-compat: true</code>, ger de ingen stil alls, och rubriken ser ut som ' +
        'brödtext.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<h2 class="mat-headline-5">Beställningar</h2>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<h2 class="mat-font-headline-md">Beställningar</h2>`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Leta inte efter accent-färgen i secondary',
      text:
        'Den som översätter <code>accent</code> till <code>secondary</code> får en dämpad ' +
        'variant av primary i stället för den kontrastfärg som teamet valt. Använd ' +
        '<code>tertiary</code>.',
    },
  ],
  bestPractice: {
    do: [
      'Tänk i roller, inte i nyanser: fråga vad färgen är till för.',
      'Översätt accent till <code>tertiary</code> och warn till <code>error</code>.',
      'Använd Materials egen typografimappning när du byter M2-nivåer mot M3-nivåer.',
      'Ersätt <code>mat-elevation-z*</code> med <code>--mat-sys-level*</code> och en ' +
        'surface-container-nivå.',
    ],
    dont: [
      'Hårdkoda toner eller hex-värden ur paletterna.',
      'Behålla två temaobjekt för ljust och mörkt läge.',
      'Använda M2-klasser som <code>mat-headline-5</code> i nya mallar.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'typografi',
      title: 'Översätt typografin',
      instructions:
        'Stilguiden använder M2:s typografinivåer. Välj den M3-nivå som Material själv mappar ' +
        'varje nivå till. Förhandsvisningen använder temats riktiga variabler.',
      component: () =>
        import('./typografi-labb/typography-map-lab').then((m) => m.TypographyMapLab),
      hints: [
        'De sex headline-nivåerna i M2 delas på display (de tre största) och headline (de tre ' +
          'minsta).',
        'subtitle blir title, och båda body-nivåerna blir samma M3-nivå.',
        'caption är den minsta texten och blir en label-nivå.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'objekt',
        type: 'single',
        prompt: 'Vad är ett tema från <code>mat.theme()</code> i webbläsaren?',
        options: [
          { id: 'a', text: 'Ett Sass-objekt som komponenterna läser' },
          { id: 'b', text: 'CSS-variabler som <code>--mat-sys-primary</code>' },
          { id: 'c', text: 'En global JavaScript-konfiguration' },
        ],
        correct: ['b'],
        explanation:
          'Sass finns inte i webbläsaren. <code>mat.theme()</code> skriver ut systemvariabler ' +
          'som komponenterna och dina egna stilar läser.',
      },
      {
        id: 'accent',
        type: 'single',
        prompt: 'Vilken M3-roll motsvarar M2:s <code>accent</code>?',
        options: [
          { id: 'a', text: '<code>secondary</code>' },
          { id: 'b', text: '<code>tertiary</code>' },
          { id: 'c', text: '<code>primary-container</code>' },
        ],
        correct: ['b'],
        explanation:
          'Materials bakåtkompatibla mixin översätter <code>accent</code> till ' +
          '<code>tertiary</code>. <code>secondary</code> är en dämpad variant av primary.',
      },
      {
        id: 'ton',
        type: 'single',
        prompt: 'Vilken ton ur primary-paletten är <code>--mat-sys-primary</code> i mörkt läge?',
        options: [
          { id: 'a', text: '40, samma som i ljust läge' },
          { id: 'b', text: '80' },
          { id: 'c', text: 'Den nyans du valde som standard' },
        ],
        correct: ['b'],
        explanation:
          'I ljust läge är primary ton 40 och i mörkt ton 80. Rollerna väljer tonen, inte du.',
      },
      {
        id: 'typo',
        type: 'single',
        prompt: 'Vilken M3-nivå motsvarar M2:s <code>subtitle-1</code>?',
        options: [
          { id: 'a', text: '<code>title-large</code>' },
          { id: 'b', text: '<code>headline-small</code>' },
          { id: 'c', text: '<code>body-large</code>' },
        ],
        correct: ['a'],
        explanation:
          'subtitle-1 blir title-large och subtitle-2 blir title-medium, enligt Materials egen ' +
          'mappning.',
      },
      {
        id: 'ytor',
        type: 'multiple',
        prompt: 'Vad ersätter M2:s <code>background</code>- och <code>foreground</code>-paletter?',
        options: [
          { id: 'a', text: '<code>surface</code> och <code>surface-container</code>-nivåerna' },
          { id: 'b', text: '<code>on-surface</code> och <code>on-surface-variant</code>' },
          { id: 'c', text: '<code>outline-variant</code> för avdelare' },
          { id: 'd', text: '<code>secondary</code>' },
        ],
        correct: ['a', 'b', 'c'],
        explanation:
          'Ytor, text och linjer har egna roller i M3. secondary är en accentroll, inte en yta.',
      },
    ],
  },
  summary: [
    'M2-temat var ett Sass-objekt; M3-temat är CSS-variabler som alla läser.',
    'Color roles tar en bestämd ton ur paletten, olika i ljust och mörkt läge.',
    'accent blir <code>tertiary</code>, warn blir <code>error</code>, och ' +
      '<code>secondary</code> är ny.',
    'M2:s 13 typografinivåer mappas till M3:s type scale, till exempel subtitle-1 till ' +
      'title-large.',
    'Elevation har sex nivåer och visas ofta med ytfärg i stället för skugga.',
  ],
  readMore: [
    {
      title: 'Theming Angular Material',
      url: 'https://material.angular.dev/guide/theming',
      source: 'material',
      description: 'mat.theme(), paletter och hur temat skrivs ut.',
    },
    {
      title: 'Theming your components',
      url: 'https://material.angular.dev/guide/theming-your-components',
      source: 'material',
      description: 'Alla systemvariabler, och ett avsnitt om M2-teman.',
    },
  ],
};
