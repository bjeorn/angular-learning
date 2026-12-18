import { Lesson } from '../../../../../core/models/lesson.model';

/** Fjärde lektionen om migreringen: komponenter som ser ut eller beter sig annorlunda i M3. */
export const lesson: Lesson = {
  id: 'komponenter-som-andrats',
  title: 'Komponenter som beter sig annorlunda',
  intro:
    'När temat är bytt kompilerar allt, men en del ser inte ut som förut. Det vanligaste ' +
    'skälet är att mallarna använder M2-API:er som M3 tyst ignorerar: ' +
    '<code>color</code>-attributet, <code>backgroundColor</code> på flikar och ' +
    'elevationsklasser. Lektionen går igenom vad som ändrats, vad som ersätter det och hur ' +
    'du hittar resterna.',
  objectives: [
    'Förklara varför color="primary|accent|warn" inte har någon effekt i M3',
    'Ge en komponent eller ett område en annan färg med overrides eller ett tema för området',
    'Byta gamla knappdirektiv mot matButton, matIconButton och matFab',
    'Känna igen skillnader i storlek och standardfärger mellan M2 och M3',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'color-attributet gäller bara M2',
      paragraphs: [
        'I Material 22 står det i API-dokumentationen för <code>color</code> på knappar, ' +
          'verktygsrad, flikar, badge, checkbox, radio, slide toggle, slider, chips, ikoner, ' +
          'progress bar och spinner, formulärfält, datumväljare, listor och stepper: ' +
          '<em>supported in M2 themes only, it has no effect in M3 themes</em>. Attributet ' +
          'finns kvar så att gamla mallar kompilerar, men <code>mat.theme()</code> skriver ' +
          'inte ut några stilar för det.',
        'Det mest synliga exemplet är <code>&lt;mat-toolbar color="primary"&gt;</code>. I M2 ' +
          'var verktygsraden primary-färgad; i M3 får den <code>surface</code>, samma färg som ' +
          'sidan. Det är M3:s standardutseende, inte ett fel, men det är sällan vad teamet ' +
          'väntar sig.',
      ],
    },
    {
      kind: 'code',
      title: 'Tre sätt att ersätta color',
      description:
        'Välj efter hur stort området är: en komponenttyp, ett område eller tillfälligt hela ' +
        'appen.',
      files: [
        {
          name: 'styles.scss',
          language: 'scss',
          code: `// 1. En komponenttyp i hela appen: overrides
html {
  @include mat.toolbar-overrides((
    container-background-color: var(--mat-sys-primary),
    container-text-color: var(--mat-sys-on-primary),
  ));
}

// 2. Ett område: ett tema med en annan palett
.farozon {
  @include mat.theme((color: mat.$red-palette));
}

// 3. Tillfälligt under migreringen: bakåtkompatibla stilar
$compat-theme: mat.define-theme((
  color: (primary: mat.$azure-palette, tertiary: mat.$rose-palette),
));
@include mat.color-variants-backwards-compatibility($compat-theme);`,
        },
        {
          name: 'fara.html',
          language: 'html',
          code: `<section class="farozon">
  <p>Kontot och alla beställningar tas bort.</p>
  <button matButton="filled">Ta bort kontot</button>
  <mat-checkbox>Jag förstår</mat-checkbox>
</section>`,
        },
      ],
      notes: [
        {
          file: 'styles.scss',
          lines: '2-7',
          text:
            'Alla verktygsrader blir primary med rätt textfärg. Systemvariablerna gör att det ' +
            'fungerar i båda lägena.',
        },
        {
          file: 'styles.scss',
          lines: '10-12',
          text:
            'Allt i <code>.farozon</code> använder den röda paletten: knappar, kryssrutor och ' +
            'fält. Det ersätter <code>color="warn"</code> på varje komponent.',
        },
        {
          file: 'styles.scss',
          lines: '15-18',
          text:
            'Mixinen ger <code>color="accent"</code> tertiary och <code>color="warn"</code> ' +
            'error. Den kräver ett temaobjekt från <code>mat.define-theme()</code>, och det ' +
            'objektet är ljust som standard: färgerna skrivs ut som fasta värden och följer inte ' +
            '<code>color-scheme</code>. Använd den bara som brygga.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Knappar: gamla direktiv och nya utseenden',
      description:
        'De gamla attributen finns kvar som alias i Material 22. Byt dem ändå, så syns ' +
        'utseendet i mallen och <code>tonal</code> blir tillgängligt.',
      files: [
        {
          name: 'knappar.html',
          language: 'html',
          code: `<!-- M2                                 M3 -->
<button mat-button>       -->  <button matButton>
<button mat-flat-button>  -->  <button matButton="filled">
<button mat-stroked-button> -> <button matButton="outlined">
<button mat-raised-button> --> <button matButton="elevated">
<!-- (ny i M3)                -->  <button matButton="tonal">
<button mat-icon-button>  -->  <button matIconButton>
<button mat-fab>          -->  <button matFab>
<button mat-mini-fab>     -->  <button matMiniFab>`,
        },
      ],
      notes: [
        {
          lines: '5',
          text:
            'raised heter elevated i M3. Tokennamnen i <code>mat.button-overrides()</code> ' +
            'använder prefixet <code>protected-</code> för det utseendet.',
        },
        {
          lines: '6',
          text:
            '<code>tonal</code> har ingen M2-motsvarighet. Den passar handlingar som är viktiga ' +
            'men inte den viktigaste.',
        },
        {
          lines: '8-9',
          text:
            'FAB:en har <code>primary-container</code> som bakgrund i M3. Varnings-FAB:ar ' +
            'stöds inte längre, inte ens med de bakåtkompatibla stilarna.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Storlekar och standardfärger',
      paragraphs: [
        'M3 är luftigare. En knapp är 40px hög vid täthet 0, mot 36px i M2, och har helt ' +
          'rundade hörn. Layouter som var exakt anpassade efter M2 kan få radbrytningar eller ' +
          'scroll. Sänk inte tätheten för hela appen för att kompensera; se lektionen om ' +
          'typografi, form och täthet i Material-kapitlet.',
        'Flera komponenter har bytt standardfärg. Badgen är <code>error</code> (i M2 primary), ' +
          'FAB:en <code>primary-container</code> och valda chips och listrader ' +
          '<code>secondary-container</code>. Kort finns i tre utseenden: ' +
          '<code>appearance="raised"</code> (standard), <code>outlined</code> och ' +
          '<code>filled</code>.',
        'Formulärfälten med Signal Forms tas upp i kapitlet Formulär, i lektionen om Signal ' +
          'Forms med Angular Material.',
      ],
    },
    {
      kind: 'code',
      title: 'Flikar utan backgroundColor',
      description:
        '<code>backgroundColor</code> på <code>mat-tab-group</code> stöds bara i M2. I M3 ' +
        'ändrar du etiketter och indikator med tokens.',
      files: [
        {
          name: 'flikar.scss',
          language: 'scss',
          code: `.huvudflikar {
  @include mat.tabs-overrides((
    active-indicator-color: var(--mat-sys-tertiary),
    active-label-text-color: var(--mat-sys-tertiary),
    inactive-label-text-color: var(--mat-sys-on-surface-variant),
  ));
}`,
        },
      ],
      notes: [
        {
          lines: '2-6',
          text:
            'Okända tokennamn ger kompileringsfel i komponenternas overrides-mixins, så ' +
            'stavfel upptäcks direkt.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'color="warn" på en farlig knapp',
      description:
        'Knappen blir primary i M3, och användaren ser ingen skillnad mot en vanlig ' +
        'spara-knapp. Ingen varning, inget fel.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<button mat-flat-button color="warn">Ta bort</button>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<button matButton="filled" class="farlig">Ta bort</button>`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `.farlig {
  @include mat.button-overrides((
    filled-container-color: var(--mat-sys-error),
    filled-label-text-color: var(--mat-sys-on-error),
  ));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Lappa M3 med CSS mot interna klasser',
      description:
        'När något ser fel ut är det frestande att skriva över <code>.mdc-</code>-klasser. ' +
        'Klasserna och DOM:en är privata och ändras mellan versioner. Använd komponentens ' +
        'overrides-mixin; tokennamnen står under fliken Styling i dokumentationen.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `::ng-deep .mat-toolbar.mat-primary {
  background: #3f51b5 !important;
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `html {
  @include mat.toolbar-overrides((
    container-background-color: var(--mat-sys-primary),
    container-text-color: var(--mat-sys-on-primary),
  ));
}`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Bryggan låser färgerna i ljust läge',
      text:
        '<code>mat.color-variants-backwards-compatibility()</code> med ett objekt från ' +
        '<code>mat.define-theme()</code> skriver ut fasta, ljusa färger. I mörkt läge får ' +
        'komponenter med <code>color="accent"</code> eller <code>"warn"</code> fortfarande ' +
        'ljusa nyanser. Planera att ta bort både mixinen och attributen.',
    },
  ],
  bestPractice: {
    do: [
      'Sök efter <code>color="</code>, <code>backgroundColor</code> och ' +
        '<code>mat-elevation-z</code> i alla mallar.',
      'Färga en komponenttyp med dess overrides-mixin och ett område med ' +
        '<code>mat.theme()</code> på en klass.',
      'Byt gamla knappdirektiv mot <code>matButton</code> med utseende som värde.',
      'Testa layouterna efter migreringen; komponenterna är större i M3.',
    ],
    dont: [
      'Lita på att <code>color</code> gör något i en M3-app.',
      'Behålla bakåtkompatibla stilar permanent.',
      'Skriva CSS mot <code>.mdc-</code>- och <code>.mat-mdc-</code>-klasser.',
      'Sänka tätheten globalt bara för att M3 tar mer plats.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'm2-rester',
      title: 'Hitta M2-resterna',
      instructions:
        'Mallen kommer från en app som just fått M3-tema. Markera raderna som inte ser ut ' +
        'eller beter sig som utvecklaren avsåg, och tryck på Rätta. Varje rad får en ' +
        'förklaring.',
      component: () => import('./m2-rester-labb/m2-leftovers-lab').then((m) => m.M2LeftoversLab),
      hints: [
        'Leta efter attribut och klasser som bara M2 förstod.',
        'Gamla knappdirektiv fungerar fortfarande. Titta på resten av raden.',
        'Det finns sex rader att markera.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'toolbar',
        type: 'single',
        prompt: 'Vad händer med <code>&lt;mat-toolbar color="primary"&gt;</code> i en M3-app?',
        options: [
          { id: 'a', text: 'Den blir primary, som i M2' },
          { id: 'b', text: 'Den får surface-färg; color ignoreras' },
          { id: 'c', text: 'Kompileringsfel' },
        ],
        correct: ['b'],
        explanation:
          'color stöds bara i M2-teman. Använd <code>mat.toolbar-overrides()</code> för en ' +
          'primary-färgad verktygsrad.',
      },
      {
        id: 'omrade',
        type: 'single',
        prompt: 'Alla kontroller i en "farozon" ska bli röda. Vad är enklast i M3?',
        options: [
          { id: 'a', text: '<code>color="warn"</code> på varje kontroll' },
          { id: 'b', text: '<code>mat.theme((color: mat.$red-palette))</code> på områdets klass' },
          { id: 'c', text: 'CSS mot <code>.mdc-button</code> inne i området' },
        ],
        correct: ['b'],
        explanation:
          'Ett tema för en väljare skriver ut nya variabler där. Allt i området följer dem.',
      },
      {
        id: 'raised',
        type: 'single',
        prompt: 'Vad heter <code>mat-raised-button</code> i M3?',
        options: [
          { id: 'a', text: '<code>matButton="filled"</code>' },
          { id: 'b', text: '<code>matButton="elevated"</code>' },
          { id: 'c', text: '<code>matButton="tonal"</code>' },
        ],
        correct: ['b'],
        explanation:
          'raised blev elevated. Tokennamnen i overrides använder prefixet ' +
          '<code>protected-</code>.',
      },
      {
        id: 'brygga',
        type: 'multiple',
        prompt: 'Vad stämmer om <code>mat.color-variants-backwards-compatibility()</code>?',
        options: [
          { id: 'a', text: 'accent blir tertiary och warn blir error' },
          { id: 'b', text: 'Den kräver ett temaobjekt från <code>mat.define-theme()</code>' },
          { id: 'c', text: 'Den följer <code>color-scheme</code> som <code>mat.theme()</code>' },
          { id: 'd', text: 'Varnings-FAB:ar får error-färg' },
        ],
        correct: ['a', 'b'],
        explanation:
          'Temaobjektet är ljust som standard, så färgerna är fasta. M3 har tagit bort stödet ' +
          'för warn och error på FAB.',
      },
      {
        id: 'badge',
        type: 'single',
        prompt: 'Vilken färg har <code>matBadge</code> som standard i M3?',
        options: [
          { id: 'a', text: 'primary' },
          { id: 'b', text: 'error' },
          { id: 'c', text: 'tertiary' },
        ],
        correct: ['b'],
        explanation:
          'Badgen använder <code>error</code> och <code>on-error</code>. Ändra med ' +
          '<code>mat.badge-overrides()</code>.',
      },
    ],
  },
  summary: [
    '<code>color</code> och <code>backgroundColor</code> har ingen effekt i M3-teman.',
    'Färga en komponenttyp med overrides och ett område med <code>mat.theme()</code> på en ' +
      'klass.',
    'Bakåtkompatibla stilar är en tillfällig brygga och följer inte mörkt läge.',
    'Gamla knappdirektiv fungerar, men <code>matButton="…"</code> är M3-sättet; raised heter ' +
      'elevated.',
    'Komponenterna är större och har nya standardfärger, så testa layouterna.',
  ],
  readMore: [
    {
      title: 'Button',
      url: 'https://material.angular.dev/components/button/overview',
      source: 'material',
      description: 'matButton, utseenden och FAB.',
    },
    {
      title: 'Toolbar: Styling',
      url: 'https://material.angular.dev/components/toolbar/styling',
      source: 'material',
      description: 'Tokens för verktygsradens färger.',
    },
    {
      title: 'Tabs: Styling',
      url: 'https://material.angular.dev/components/tabs/styling',
      source: 'material',
    },
    {
      title: 'Theming Angular Material',
      url: 'https://material.angular.dev/guide/theming',
      source: 'material',
      description: 'Teman för ett område och overrides.',
    },
  ],
};
