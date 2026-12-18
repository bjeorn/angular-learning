import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om mallar: @defer och @boundary. */
export const lesson: Lesson = {
  id: 'defer',
  title: '@defer och @boundary',
  intro:
    'Allt en komponent använder hamnar normalt i samma JavaScript-fil som komponenten. Med ' +
    '<strong><code>@defer</code></strong> lägger du en del av mallen i en egen fil som hämtas ' +
    'först när den behövs: när användaren scrollar dit, klickar eller när webbläsaren är ledig. ' +
    'Det kallas <dfn>lat laddning</dfn>, och blocket är en <dfn>uppskjuten vy</dfn>. Lektionen ' +
    'avslutas med <code>@boundary</code>, som är nytt i Angular 22.2: en ' +
    '<dfn>felgräns</dfn> som fångar fel i en del av mallen.',
  objectives: [
    'Förklara vad som läggs i en egen fil med @defer, och vad som stoppar det',
    'Använda @placeholder, @loading och @error och deras tidsparametrar',
    'Välja utlösare: idle, viewport, interaction, hover, immediate, timer eller when',
    'Förhämta koden med prefetch innan blocket visas',
    'Fånga fel i en del av mallen med @boundary',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Ett block med alla delar',
      description:
        'En produktsida där recensionerna är tunga och ligger långt ned. De hämtas först när ' +
        '<dfn title="platshållare">platshållaren</dfn> syns, och koden förhämtas när webbläsaren ' +
        'är ledig.',
      files: [
        {
          name: 'product-page.ts',
          language: 'typescript',
          code: `import { Component, input } from '@angular/core';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { Product } from './product';
import { ProductReviews } from './product-reviews';
import { ProductSummary } from './product-summary';

@Component({
  selector: 'app-product-page',
  imports: [ProductSummary, ProductReviews, MatProgressSpinner],
  template: \`
    <app-product-summary [product]="product()" />

    @defer (on viewport; prefetch on idle) {
      <app-product-reviews [productId]="product().id" />
    } @placeholder (minimum 300ms) {
      <section class="reviews-skeleton">Recensioner</section>
    } @loading (after 100ms; minimum 500ms) {
      <mat-spinner diameter="32" />
    } @error {
      <p>Recensionerna kunde inte laddas.</p>
    }
  \`,
})
export class ProductPage {
  readonly product = input.required<Product>();
}`,
        },
      ],
      notes: [
        {
          lines: '4, 9',
          text:
            '<code>ProductReviews</code> importeras som vanligt. Eftersom den bara används inuti ' +
            '<code>@defer</code> gör kompilatorn om importen till en dynamisk ' +
            '<code>import()</code> och lägger komponenten, med sina beroenden och sin CSS, i en ' +
            'egen fil.',
        },
        {
          lines: '13',
          text:
            'Blockets <dfn>utlösare</dfn> är <code>on viewport</code>. <code>prefetch on idle</code> ' +
            'hämtar filen tidigare, men visar inget förrän utlösaren slår till.',
        },
        {
          lines: '15-16',
          text:
            '<code>@placeholder</code> visas innan blocket utlöses. <code>minimum</code> hindrar ' +
            'att den blinkar förbi. Med <code>on viewport</code> är det platshållaren som ' +
            'observeras, så den måste ha exakt ett rotelement.',
        },
        {
          lines: '17-18',
          text:
            '<code>@loading</code> visas medan filen hämtas. <code>after 100ms</code> visar den ' +
            'bara om det tar mer än 100 ms, och <code>minimum</code> låter den stå kvar minst så ' +
            'länge.',
        },
        {
          lines: '19-20',
          text: '<code>@error</code> visas om hämtningen misslyckas, till exempel utan nätverk.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Vad som läggs i en egen fil',
      paragraphs: [
        'Komponenter, direktiv och pipes i <code>@defer</code>-blocket läggs i en egen fil om ' +
          'två villkor uppfylls: de är <strong>standalone</strong> och de används <strong>inte ' +
          'utanför</strong> <code>@defer</code> i samma fil, varken i mallen eller i en ' +
          '<code>viewChild</code>-fråga. Annars laddas de direkt, tyst och utan fel.',
        'Innehållet i <code>@placeholder</code>, <code>@loading</code> och <code>@error</code> ' +
          'laddas alltid direkt. Lägg inga tunga komponenter där.',
        'Utan utlösare används <code>on idle</code>: blocket laddas när webbläsaren är ledig ' +
          '(<code>requestIdleCallback</code>). Det passar innehåll som inte behövs direkt men ' +
          'ändå ska komma av sig självt.',
      ],
    },
    {
      kind: 'code',
      title: 'Utlösare',
      description:
        'Flera utlösare skiljs åt med <code>;</code> och gäller som <em>eller</em>. Utlösare ' +
        'som <code>viewport</code>, <code>interaction</code> och <code>hover</code> använder ' +
        'platshållaren, eller ett element du pekar ut med en mallreferens.',
      files: [
        {
          name: 'triggers.html',
          language: 'html',
          code: `<!-- När webbläsaren är ledig (standard), med en övre gräns på 500 ms -->
@defer (on idle(500)) { <app-recommendations /> }

<!-- När platshållaren scrollas in i bild -->
@defer (on viewport) { <app-comments /> } @placeholder { <div>Kommentarer</div> }

<!-- När ett annat element syns, med egna IntersectionObserver-inställningar -->
<h2 #faqHeading>Vanliga frågor</h2>
@defer (on viewport({ trigger: faqHeading, rootMargin: '200px' })) { <app-faq /> }

<!-- Vid klick eller tangent, och vid hovring eller fokus -->
@defer (on interaction) { <app-editor /> } @placeholder { <button>Redigera</button> }
@defer (on hover; on interaction) { <app-preview /> } @placeholder { <button type="button">Förhandsvisa</button> }

<!-- Direkt efter första renderingen, och efter en fast tid -->
@defer (on immediate) { <app-chat-widget /> }
@defer (on timer(3s)) { <app-survey-banner /> }

<!-- När ett villkor blir sant. Engångs: blocket står kvar även om villkoret blir falskt. -->
@defer (when showMap()) { <app-map /> }`,
        },
      ],
      notes: [
        {
          lines: '9',
          text:
            'Ett objekt tar samma inställningar som <code>IntersectionObserver</code>, utom ' +
            '<code>root</code>. <code>rootMargin</code> startar hämtningen innan elementet syns.',
        },
        {
          lines: '13',
          text:
            '<code>hover</code> lyssnar på <code>mouseover</code> och <code>focusin</code>, så ' +
            'den fungerar också med tangentbord.',
        },
        {
          lines: '20',
          text:
            '<code>when</code> tar vilket uttryck som helst, oftast en signal. Vill du kunna ' +
            'dölja innehållet igen, lägg ett <code>@if</code> inuti blocket.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '@defer under utveckling',
      text:
        'När <code>ng serve</code> kör med HMR (standard) hämtas alla <code>@defer</code>-block ' +
        'direkt och utlösarna gäller inte. Starta med <code>ng serve --no-hmr</code> för att se ' +
        'det riktiga beteendet. Vid server-side rendering visas bara platshållaren på servern; ' +
        'utlösarna startar i webbläsaren.',
    },
    {
      kind: 'explanation',
      title: 'Fånga fel med @boundary',
      paragraphs: [
        '<code>@boundary</code> kom i Angular 22.2 och är i <em>developer preview</em>. Om en ' +
          'komponent eller ett direktiv i blocket kastar ett fel när det skapas eller under ' +
          'ändringsdetektering, visas blockets <code>@error</code> i stället för att felet tar ned ' +
          'hela sidan.',
        'I <code>@error</code> finns <code>$error</code> med felet och <code>$reset()</code> som ' +
          'försöker rendera innehållet igen. Flera <code>@error</code> med <code>when</code> ' +
          'väljer reservinnehåll efter feltyp; det första som matchar används, och ett ' +
          '<code>@error</code> utan villkor sist fångar resten.',
        'Lägg inte en <code>@boundary</code> runt <code>&lt;ng-content /&gt;</code>: projicerat ' +
          'innehåll hör till vyn som deklarerar det. Lägg den i föräldern, runt både omslaget och ' +
          'innehållet.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en widget som kan krascha',
      files: [
        {
          name: 'dashboard.html',
          language: 'html',
          code: `@boundary {
  <app-sales-chart [data]="sales()" />
} @error (let err; reset = $reset; when isChartError(err)) {
  <p>Diagrammet kunde inte ritas.</p>
  <button type="button" (click)="reset()">Försök igen</button>
} @error {
  <p>Något gick fel: {{ $error.message }}</p>
}

<app-latest-orders />`,
        },
      ],
      notes: [
        {
          lines: '3',
          text:
            'Felet och återställningen får egna namn, och <code>when</code> väljer det här ' +
            'blocket bara för diagramfel.',
        },
        {
          lines: '6-8',
          text: 'Det sista <code>@error</code> har inget villkor och tar alla andra fel.',
        },
        {
          lines: '10',
          text: 'Resten av sidan påverkas inte av ett fel i diagrammet.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Använda komponenten även utanför @defer',
      description:
        'Används komponenten på ett annat ställe i samma mall, eller i en <code>viewChild</code>, ' +
        'måste den finnas direkt. Då laddas den tillsammans med föräldern och ' +
        '<code>@defer</code> sparar ingenting. Det ger varken fel eller varning.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<app-chart [data]="preview()" />

@defer (on viewport) {
  <app-chart [data]="full()" />
} @placeholder {
  <div>Diagram</div>
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<app-chart-preview [data]="preview()" />

@defer (on viewport) {
  <app-chart [data]="full()" />
} @placeholder {
  <div>Diagram</div>
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Importera via en barrel-fil',
      description:
        'En <code>index.ts</code> som exporterar flera komponenter är en enda modul för ' +
        'bundlern. Komponenten hamnar i huvudfilen trots <code>@defer</code>. Importera från ' +
        'komponentens egen fil.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `import { HeavyChart } from './charts'; // charts/index.ts`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `import { HeavyChart } from './charts/heavy-chart';`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Platshållare med flera rotelement',
      description:
        'Med <code>on viewport</code>, <code>on interaction</code> och <code>on hover</code> ' +
        'utan mallreferens observerar Angular platshållaren. Den måste ha exakt ett rotelement.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@defer (on interaction) {
  <app-editor />
} @placeholder {
  <h3>Anteckningar</h3>
  <button type="button">Redigera</button>
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@defer (on interaction) {
  <app-editor />
} @placeholder {
  <div>
    <h3>Anteckningar</h3>
    <button type="button">Redigera</button>
  </div>
}`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Skjuta upp det som syns direkt',
      text:
        'Innehåll som syns när sidan öppnas ska inte ligga i <code>@defer</code>. Det hoppar in ' +
        'efteråt, flyttar annat innehåll (ett <dfn>layoutskifte</dfn>, mätt som CLS) och gör ' +
        'sidan långsammare att bli klar. Nästlade <code>@defer</code> ska ha olika utlösare, annars hämtas de i en kedja ' +
        'efter varandra.',
    },
  ],
  bestPractice: {
    do: [
      'Skjut upp tunga delar som inte syns direkt: kommentarer, diagram, editorer, kartor',
      'Kombinera en utlösare med <code>prefetch</code> så att koden finns när användaren kommer dit',
      'Ge platshållaren ungefär samma storlek som innehållet, så att sidan inte hoppar',
      'Använd <code>minimum</code> och <code>after</code> för att undvika blinkande platshållare',
      'Lägg en <code>aria-live</code>-region runt blocket om innehållet ska läsas upp när det ' +
        'laddas',
    ],
    dont: [
      'Lägg innehåll som syns när sidan öppnas i <code>@defer</code>',
      'Använd samma komponent både inuti och utanför <code>@defer</code> i en mall',
      'Importera uppskjutna komponenter via en barrel-fil',
      'Lägg tunga komponenter i <code>@placeholder</code>, <code>@loading</code> eller ' +
        '<code>@error</code>',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'fyra-triggers',
      title: 'Ladda fyra block',
      instructions:
        'Här finns fyra riktiga <code>@defer</code>-block med olika utlösare. Få alla fyra att ' +
        'laddas, och läs loggen. Är du snabb kan du öppna nätverksfliken i webbläsarens ' +
        'utvecklarverktyg och se när filen med <code>DeferredCard</code> hämtas. Laddas alla ' +
        'block direkt kör du sidan med <code>ng serve</code> och HMR; se varningen ovan.',
      component: () => import('./defer-labb/defer-lab').then((m) => m.DeferLab),
      hints: [
        '<code>on hover</code> reagerar också på fokus.',
        '<code>on viewport</code> observerar platshållaren. Den ligger längst ned i den ' +
          'scrollbara rutan.',
        '<code>when</code> laddar när uttrycket blir sant.',
      ],
      solution: [
        {
          name: 'losning.txt',
          language: 'bash',
          code: `# on interaction: klicka på knappen.
# on hover:       håll muspekaren över rutan.
# on viewport:    scrolla ned i rutan tills platshållaren syns.
# when unlocked(): slå på reglaget. Slår du av det igen står blocket kvar.`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'standardtrigger',
        type: 'single',
        prompt: 'När laddas <code>@defer { &lt;app-x /&gt; }</code> utan angiven utlösare?',
        options: [
          { id: 'a', text: 'När webbläsaren är ledig (<code>on idle</code>)' },
          { id: 'b', text: 'Direkt (<code>on immediate</code>)' },
          { id: 'c', text: 'När blocket syns (<code>on viewport</code>)' },
          { id: 'd', text: 'Aldrig, en utlösare måste anges' },
        ],
        correct: ['a'],
        explanation:
          'Standard är <code>on idle</code>, som bygger på <code>requestIdleCallback</code>.',
      },
      {
        id: 'eager',
        type: 'multiple',
        prompt:
          '<code>Chart</code> används i ett <code>@defer</code>-block. Vad gör att den ändå ' +
          'laddas direkt med föräldern?',
        options: [
          { id: 'a', text: 'Den används också utanför <code>@defer</code> i samma mall' },
          { id: 'b', text: 'Föräldern har <code>viewChild(Chart)</code>' },
          {
            id: 'c',
            text: 'Den importeras via en <code>index.ts</code> som exporterar flera komponenter',
          },
          { id: 'd', text: 'Blocket har en <code>@placeholder</code>' },
        ],
        correct: ['a', 'b', 'c'],
        explanation:
          'Komponenten måste vara standalone och bara användas inuti blocket. En barrel-fil gör ' +
          'att bundlern behandlar alla exporter som en modul. En platshållare påverkar inte det.',
      },
      {
        id: 'placeholder-laddas',
        type: 'single',
        prompt: 'När laddas koden för komponenter i <code>@placeholder</code>?',
        options: [
          { id: 'a', text: 'Direkt, tillsammans med föräldern' },
          { id: 'b', text: 'Samtidigt som innehållet i <code>@defer</code>' },
          { id: 'c', text: 'När blocket utlöses' },
        ],
        correct: ['a'],
        explanation:
          'Platshållaren ska visas direkt, så dess beroenden laddas direkt. Samma gäller ' +
          '<code>@loading</code> och <code>@error</code>.',
      },
      {
        id: 'when-engangs',
        type: 'single',
        prompt:
          'Blocket <code>@defer (when open())</code> har laddats. Vad händer när ' +
          '<code>open()</code> blir <code>false</code>?',
        options: [
          { id: 'a', text: 'Innehållet står kvar' },
          { id: 'b', text: 'Platshållaren visas igen' },
          { id: 'c', text: 'Innehållet förstörs och laddas om nästa gång' },
        ],
        correct: ['a'],
        explanation:
          '<code>when</code> är en engångsutlösare. Ska innehållet kunna döljas igen, lägg ett ' +
          '<code>@if</code> inuti blocket.',
      },
      {
        id: 'prefetch',
        type: 'single',
        prompt: 'Vad gör <code>@defer (on interaction; prefetch on idle)</code>?',
        options: [
          {
            id: 'a',
            text: 'Hämtar koden när webbläsaren är ledig och visar innehållet vid klick',
          },
          { id: 'b', text: 'Visar innehållet när webbläsaren är ledig eller vid klick' },
          { id: 'c', text: 'Hämtar koden vid klick och visar innehållet när webbläsaren är ledig' },
        ],
        correct: ['a'],
        explanation:
          '<code>prefetch</code> styr när koden hämtas, huvudutlösaren när innehållet visas. Utan ' +
          '<code>prefetch</code> skulle två utlösare efter <code>;</code> gälla som eller.',
      },
      {
        id: 'boundary',
        type: 'single',
        prompt:
          'En komponent i <code>@boundary { … } @error { … }</code> kastar ett fel under ' +
          'ändringsdetektering. Vad händer?',
        options: [
          { id: 'a', text: '<code>@error</code> visas i stället för blockets innehåll' },
          { id: 'b', text: 'Hela applikationen slutar svara' },
          { id: 'c', text: 'Felet ignoreras och komponenten renderas utan data' },
        ],
        correct: ['a'],
        explanation:
          'Felet fångas av närmaste <code>@boundary</code>. I <code>@error</code> finns ' +
          '<code>$error</code> och <code>$reset()</code>. <code>@boundary</code> är i developer ' +
          'preview i Angular 22.',
      },
    ],
  },
  summary: [
    '<code>@defer</code> lägger standalone-komponenter, direktiv och pipes i en egen fil, om de ' +
      'bara används inuti blocket.',
    '<code>@placeholder</code>, <code>@loading</code> och <code>@error</code> laddas direkt och ' +
      'har <code>minimum</code> och <code>after</code> mot blinkande.',
    'Standardutlösaren är <code>on idle</code>. <code>when</code> är en engångsutlösare och ' +
      '<code>prefetch</code> hämtar koden tidigare.',
    'Skjut inte upp det som syns när sidan öppnas.',
    '<code>@boundary</code> (developer preview, 22.2) visar reservinnehåll när en del av mallen ' +
      'kastar ett fel.',
  ],
  readMore: [
    {
      title: 'Deferred loading with @defer',
      url: 'https://angular.dev/guide/templates/defer',
      source: 'guide',
      description: 'Utlösare, prefetch, delblocken och best practice.',
    },
    {
      title: 'Error boundaries with @boundary',
      url: 'https://angular.dev/guide/templates/error-boundaries',
      source: 'guide',
      description: 'Fånga fel i en del av mallen, $error, $reset och when.',
    },
    {
      title: 'Incremental hydration',
      url: 'https://angular.dev/guide/incremental-hydration',
      source: 'guide',
      description: 'Hur @defer används tillsammans med server-side rendering.',
    },
    {
      title: '@defer',
      url: 'https://angular.dev/api/core/@defer',
      source: 'api',
    },
  ],
};
