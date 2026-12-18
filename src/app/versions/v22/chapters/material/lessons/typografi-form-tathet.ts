import { Lesson } from '../../../../../core/models/lesson.model';

/** Fördjupning i Material-kapitlet: type scale, shape och density i M3. */
export const lesson: Lesson = {
  id: 'typografi-form-tathet',
  title: 'Typografi, form och täthet',
  intro:
    'Färg är bara en del av temat. <code>mat.theme()</code> styr också typografi, hörnradier ' +
    'och täthet, och alla tre kan ändras för hela appen eller för ett område. Lektionen visar ' +
    'M3:s type scale, hur brand- och plain-typsnitt fördelas, hur shape-tokens fungerar och ' +
    'vad som faktiskt händer med komponenterna när tätheten sänks.',
  objectives: [
    'Välja nivå i type scale efter textens uppgift',
    'Ge rubriker och brödtext olika typsnitt med plain-family och brand-family',
    'Ändra hörnradier för hela appen eller en komponent med shape-tokens',
    'Sänka tätheten för ett område och veta vad som försvinner vid -2',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Type scale: fem roller i tre storlekar',
      paragraphs: [
        '<strong>display</strong> för stora siffror och korta, stora texter. ' +
          '<strong>headline</strong> för sidrubriker. <strong>title</strong> för rubriker i ' +
          'kort, dialoger och verktygsrader. <strong>body</strong> för löptext. ' +
          '<strong>label</strong> för knappar, chips, etiketter och små texter i komponenter.',
        'Varje roll finns i <code>large</code>, <code>medium</code> och <code>small</code>. ' +
          'Välj efter uppgift, inte storlek: en rubrik i ett kort är <code>title-medium</code> ' +
          'även om <code>body-large</code> råkar ha samma storlek. <code>title-medium</code> har ' +
          'medium-vikt, används så i Materials egna komponenter och kan få ett eget typsnitt ' +
          'om temat ändras.',
      ],
    },
    {
      kind: 'code',
      title: 'Två typsnitt och egna vikter',
      description:
        'Med en typografikarta i stället för ett enda typsnitt kan rubriker och brödtext ' +
        'skilja sig.',
      files: [
        {
          name: 'styles.scss',
          language: 'scss',
          code: `html {
  @include mat.theme((
    color: mat.$azure-palette,
    typography: (
      plain-family: Roboto,
      brand-family: 'Roboto Serif',
      bold-weight: 700,
      medium-weight: 500,
      regular-weight: 400,
    ),
    density: 0,
  ));
}`,
        },
        {
          name: 'rubrik.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;

.sidrubrik {
  @include mat.typography-headline-medium;
}

.kortrubrik {
  @include mat.typography-title-medium;
}

.ingress {
  @include mat.typography-body-large;
  color: var(--mat-sys-on-surface-variant);
}`,
        },
      ],
      notes: [
        {
          file: 'styles.scss',
          lines: '5',
          text:
            'plain-family används för body, label, <code>title-medium</code> och ' +
            '<code>title-small</code>, alltså det mesta i komponenterna.',
        },
        {
          file: 'styles.scss',
          lines: '6',
          text:
            'brand-family används för display, headline och <code>title-large</code>. Båda ' +
            'typsnitten måste laddas separat.',
        },
        {
          file: 'rubrik.scss',
          lines: '3-5',
          text:
            'Mixinsen kom i Material 22.0 och sätter <code>font</code> och ' +
            '<code>letter-spacing</code> från temat.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Form: shape-tokens',
      description:
        'M3 har en skala av hörnradier, från <code>corner-none</code> till ' +
        '<code>corner-full</code>. Komponenterna använder skalan, så en ändring i temat ' +
        'slår igenom överallt där nivån används.',
      files: [
        {
          name: 'styles.scss',
          language: 'scss',
          code: `html {
  @include mat.theme(
    (color: mat.$azure-palette, typography: Roboto),
    $overrides: (
      corner-medium: 8px,
      corner-large: 12px,
    )
  );

  @include mat.button-overrides((
    filled-container-shape: var(--mat-sys-corner-small),
    outlined-container-shape: var(--mat-sys-corner-small),
  ));
}

.panel {
  border-radius: var(--mat-sys-corner-large);
}`,
        },
      ],
      notes: [
        {
          lines: '4-7',
          text:
            'Systemnivåerna ändras för hela temat. Skalan är none, extra-small, small, medium, ' +
            'large, extra-large och full.',
        },
        {
          lines: '10-13',
          text:
            'Knapparna är helt rundade i M3 (<code>corner-full</code>). Vill teamet ha det ' +
            'kantigare M2-utseendet ändrar du knapparnas egna tokens, inte systemnivån.',
        },
        {
          lines: '16-18',
          text: 'Egna komponenter läser samma skala och följer med om den ändras.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Täthet för ett område',
      description:
        'Tätheten går från 0 till -5. Ett eget <code>mat.theme()</code> med bara ' +
        '<code>density</code> ändrar storleken på komponenterna i ett område och inget annat.',
      files: [
        {
          name: 'styles.scss',
          language: 'scss',
          code: `.filterrad {
  @include mat.theme((density: -1));
}`,
        },
        {
          name: 'storlekar.txt',
          language: 'bash',
          code: `# täthet   knapp   fält   etikett i fill   touch target
#   0      40px    56px   visas            48px
#  -1      36px    52px   visas            48px
#  -2      32px    48px   DÖLJS            borttagen
#  -3      28px    44px   döljs            borttagen
#  -4      28px    40px   döljs            borttagen
#  -5      28px    36px   döljs            borttagen`,
        },
      ],
      notes: [
        {
          file: 'styles.scss',
          lines: '2',
          text:
            'Bara storleks-tokens skrivs ut för <code>.filterrad</code>. Färg och typografi ' +
            'ärvs från det globala temat.',
        },
        {
          file: 'storlekar.txt',
          lines: '4',
          text:
            'Från -2 visar ett fyllt fält (<code>appearance="fill"</code>) inte längre sin ' +
            'flytande etikett, och knappar och kryssrutor tappar sin osynliga klickyta på ' +
            '48px. Värdena kommer från komponenternas M3-tokens i Material 22.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Täthet och tillgänglighet',
      text:
        'Theming-guiden varnar för att lägre täthet kan göra appen svårare att använda. Sänk ' +
        'tätheten för täta vyer som tabeller och filterrader, inte för hela appen. Komponenter i ' +
        'pop-up-sammanhang, som datumväljaren, påverkas inte, eftersom Material Design avråder ' +
        'från täthet där.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Fyllt fält utan etikett vid -2',
      description:
        'Etiketten försvinner tyst från <code>appearance="fill"</code>. Utan placeholder ser ' +
        'användaren bara ett värde och vet inte vad fältet är.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.filterrad {
  @include mat.theme((density: -2));
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.filterrad {
  @include mat.theme((density: -1));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Sätta font-size i stället för en nivå',
      description:
        'En egen storlek hamnar utanför skalan, följer inte typsnittet i temat och får fel ' +
        'radhöjd och vikt.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `.kortrubrik {
  font-size: 17px;
  font-weight: 600;
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `@use '@angular/material' as mat;

.kortrubrik {
  @include mat.typography-title-medium;
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ändra corner-full för att få kantigare knappar',
      description:
        '<code>corner-full</code> används också av ikonknappar, badge, slide toggle, slider, ' +
        'stepper och listor. Ändra knapparnas egna tokens i stället.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `html {
  @include mat.theme-overrides((corner-full: 4px));
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `html {
  @include mat.button-overrides((
    filled-container-shape: 4px,
  ));
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Välj typografinivå efter textens uppgift: headline för sidan, title för kort.',
      'Använd <code>mat.typography-*</code>-mixins eller <code>--mat-sys-*</code>-variabler, ' +
        'aldrig egna storlekar.',
      'Ändra hörn med systemnivåer för hela temat och med komponenttokens för en komponent.',
      'Sänk tätheten för ett område med <code>mat.theme((density: -1))</code>.',
    ],
    dont: [
      'Sänka tätheten till -2 eller lägre där det finns fyllda fält.',
      'Sänka tätheten för hela appen för att få plats med mer.',
      'Ändra <code>corner-full</code> för att ändra knapparna.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'tathet',
      title: 'Hur tätt kan det bli?',
      instructions:
        'Teamet vill ha en kompaktare filterrad. Pröva tätheterna och hitta den tätaste nivån ' +
        'där det fyllda fältet fortfarande visar sin etikett och knapparna har kvar sin touch ' +
        'target. Förhandsvisningen använder riktiga Material-komponenter.',
      component: () => import('./tathets-labb/density-lab').then((m) => m.DensityLab),
      hints: [
        'Titta på fältet Ordernummer: vad händer med etiketten?',
        'Tabellen under förhandsvisningen visar touch target för varje nivå.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'kort',
        type: 'single',
        prompt: 'Vilken nivå passar rubriken i ett kort?',
        options: [
          { id: 'a', text: '<code>display-small</code>' },
          { id: 'b', text: '<code>title-medium</code>' },
          { id: 'c', text: '<code>label-large</code>' },
        ],
        correct: ['b'],
        explanation:
          'title-nivåerna är för rubriker i komponenter. display är för stora, korta texter ' +
          'och label för knappar och etiketter.',
      },
      {
        id: 'brand',
        type: 'multiple',
        prompt: 'Vilka nivåer använder <code>brand-family</code>?',
        options: [
          { id: 'a', text: 'display' },
          { id: 'b', text: 'headline' },
          { id: 'c', text: '<code>title-large</code>' },
          { id: 'd', text: 'body' },
        ],
        correct: ['a', 'b', 'c'],
        explanation:
          'body, label, <code>title-medium</code> och <code>title-small</code> använder ' +
          'plain-family.',
      },
      {
        id: 'tathet2',
        type: 'multiple',
        prompt: 'Vad händer vid <code>density: -2</code>?',
        options: [
          { id: 'a', text: 'Fyllda fält döljer sin flytande etikett' },
          { id: 'b', text: 'Knappar och kryssrutor tappar touch target på 48px' },
          { id: 'c', text: 'Dialoger blir mindre' },
          { id: 'd', text: 'Knapparna blir 32px höga' },
        ],
        correct: ['a', 'b', 'd'],
        explanation:
          'Dialoger och datumväljare påverkas inte av täthet. Från -3 är knapparna 28px.',
      },
      {
        id: 'knapphorn',
        type: 'single',
        prompt: 'Teamet vill ha kantigare knappar. Hur?',
        options: [
          { id: 'a', text: '<code>corner-full: 4px</code> i temats overrides' },
          {
            id: 'b',
            text: '<code>mat.button-overrides()</code> med <code>filled-container-shape</code>',
          },
          { id: 'c', text: '<code>border-radius: 4px</code> på <code>.mdc-button</code>' },
        ],
        correct: ['b'],
        explanation:
          'Komponentens egna tokens påverkar bara knapparna. corner-full delas av flera ' +
          'komponenter.',
      },
    ],
  },
  summary: [
    'Type scale har fem roller i tre storlekar; välj efter textens uppgift.',
    'brand-family gäller display, headline och <code>title-large</code>, plain-family resten.',
    'Hörn ändras med systemnivåer i temat eller med komponenttokens.',
    'Täthet går att sätta per område; från -2 döljs etiketten i fyllda fält och touch target ' +
      'försvinner.',
  ],
  readMore: [
    {
      title: 'Theming Angular Material: Typography och Density',
      url: 'https://material.angular.dev/guide/theming',
      source: 'material',
      description: 'Typografikartan, täthetens skala och varningen om tillgänglighet.',
    },
    {
      title: 'Theming your components',
      url: 'https://material.angular.dev/guide/theming-your-components',
      source: 'material',
      description: 'Typografi- och shape-variablerna.',
    },
    {
      title: 'Form field',
      url: 'https://material.angular.dev/components/form-field/overview',
      source: 'material',
      description: 'appearance fill och outline.',
    },
  ],
};
