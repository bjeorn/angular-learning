import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om Angular Material: tema, systemvariabler och tokens i M3. */
export const lesson: Lesson = {
  id: 'tema-och-tokens',
  title: 'Tema, systemvariabler och tokens',
  intro:
    'Sedan Material 19 är ett <dfn>tema</dfn> ett enda anrop till <code>mat.theme()</code>, som skriver ' +
    'ut CSS-variabler för färg, typografi, form och <dfn>täthet</dfn>. Komponenterna läser variablerna, ' +
    'och det kan dina egna komponenter också göra. Lektionen visar hur temat byggs, hur ' +
    'ljust och mörkt läge fungerar och hur du ändrar enskilda tokens utan att skriva över ' +
    'Materials CSS.',
  objectives: [
    'Sätta upp ett M3-tema med mat.theme() och egna paletter',
    'Växla mellan ljust och mörkt läge med color-scheme',
    'Använda systemvariabler i egna komponenter med rätt färgpar',
    'Ändra system- och komponenttokens med overrides i stället för egen CSS',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Ett tema är CSS-variabler',
      paragraphs: [
        '<code>mat.theme()</code> tar en karta med <code>color</code>, <code>typography</code> ' +
          'och <code>density</code>, och skriver ut ' +
          '<dfn title="systemvariabel">systemvariabler</dfn> som ' +
          '<code>--mat-sys-primary</code>, <code>--mat-sys-body-large</code> och ' +
          '<code>--mat-sys-corner-medium</code>. Allt i Material läser dem.',
        'Färgerna skrivs med CSS-funktionen <code>light-dark()</code>. Vilken av de två som ' +
          'gäller bestäms av <code>color-scheme</code> på elementet eller någon förälder. Ett ' +
          'tema räcker alltså för både ljust och mörkt läge.',
        'Gamla funktioner som <code>mat.define-light-theme()</code> hör till M2 och ' +
          'tidigare versioner. Använd dem inte i ny kod.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: temat i den här plattformen',
      description: 'Så ser det globala temat ut i <code>styles.scss</code> här.',
      files: [
        {
          name: 'styles.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;
@use './styles/theme-colors' as theme;

html {
  color-scheme: light dark;

  @include mat.theme(
    (
      color: (
        primary: theme.$primary-palette,
        tertiary: theme.$tertiary-palette,
      ),
      typography: Roboto,
      density: 0,
    )
  );

  &.theme-light {
    color-scheme: light;
  }
  &.theme-dark {
    color-scheme: dark;
  }
}

body {
  background: var(--mat-sys-surface);
  color: var(--mat-sys-on-surface);
}`,
        },
        {
          name: 'terminal',
          language: 'bash',
          code: `ng generate @angular/material:theme-color`,
        },
      ],
      notes: [
        {
          lines: '2',
          text:
            'Egna paletter genereras från en färg med kommandot i terminalen. Utan den kan du ' +
            'använda en av de tolv inbyggda, som <code>mat.$violet-palette</code>.',
        },
        {
          lines: '5',
          text:
            '<code>light dark</code> följer användarens systeminställning. Utan ' +
            '<code>color-scheme</code> visas alltid ljust läge.',
        },
        {
          lines: '9-12',
          text:
            'En färgkarta låter dig välja tertiär färg separat. Anger du bara en palett används ' +
            'den för primär, sekundär och tertiär.',
        },
        {
          lines: '13',
          text:
            'Typsnittet måste också laddas, till exempel från Google Fonts. Temat sätter bara ' +
            'variablerna.',
        },
        {
          lines: '18-23',
          text:
            'Väljer användaren läge själv sätter en tjänst en klass på <code>html</code>. ' +
            'Ingen ny färgdefinition behövs, bara ett annat <code>color-scheme</code>.',
        },
        {
          lines: '26-29',
          text:
            'Material sätter inte bakgrund och text på sidan åt dig. Gör det med ' +
            'systemvariablerna.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Systemvariabler i egna komponenter',
      paragraphs: [
        '<dfn title="färgroll">Färgrollerna</dfn> kommer i par: <code>primary</code> och <code>on-primary</code>, ' +
          '<code>primary-container</code> och <code>on-primary-container</code>, ' +
          '<code>surface-container</code> och <code>on-surface</code>. Paret är valt så att ' +
          'texten har god kontrast mot bakgrunden i båda lägena.',
        'Det finns variabler för mer än färg: typografi (<code>--mat-sys-title-medium</code>, ' +
          '<code>--mat-sys-body-large</code>), form (<code>--mat-sys-corner-large</code>) och ' +
          'skuggor (<code>--mat-sys-level2</code>). Använd dem så ser dina komponenter ut ' +
          'som resten av appen, och ett nytt tema slår igenom överallt.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en banner som följer temat',
      files: [
        {
          name: 'banner.scss',
          language: 'scss',
          code: `:host {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  background: var(--mat-sys-primary-container);
  color: var(--mat-sys-on-primary-container);
  border: 1px solid var(--mat-sys-outline-variant);
  border-radius: var(--mat-sys-corner-large);
  font: var(--mat-sys-body-large);
  box-shadow: var(--mat-sys-level1);
}

.rubrik {
  font: var(--mat-sys-title-medium);
}`,
        },
        {
          name: 'banner.html',
          language: 'html',
          code: `<div class="mat-bg-primary-container mat-text-on-primary-container mat-font-body-lg">
  ...
</div>`,
        },
      ],
      notes: [
        {
          lines: '5-6',
          text:
            'Bakgrund och text från samma par. Bytt läge eller tema ger rätt färger utan ' +
            'ändringar här.',
        },
        {
          lines: '8-10',
          text: 'Form, typografi och skugga från temat i stället för egna värden.',
        },
        {
          file: 'banner.html',
          lines: '1',
          text: 'Samma sak som klasser, om temat inkluderar <code>mat.system-classes()</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ändra tokens med overrides',
      description:
        'Komponenternas DOM och CSS-klasser är privata och kan ändras i varje version. För ' +
        'att ändra utseendet finns <code>overrides</code>-mixins. Komponenternas mixins ger ' +
        'kompileringsfel för okända tokennamn, men <code>mat.theme-overrides()</code> hoppar ' +
        'tyst över dem.',
      files: [
        {
          name: 'styles.scss',
          language: 'scss',
          code: `html {
  @include mat.theme((color: mat.$violet-palette, typography: Roboto), $overrides: (
    corner-medium: 8px,
  ));

  @include mat.button-overrides((
    filled-container-shape: var(--mat-sys-corner-small),
  ));

  @include mat.strong-focus-indicators();
}

.farozon {
  @include mat.theme((color: mat.$red-palette));
}

.kampanj {
  @include mat.theme-overrides((
    primary-container: #ffe082,
    on-primary-container: #3d2e00,
  ));
}`,
        },
      ],
      notes: [
        {
          lines: '2-4',
          text:
            '<code>$overrides</code> ändrar en systemvariabel för hela temat. Allt som använder ' +
            '<code>corner-medium</code> får 8px.',
        },
        {
          lines: '6-8',
          text:
            'Varje komponent har en egen mixin. Tokennamnen står under fliken Styling i ' +
            'komponentens dokumentation.',
        },
        {
          lines: '10',
          text:
            'Tydliga fokusramar för den som använder tangentbord. Standarden är bara en ' +
            'bakgrundsfärg, som kan vara svår att se.',
        },
        {
          lines: '13-15',
          text:
            'Ett tema för ett område: knappar och fält i <code>.farozon</code> blir röda. Ange ' +
            'bara det som ska skilja sig.',
        },
        {
          lines: '17-22',
          text:
            '<code>mat.theme-overrides()</code> byter enstaka variabler i ett område. En fast ' +
            'färg följer inte <code>color-scheme</code>, så den gäller i båda lägena. Byt ' +
            'därför bakgrund och text som ett par. Annars får den ljusa bakgrunden i mörkt läge ' +
            'temats ljusa <code>on-primary-container</code> som text, och texten syns inte. ' +
            'Namn som inte finns hoppas tyst över, så stava rätt.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Täthet kostar tillgänglighet',
      text:
        '<code>density</code> går från 0 till -5, och varje steg tar bort 4px. Lägre täthet ' +
        'ger mindre klickytor och kan göra appen svårare att använda. Dialoger, datumväljare ' +
        'och andra fönster påverkas inte.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Skriva över Materials interna klasser',
      description:
        'Klasser som <code>.mdc-button</code> och <code>.mat-mdc-card</code> är inte ett API. ' +
        'De byter namn mellan versioner, och <code>::ng-deep</code> är utfasat.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `::ng-deep .mat-mdc-card {
  border-radius: 32px !important;
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `html {
  @include mat.card-overrides((
    elevated-container-shape: 32px,
  ));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Hårdkodade färger i egna komponenter',
      description:
        'En fast färg ändras inte i mörkt läge. Vit bakgrund med mörk text blir en lysande ' +
        'ruta i ett mörkt gränssnitt.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.kort {
  background: #ffffff;
  color: #1d1b20;
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.kort {
  background: var(--mat-sys-surface-container);
  color: var(--mat-sys-on-surface);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Sätta Materials variabler direkt',
      description:
        'Variablerna som komponenterna läser är också interna. Sätter du dem själv ' +
        'kontrolleras inget, och ett nytt namn i nästa version gör att ändringen tyst slutar ' +
        'fungera.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.spara {
  --mat-button-filled-container-color: green;
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.spara {
  @include mat.button-overrides((
    filled-container-color: var(--mat-sys-tertiary),
  ));
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Definiera temat en gång med <code>mat.theme()</code> på <code>html</code>.',
      'Sätt <code>color-scheme</code> och låt <code>light-dark()</code> sköta lägena.',
      'Använd systemvariabler i egna komponenter, med en roll och dess <code>on-</code>-roll.',
      'Ändra komponenter med deras <code>overrides</code>-mixin.',
      'Slå på <code>mat.strong-focus-indicators()</code>.',
    ],
    dont: [
      'Skriva CSS mot <code>.mdc-</code>- eller <code>.mat-mdc-</code>-klasser.',
      'Hårdkoda färger, hörn eller typsnitt som temat redan har.',
      'Använda M2-funktioner som <code>define-light-theme</code> i ny kod.',
      'Sänka tätheten för hela appen utan att testa med tangentbord och pekskärm.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'ratt-par',
      title: 'Rätt färgpar',
      instructions:
        'Bannern visas i ljust och mörkt läge sida vid sida. Välj bakgrund och textfärg så att ' +
        'den följer temat i båda lägena och har god kontrast.',
      component: () => import('./fargroll-labb/color-role-lab').then((m) => m.ColorRoleLab),
      hints: [
        'En hårdkodad färg ser likadan ut i båda förhandsvisningarna.',
        'Textrollen börjar på <code>on-</code> följt av bakgrundens namn. ' +
          '<code>surface-container</code> är undantaget: den har <code>on-surface</code>.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'morkt',
        type: 'single',
        prompt: 'Hur får du ett tema från <code>mat.theme()</code> att visas i mörkt läge?',
        options: [
          { id: 'a', text: 'Anropa <code>mat.theme()</code> en gång till med mörka färger' },
          { id: 'b', text: 'Sätt <code>color-scheme: dark</code> på elementet eller en förälder' },
          { id: 'c', text: 'Byt till ett förbyggt mörkt tema' },
        ],
        correct: ['b'],
        explanation:
          'Färgerna är skrivna med <code>light-dark()</code>, så <code>color-scheme</code> ' +
          'avgör vilken som visas.',
      },
      {
        id: 'par',
        type: 'single',
        prompt: 'Vilken textfärg hör till bakgrunden <code>--mat-sys-primary-container</code>?',
        options: [
          { id: 'a', text: '<code>--mat-sys-on-primary</code>' },
          { id: 'b', text: '<code>--mat-sys-on-primary-container</code>' },
          { id: 'c', text: '<code>--mat-sys-on-surface</code>' },
        ],
        correct: ['b'],
        explanation: 'Varje roll har en <code>on-</code>-roll med god kontrast mot den.',
      },
      {
        id: 'knapp',
        type: 'single',
        prompt: 'Du vill ha mindre rundade fyllda knappar i hela appen. Hur gör du?',
        options: [
          { id: 'a', text: '<code>::ng-deep .mdc-button { border-radius: 4px }</code>' },
          {
            id: 'b',
            text: '<code>mat.button-overrides()</code> med <code>filled-container-shape</code>',
          },
          { id: 'c', text: 'Sätt <code>--mat-button-filled-container-shape</code> i CSS' },
        ],
        correct: ['b'],
        explanation:
          'Overrides-mixinen är det stödda API:t. Komponentmixins som ' +
          '<code>button-overrides()</code> ger kompileringsfel för okända tokennamn. Klasser ' +
          'och variabler är interna.',
      },
      {
        id: 'omrade',
        type: 'single',
        prompt: 'Hur får alla knappar i en varningsruta en röd palett?',
        options: [
          { id: 'a', text: 'Ett <code>mat.theme()</code> med röd palett på varningsrutans klass' },
          { id: 'b', text: 'Ett nytt globalt tema' },
          { id: 'c', text: '<code>color="warn"</code> på varje knapp' },
        ],
        correct: ['a'],
        explanation:
          '<code>mat.theme()</code> kan anropas för en väljare. Variablerna gäller då bara där. ' +
          '<code>color="warn"</code> är M2 och har ingen effekt i M3.',
      },
      {
        id: 'tathet',
        type: 'multiple',
        prompt: 'Vad stämmer om <code>density</code>?',
        options: [
          { id: 'a', text: 'Varje steg under 0 tar bort 4px' },
          { id: 'b', text: 'Dialoger och datumväljare påverkas inte' },
          { id: 'c', text: 'Positiva värden ger större komponenter' },
        ],
        correct: ['a', 'b'],
        explanation:
          'Tätheten går från 0 till -5. Enligt temaguiden påverkas inte komponenter i ' +
          'pop-up-sammanhang, som datumväljaren.',
      },
    ],
  },
  summary: [
    '<code>mat.theme()</code> skriver ut systemvariabler för färg, typografi, form och täthet.',
    '<code>color-scheme</code> väljer ljust eller mörkt läge, eftersom färgerna använder ' +
      '<code>light-dark()</code>.',
    'Egna komponenter använder systemvariabler, med bakgrund och text från samma par.',
    'Ändra Material med <code>overrides</code>-mixins, aldrig med interna klasser eller ' +
      'variabler.',
  ],
  readMore: [
    {
      title: 'Theming Angular Material',
      url: 'https://material.angular.dev/guide/theming',
      source: 'material',
      description: 'mat.theme(), paletter, lägen och overrides.',
    },
    {
      title: 'Theming your components',
      url: 'https://material.angular.dev/guide/theming-your-components',
      source: 'material',
      description: 'Alla systemvariabler och klasser, med exempel.',
    },
    {
      title: 'Button: Styling',
      url: 'https://material.angular.dev/components/button/styling',
      source: 'material',
    },
  ],
};
