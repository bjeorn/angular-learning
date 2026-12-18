import { Lesson } from '../../../../../core/models/lesson.model';

/** Fördjupning i Material-kapitlet: M3:s färgroller, ytor och tonal elevation. */
export const lesson: Lesson = {
  id: 'fargsystemet',
  title: 'Färgsystemet på djupet',
  intro:
    'M3 har ett trettiotal color roles, och de flesta handlar inte om accentfärger utan om ytor, ' +
    'text och linjer. Den som väljer rätt yta får ett gränssnitt där nivåerna syns utan skuggor ' +
    'överallt, och där egna komponenter ser ut som Materials. Lektionen går igenom rollernas ' +
    'familjer, vilka ytor Materials komponenter använder och hur höjd visas med färg.',
  objectives: [
    'Beskriva familjerna av color roles: accent, ytor, text, linjer, inverse och fixed',
    'Välja surface-container-nivå för egna komponenter efter Materials egna',
    'Förklara tonal elevation och när en skugga behövs',
    'Använda inverse- och fixed-roller där de passar',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Rollernas familjer',
      paragraphs: [
        '<strong>Accent</strong>: <code>primary</code>, <code>secondary</code>, ' +
          '<code>tertiary</code> och <code>error</code>, var och en med <code>on-</code>, ' +
          '<code>-container</code> och <code>on-…-container</code>. Den starka färgen för det ' +
          'viktigaste, containern för det som ska synas men inte skrika.',
        '<strong>Ytor</strong>: <code>surface</code> är sidans bakgrund. Ovanpå den finns fem ' +
          'nivåer, <code>surface-container-lowest</code>, <code>-low</code>, ' +
          '<code>surface-container</code>, <code>-high</code> och <code>-highest</code>. ' +
          '<code>surface-dim</code> och <code>surface-bright</code> är den mörkaste och ljusaste ' +
          'ytan oavsett läge.',
        '<strong>Text och linjer</strong>: <code>on-surface</code> för text, ' +
          '<code>on-surface-variant</code> för sekundär text och ikoner, <code>outline</code> ' +
          'för ramar som måste synas (som ett outlined-fält) och <code>outline-variant</code> ' +
          'för avdelare och diskreta ramar.',
        '<strong>Inverse och fixed</strong>: <code>inverse-surface</code> och ' +
          '<code>inverse-on-surface</code> är omvända mot sidan, för korta besked som ska ' +
          'sticka ut. <code>primary-fixed</code> och dess syskon har samma ton i båda lägena, ' +
          'för element som inte ska byta färg, till exempel en etikett ovanpå en bild.',
      ],
    },
    {
      kind: 'code',
      title: 'Vilken yta Materials komponenter har',
      description:
        'Värdena kommer från komponenternas M3-tokens i Material 22. Bygger du en egen ' +
        'komponent av samma slag, ta samma yta så passar den in.',
      files: [
        {
          name: 'ytor.scss',
          language: 'scss',
          code: `// surface                     outlined card, dialog, toolbar, table,
//                             sidenav, expansion panel
// surface-container-low       elevated card, bottom sheet
// surface-container           menu, select-panel
// surface-container-high      datepicker
// surface-container-highest   filled card
// surface-variant             filled form field
// inverse-surface             snackbar, tooltip

.egen-popup {
  background: var(--mat-sys-surface-container);
  color: var(--mat-sys-on-surface);
  box-shadow: var(--mat-sys-level2);
  border-radius: var(--mat-sys-corner-extra-small);
}`,
        },
      ],
      notes: [
        {
          lines: '1-2',
          text: 'Många ytor är samma färg som sidan. De skiljs åt med ram, skugga eller avstånd.',
        },
        {
          lines: '4-5',
          text: 'Ytor som öppnas ovanpå annat ligger högre och får en högre nivå.',
        },
        {
          lines: '10-15',
          text:
            'En egen popup gjord som Materials meny: samma yta, en skugga och temats ' +
            'hörnradie.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Tonal elevation',
      paragraphs: [
        'I M2 visades höjd nästan bara med skugga, i 25 nivåer. I M3 visas höjd främst med ' +
          'färg: en yta som ska framträda får en högre <code>surface-container</code>-nivå. ' +
          'Skuggan finns kvar, i sex nivåer från <code>--mat-sys-level0</code> till ' +
          '<code>--mat-sys-level5</code>, men används för det som faktiskt ligger ovanpå ' +
          'annat: menyer, FAB och elevated card.',
        'Skuggor syns dåligt på mörka ytor. Därför är färgskillnaden viktigast i mörkt läge. ' +
          'Lägg ingen egen skugga på en yta som redan har en tydlig nivå.',
      ],
    },
    {
      kind: 'code',
      title: 'Nästlade ytor i en översikt',
      description:
        'En panel med kort i. Nivåerna stiger inåt, så att varje yta skiljer sig från den den ' +
        'ligger på.',
      files: [
        {
          name: 'oversikt.scss',
          language: 'scss',
          code: `:host {
  background: var(--mat-sys-surface);
}

.panel {
  background: var(--mat-sys-surface-container-low);
  border-radius: var(--mat-sys-corner-large);
  padding: 16px;
}

.panel .kort {
  background: var(--mat-sys-surface-container-highest);
  color: var(--mat-sys-on-surface);
  border-radius: var(--mat-sys-corner-medium);
}

.panel .kort .meta {
  color: var(--mat-sys-on-surface-variant);
}

.panel .kort + .kort {
  border-top: 1px solid var(--mat-sys-outline-variant);
}`,
        },
      ],
      notes: [
        {
          lines: '6',
          text: 'Panelen skiljer sig från sidan med en låg nivå.',
        },
        {
          lines: '12-13',
          text:
            'Korten i panelen tar en tydligt högre nivå, som ett filled card. Texten är ' +
            'fortfarande <code>on-surface</code>: alla surface-nivåer delar textroll.',
        },
        {
          lines: '18',
          text: 'Datum och annan sekundär text har <code>on-surface-variant</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Inverse och fixed',
      files: [
        {
          name: 'toast.scss',
          language: 'scss',
          code: `.toast {
  background: var(--mat-sys-inverse-surface);
  color: var(--mat-sys-inverse-on-surface);
}

.toast .atgard {
  color: var(--mat-sys-inverse-primary);
}

.bildetikett {
  background: var(--mat-sys-primary-fixed);
  color: var(--mat-sys-on-primary-fixed);
}`,
        },
      ],
      notes: [
        {
          lines: '1-4',
          text:
            'Mörk ruta i ljust läge och ljus i mörkt, som Materials snackbar. Den sticker ut ' +
            'mot sidan i båda lägena.',
        },
        {
          lines: '6-8',
          text:
            'En knapp eller länk i den omvända rutan har <code>inverse-primary</code>, inte ' +
            '<code>primary</code>, som skulle ha för låg kontrast där.',
        },
        {
          lines: '10-13',
          text:
            'Fixed-rollerna är ton 90 och 10 i båda lägena. Passar ovanpå bilder och annat som ' +
            'inte byter färg med läget.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Hög kontrast',
      text:
        'Schematicen <code>ng generate @angular/material:theme-color</code> kan med ' +
        '<code>--include-high-contrast</code> också generera mixins med högkontrastvärden för ' +
        'era färger. Använd dem för användare som har bett om högre kontrast, till exempel med ' +
        'mediefrågan <code>prefers-contrast: more</code>.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Samma yta på allt',
      description:
        'När panel och kort har samma färg flyter de ihop. Det lockar till skuggor och ramar ' +
        'som M3 inte behöver.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.panel,
.panel .kort {
  background: var(--mat-sys-surface-container);
}
.panel .kort {
  box-shadow: var(--mat-sys-level3);
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.panel {
  background: var(--mat-sys-surface-container-low);
}
.panel .kort {
  background: var(--mat-sys-surface-container-highest);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'primary i en inverse-ruta',
      description:
        '<code>primary</code> är gjord för att synas mot <code>surface</code>. På ' +
        '<code>inverse-surface</code> blir kontrasten för låg i båda lägena.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.toast .atgard {
  color: var(--mat-sys-primary);
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.toast .atgard {
  color: var(--mat-sys-inverse-primary);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'outline för avdelare',
      description:
        '<code>outline</code> är gjord för ramar som måste synas, som kanten på ett fält. Som ' +
        'avdelare mellan rader blir den för tung.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.rad + .rad {
  border-top: 1px solid var(--mat-sys-outline);
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.rad + .rad {
  border-top: 1px solid var(--mat-sys-outline-variant);
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Visa nivåer med <code>surface-container</code>-nivåer i första hand.',
      'Ge egna komponenter samma yta som motsvarande Material-komponent.',
      'Använd <code>on-surface-variant</code> för sekundär text och ' +
        '<code>outline-variant</code> för avdelare.',
      'Använd inverse-rollerna tillsammans: yta, text och <code>inverse-primary</code>.',
    ],
    dont: [
      'Lägga skugga på allt för att skilja ytor åt.',
      'Använda accentfärger som bakgrund för stora ytor.',
      'Blanda roller från olika familjer i samma par, som <code>primary</code> på ' +
        '<code>inverse-surface</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'ytor',
      title: 'Samma ytor som Material',
      instructions:
        'Du bygger egna komponenter som ska passa ihop med Materials. Välj för varje del ' +
        'samma yta som Material 22 använder. Förhandsvisningen visar dina val på sidans ' +
        'bakgrund i ljust och mörkt läge.',
      component: () => import('./yt-labb/surface-lab').then((m) => m.SurfaceLab),
      hints: [
        'Ett kort med ram behöver ingen egen ytfärg.',
        'Ytor som öppnas ovanpå annat ligger högre: menyn under datumväljaren.',
        'Det fyllda kortet har den högsta nivån, och korta besked är omvända mot sidan.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'niva',
        type: 'single',
        prompt: 'Hur visar M3 i första hand att en yta ligger högre?',
        options: [
          { id: 'a', text: 'Med en kraftigare skugga' },
          { id: 'b', text: 'Med en högre surface-container-nivå' },
          { id: 'c', text: 'Med primary-färg' },
        ],
        correct: ['b'],
        explanation:
          'Tonal elevation: färgen visar nivån. Skugga används för det som ligger ovanpå ' +
          'annat, som menyer.',
      },
      {
        id: 'text',
        type: 'single',
        prompt: 'Vilken textfärg hör till <code>surface-container-high</code>?',
        options: [
          { id: 'a', text: '<code>on-surface-container-high</code>' },
          { id: 'b', text: '<code>on-surface</code>' },
          { id: 'c', text: '<code>on-primary-container</code>' },
        ],
        correct: ['b'],
        explanation:
          'Alla surface-nivåer delar <code>on-surface</code> och <code>on-surface-variant</code>.',
      },
      {
        id: 'snackbar',
        type: 'single',
        prompt: 'Vilken yta har Materials snackbar?',
        options: [
          { id: 'a', text: '<code>surface-container-highest</code>' },
          { id: 'b', text: '<code>inverse-surface</code>' },
          { id: 'c', text: '<code>primary-container</code>' },
        ],
        correct: ['b'],
        explanation:
          'Inverse-ytan är omvänd mot sidan och sticker ut i båda lägena. Åtgärden har ' +
          '<code>inverse-primary</code>.',
      },
      {
        id: 'avdelare',
        type: 'single',
        prompt: 'Vilken roll passar en avdelare mellan listrader?',
        options: [
          { id: 'a', text: '<code>outline</code>' },
          { id: 'b', text: '<code>outline-variant</code>' },
          { id: 'c', text: '<code>surface-variant</code>' },
        ],
        correct: ['b'],
        explanation:
          '<code>outline-variant</code> är den diskreta linjen, samma som ' +
          '<code>mat-divider</code>. <code>outline</code> är för ramar som måste synas.',
      },
      {
        id: 'fixed',
        type: 'single',
        prompt: 'När passar <code>primary-fixed</code>?',
        options: [
          { id: 'a', text: 'För element som ska ha samma färg i ljust och mörkt läge' },
          { id: 'b', text: 'För knappar som inte får ändras med overrides' },
          { id: 'c', text: 'För sidans bakgrund' },
        ],
        correct: ['a'],
        explanation: 'Fixed-rollerna har samma ton i båda lägena, till exempel ovanpå bilder.',
      },
    ],
  },
  summary: [
    'Rollerna är familjer: accent, ytor, text, linjer, inverse och fixed.',
    'Ytor staplas med <code>surface-container</code>-nivåer; alla delar <code>on-surface</code>.',
    'Materials komponenter visar vilken nivå som passar: menyn har ' +
      '<code>surface-container</code>, filled card <code>-highest</code>.',
    'Höjd visas främst med färg; skugga för det som ligger ovanpå annat.',
    'Inverse-rollerna används tillsammans, och fixed-rollerna byter inte med läget.',
  ],
  readMore: [
    {
      title: 'Theming your components',
      url: 'https://material.angular.dev/guide/theming-your-components',
      source: 'material',
      description: 'Alla färgroller med förklaring av var Material använder dem.',
    },
    {
      title: 'Theming Angular Material',
      url: 'https://material.angular.dev/guide/theming',
      source: 'material',
    },
    {
      title: 'Card',
      url: 'https://material.angular.dev/components/card/overview',
      source: 'material',
      description: 'De tre utseendena raised, outlined och filled.',
    },
  ],
};
