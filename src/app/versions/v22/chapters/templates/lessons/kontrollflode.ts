import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om mallar: @if, @for och @switch. */
export const lesson: Lesson = {
  id: 'kontrollflode',
  title: '@if, @for och @switch',
  intro:
    '<dfn title="kontrollflöde">Kontrollflödet</dfn> är inbyggt i syntaxen för ' +
    '<dfn title="mall">mallar</dfn>. <code>*ngIf</code>, <code>*ngFor</code> och ' +
    '<code>*ngSwitch</code> är markerade som utfasade sedan Angular 20. Blocken ' +
    '<code>@if</code>, <code>@for</code> och <code>@switch</code> behöver ingen import, typas ' +
    'bättre och är snabbare. Lektionen går igenom hur de fungerar, och varför <code>track</code> ' +
    'i <code>@for</code> är viktigare än det ser ut.',
  objectives: [
    'Skriva villkor med @if, @else if och @else, och spara uttryckets värde med as',
    'Välja ett track-uttryck i @for och förklara vad det styr',
    'Använda $index, $first, $last och @empty i en lista',
    'Skriva en @switch som kompilatorn kontrollerar är fullständig',
    'Flytta gammal kod från *ngIf och *ngFor till de nya blocken',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Förr och nu',
      description:
        'Samma mall med strukturdirektiv och med block. Det nya kräver ingen import av ' +
        '<code>NgIf</code>, <code>NgFor</code> eller <code>CommonModule</code>.',
      files: [
        {
          name: 'nu.html',
          language: 'html',
          code: `@if (user(); as current) {
  <h2>Hej {{ current.name }}</h2>
  <ul>
    @for (order of current.orders; track order.id) {
      <li>{{ order.title }}</li>
    } @empty {
      <li>Inga beställningar än.</li>
    }
  </ul>
} @else {
  <p>Logga in för att se dina beställningar.</p>
}`,
        },
        {
          name: 'forr.html',
          language: 'html',
          code: `<ng-container *ngIf="user$ | async as user; else loggedOut">
  <h2>Hej {{ user.name }}</h2>
  <ul>
    <li *ngFor="let order of user.orders; trackBy: trackById">
      {{ order.title }}
    </li>
    <li *ngIf="user.orders.length === 0">Inga beställningar än.</li>
  </ul>
</ng-container>
<ng-template #loggedOut>
  <p>Logga in för att se dina beställningar.</p>
</ng-template>`,
        },
      ],
      notes: [
        {
          file: 'nu.html',
          lines: '1',
          text:
            '<code>as current</code> sparar uttryckets värde i en variabel som bara finns i ' +
            'blocket. Inuti vet typkontrollen att <code>current</code> inte är <code>null</code>. ' +
            'Ge variabeln ett annat namn än signalen, annars skuggar den <code>user</code> i blocket.',
        },
        {
          file: 'nu.html',
          lines: '4',
          text:
            '<code>track</code> är obligatoriskt i <code>@for</code>. Med <code>*ngFor</code> var ' +
            '<code>trackBy</code> en funktion i klassen som många glömde.',
        },
        {
          file: 'nu.html',
          lines: '6-8',
          text: '<code>@empty</code> visas när listan är tom. Inget extra villkor behövs.',
        },
        {
          file: 'nu.html',
          lines: '10-12',
          text: '<code>@else</code> skrivs direkt efter blocket, utan <code>ng-template</code>.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: '@if, @else if och @else',
      paragraphs: [
        '<code>@if</code> visar innehållet när uttrycket är <em>truthy</em>. Efter blocket kan du ' +
          'skriva hur många <code>@else if</code> du vill och ett avslutande <code>@else</code>.',
        'Med <code>; as namn</code> sparas resultatet av villkoret. Det är bra när uttrycket är ' +
          'långt eller är en signal som du annars skulle läsa flera gånger. Variabeln gäller i ' +
          '<code>@if</code>-grenen, inte i <code>@else</code>.',
        'Ett <code>@if</code> skapar och förstör sitt innehåll. Blir villkoret falskt försvinner ' +
          'elementen ur DOM:en och komponenterna i blocket förstörs, med allt sitt ' +
          '<dfn>tillstånd</dfn>. Vill du bara dölja något kan en klassbindning eller ' +
          '<code>[hidden]</code> vara bättre.',
      ],
    },
    {
      kind: 'explanation',
      title: '@for och track',
      paragraphs: [
        '<code>@for</code> loopar över vilken <em>iterable</em> som helst, men är optimerad för ' +
          'arrayer. Uttrycket efter <code>track</code> är en nyckel som kopplar varje element i ' +
          'datan till sina DOM-noder. När listan ändras jämför Angular nycklarna: samma nyckel ' +
          'betyder samma rad, som återanvänds och vid behov flyttas. En ny nyckel ger en ny rad.',
        'Välj ett fält som unikt identifierar elementet, oftast <code>id</code>. ' +
          '<code>track $index</code> passar bara listor där element inte läggs till, tas bort ' +
          'eller flyttas före andra. ' +
          '<code>track item</code> jämför objekten med <code>===</code>, så en lista som hämtas ' +
          'på nytt från servern ger nya objekt och alla rader byggs om.',
        'Det handlar inte bara om prestanda. En rad kan ha eget tillstånd: text i ett ' +
          '<code>&lt;input&gt;</code>, fokus, en animation eller en komponents fält. Med fel ' +
          '<code>track</code> hamnar tillståndet på fel rad. Prova själv i övningen längre ned.',
      ],
    },
    {
      kind: 'code',
      title: 'Variablerna i @for',
      description:
        'I varje <code>@for</code> finns <code>$index</code>, <code>$count</code>, ' +
        '<code>$first</code>, <code>$last</code>, <code>$even</code> och <code>$odd</code>. De ' +
        'kan döpas om med <code>let</code>, vilket behövs när en inre loop vill läsa den yttres.',
      files: [
        {
          name: 'schema.html',
          language: 'html',
          code: `@for (day of days(); track day.date; let dayIndex = $index) {
  <h3>Dag {{ dayIndex + 1 }}: {{ day.label }}</h3>
  <ol>
    @for (talk of day.talks; track talk.id; let last = $last) {
      <li [class.last]="last">
        {{ dayIndex + 1 }}.{{ $index + 1 }} {{ talk.title }}
      </li>
    }
  </ol>
}`,
        },
      ],
      notes: [
        {
          lines: '1',
          text:
            '<code>let dayIndex = $index</code> ger den yttre loopens index ett eget namn, så att ' +
            'den inre loopen kan läsa det.',
        },
        {
          lines: '4',
          text:
            '<code>@for</code> har inget <code>break</code> eller <code>continue</code>. Filtrera ' +
            'listan i en <code>computed</code> i stället.',
        },
        {
          lines: '6',
          text: 'Här är <code>$index</code> den inre loopens index.',
        },
      ],
    },
    {
      kind: 'code',
      title: '@switch med fullständighetskontroll',
      description:
        '<code>@switch</code> jämför med <code>===</code> och har inget genomfall, så ' +
        '<code>break</code> behövs inte. Flera <code>@case</code> i rad delar på ett block. Med ' +
        '<code>@default never;</code> (sedan Angular 21.2) säger du att alla fall är täckta: lägger ' +
        'någon till ett värde i unionstypen blir det ett kompileringsfel tills mallen hanterar det.',
      files: [
        {
          name: 'order-status.ts',
          language: 'typescript',
          code: `type Status = 'pending' | 'shipped' | 'delivered' | 'cancelled';

@Component({
  selector: 'app-order-status',
  template: \`
    @let current = status();
    @switch (current) {
      @case ('pending') {
        <span>Behandlas</span>
      }
      @case ('shipped')
      @case ('delivered') {
        <app-tracking-link [order]="orderId()" />
      }
      @case ('cancelled') {
        <span class="muted">Avbruten</span>
      }
      @default never;
    }
  \`,
})
export class OrderStatus {
  readonly status = input.required<Status>();
  readonly orderId = input.required<string>();
}`,
        },
      ],
      notes: [
        {
          lines: '6',
          text:
            'Kontrollen bygger på TypeScripts typavsmalning, som bara fungerar på variabler. ' +
            'Därför läses signalen in i en <code>@let</code> först. Mer om <code>@let</code> i ' +
            'nästa lektion.',
        },
        {
          lines: '11-14',
          text: 'Två <code>@case</code> i rad visar samma innehåll för båda värdena.',
        },
        {
          lines: '18',
          text:
            'Saknas ett fall, till exempel <code>cancelled</code>, blir det ett fel vid ' +
            'kompileringen. Utan <code>@default</code> visas ingenting när inget fall matchar.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Flytta gammal kod automatiskt',
      text:
        'Schematicen <code>ng generate @angular/core:control-flow</code> skriver om ' +
        '<code>*ngIf</code>, <code>*ngFor</code> och <code>*ngSwitch</code> till block. Gå igenom ' +
        'resultatet efteråt: <code>trackBy</code>-funktioner blir <code>track</code>-uttryck, och ' +
        'saknas en <code>trackBy</code> får du ett <code>track</code> som kan behöva bytas ut.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'track $index på en lista som ändras',
      description:
        'Med <code>$index</code> stannar raderna på sina platser när listan ändras, och bara ' +
        'datan byts. Raden som visade Äpple visar nu något annat, men behåller sitt ' +
        '<code>&lt;input&gt;</code>, sitt fokus och sina fält. Använd en stabil nyckel.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@for (todo of todos(); track $index) {
  <app-todo-row [todo]="todo" />
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@for (todo of todos(); track todo.id) {
  <app-todo-row [todo]="todo" />
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'track item på data som hämtas på nytt',
      description:
        '<code>track todo</code> jämför referenser. Varje svar från servern ger nya objekt, så ' +
        'hela listan rivs och byggs om, även när inget har ändrats. Det är långsamt och ' +
        'nollställer radernas tillstånd.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<!-- todos() ersätts med ett nytt svar var tionde sekund -->
@for (todo of todos(); track todo) {
  <app-todo-row [todo]="todo" />
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@for (todo of todos(); track todo.id) {
  <app-todo-row [todo]="todo" />
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma att as-variabeln bara gäller i @if-grenen',
      description:
        'Variabeln från <code>as</code> finns bara i blocket där villkoret är sant. I ' +
        '<code>@else</code> är värdet ju falsy, och variabeln finns inte.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@if (cart(); as c) {
  <app-cart-summary [cart]="c" />
} @else {
  <p>{{ c.items.length }} varor</p>
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@if (cart(); as c) {
  <app-cart-summary [cart]="c" />
} @else {
  <p>Varukorgen är tom.</p>
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Filtrera i mallen med @if inuti @for',
      description:
        'Ett <code>@if</code> runt varje rad fungerar, men <code>$index</code>, ' +
        '<code>$count</code>, <code>$first</code> och <code>@empty</code> räknar då med de dolda ' +
        'raderna. Filtrera i en <code>computed</code>, så stämmer allt och filtret cachas.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@for (todo of todos(); track todo.id) {
  @if (!todo.done) {
    <li>{{ $index + 1 }}. {{ todo.title }}</li>
  }
} @empty {
  <li>Allt är klart!</li>
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly open = computed(() => this.todos().filter((t) => !t.done));

// I mallen:
// @for (todo of open(); track todo.id) {
//   <li>{{ $index + 1 }}. {{ todo.title }}</li>
// } @empty {
//   <li>Allt är klart!</li>
// }`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>@if</code>, <code>@for</code> och <code>@switch</code> i all ny kod',
      'Spåra listor med ett stabilt och unikt fält, oftast <code>track item.id</code>',
      'Använd <code>@empty</code> för tomma listor och <code>as</code> för långa uttryck',
      'Lägg till <code>@default never;</code> när en <code>@switch</code> ska täcka en unionstyp',
      'Filtrera och sortera i en <code>computed</code>, inte i mallen',
    ],
    dont: [
      'Använd <code>track $index</code> på listor som kan ändra ordning eller längd',
      'Använd <code>track item</code> när datan hämtas på nytt och ger nya objekt',
      'Blanda in <code>*ngIf</code> och <code>*ngFor</code> i ny kod: de är utfasade',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'track',
      title: 'Få en anteckning att hamna fel',
      instructions:
        'Samma lista visas med tre olika <code>track</code>. Varje rad är en komponent med ett ' +
        'eget fält för en anteckning, och numret till vänster är komponentens instans: en ny ' +
        'siffra betyder att raden byggdes om. Skriv en anteckning på en rad i kolumnen ' +
        '<code>track $index</code>. Ändra sedan listan så att anteckningen står bredvid en annan ' +
        'frukt än den du skrev den för. Titta också på vad <strong>Hämta på nytt</strong> gör ' +
        'med kolumnen <code>track item</code>.',
      component: () => import('./track-labb/track-lab').then((m) => m.TrackLab),
      hints: [
        'Med <code>$index</code> är nyckeln radens plats. Komponenten på plats 0 är alltid ' +
          'densamma, oavsett vilken frukt som ligger där.',
        'Vilka knappar flyttar frukterna till andra platser?',
      ],
      solution: [
        {
          name: 'losning.txt',
          language: 'bash',
          code: `# Skriv "god" på första raden (Äpple) i kolumnen track $index.
# Klicka "Lägg till först" (eller "Ta bort första", "Vänd ordningen").
# Rad #1 står kvar på plats 0 med sin anteckning, men visar nu Druva.
# I kolumnen track item.id följer anteckningen med Äpple.`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'track-val',
        type: 'single',
        prompt:
          'Listan hämtas från ett API var trettionde sekund. Varje produkt har ett unikt ' +
          '<code>sku</code>. Vilket <code>track</code> är bäst?',
        code: `@for (product of products(); track ???) {
  <app-product-card [product]="product" />
}`,
        codeLanguage: 'html',
        options: [
          { id: 'a', text: '<code>track product.sku</code>' },
          { id: 'b', text: '<code>track product</code>' },
          { id: 'c', text: '<code>track $index</code>' },
        ],
        correct: ['a'],
        explanation:
          'Ett unikt fält följer produkten även när objekten byts ut och listan ändrar ordning. ' +
          '<code>track product</code> bygger om alla kort efter varje hämtning, och ' +
          '<code>$index</code> kopplar korten till platser i stället för produkter.',
      },
      {
        id: 'index-flytt',
        type: 'single',
        prompt:
          'Listan spåras med <code>track $index</code>. Användaren har skrivit i ett textfält på ' +
          'första raden, och sedan läggs ett nytt element till först. Vad händer?',
        options: [
          {
            id: 'a',
            text: 'Texten står kvar på första raden, som nu visar det nya elementet',
          },
          { id: 'b', text: 'Texten följer med sitt element ned till andra raden' },
          { id: 'c', text: 'Alla rader byggs om och texten försvinner' },
        ],
        correct: ['a'],
        explanation:
          'Med <code>$index</code> är nyckeln platsen. Raden på plats 0 återanvänds och får ny ' +
          'data, men behåller sitt DOM-tillstånd. En ny rad skapas sist.',
      },
      {
        id: 'as-scope',
        type: 'single',
        prompt: 'Var kan variabeln <code>u</code> användas?',
        code: `@if (user(); as u) {
  ...
} @else {
  ...
}`,
        codeLanguage: 'html',
        options: [
          { id: 'a', text: 'Bara i <code>@if</code>-grenen' },
          { id: 'b', text: 'I båda grenarna' },
          { id: 'c', text: 'I hela mallen efter blocket' },
        ],
        correct: ['a'],
        explanation:
          'Variabeln från <code>as</code> finns bara där villkoret var sant. Typkontrollen vet ' +
          'dessutom att den inte är <code>null</code> där.',
      },
      {
        id: 'for-variabler',
        type: 'multiple',
        prompt: 'Vilka variabler finns automatiskt i ett <code>@for</code>-block?',
        options: [
          { id: 'a', text: '<code>$index</code>' },
          { id: 'b', text: '<code>$count</code>' },
          { id: 'c', text: '<code>$last</code>' },
          { id: 'd', text: '<code>$length</code>' },
          { id: 'e', text: '<code>$previous</code>' },
        ],
        correct: ['a', 'b', 'c'],
        explanation:
          'Variablerna är <code>$index</code>, <code>$count</code>, <code>$first</code>, ' +
          '<code>$last</code>, <code>$even</code> och <code>$odd</code>.',
      },
      {
        id: 'switch-never',
        type: 'single',
        prompt:
          "<code>state</code> har typen <code>'idle' | 'loading' | 'done'</code>. Vad " +
          'händer med mallen?',
        code: `@switch (state) {
  @case ('idle') { <p>Redo</p> }
  @case ('done') { <p>Klart</p> }
  @default never;
}`,
        codeLanguage: 'html',
        options: [
          {
            id: 'a',
            text: 'Kompileringsfel: fallet <code>loading</code> hanteras inte',
          },
          { id: 'b', text: 'Ingenting visas när <code>state</code> är <code>loading</code>' },
          { id: 'c', text: 'Ett fel kastas i webbläsaren när <code>state</code> blir loading' },
        ],
        correct: ['a'],
        explanation:
          '<code>@default never;</code> säger att alla fall är täckta. Typkontrollen hittar ' +
          'värdet som saknas redan vid kompileringen.',
      },
      {
        id: 'switch-break',
        type: 'single',
        prompt: 'Behöver ett <code>@case</code> avslutas med <code>break</code>?',
        options: [
          { id: 'a', text: 'Nej, <code>@switch</code> har inget genomfall' },
          { id: 'b', text: 'Ja, annars visas även nästa fall' },
          { id: 'c', text: 'Bara om det finns ett <code>@default</code>' },
        ],
        correct: ['a'],
        explanation:
          'Bara det matchande blocket visas. Vill du att flera värden visar samma sak skriver du ' +
          'flera <code>@case</code> direkt efter varandra.',
      },
    ],
  },
  summary: [
    '<code>@if</code>, <code>@for</code> och <code>@switch</code> är inbyggda och kräver ingen ' +
      'import. <code>*ngIf</code>, <code>*ngFor</code> och <code>*ngSwitch</code> är utfasade.',
    '<code>track</code> kopplar data till DOM-noder. Använd ett unikt fält, inte ' +
      '<code>$index</code> eller objektet självt, när listan kan ändras.',
    'Fel <code>track</code> ger inte bara sämre prestanda: radernas tillstånd kan hamna på fel ' +
      'element eller försvinna.',
    '<code>@empty</code> hanterar tomma listor och <code>as</code> sparar ett villkors värde i ' +
      'grenen där det är sant.',
    '<code>@default never;</code> gör en <code>@switch</code> fullständighetskontrollerad.',
  ],
  readMore: [
    {
      title: 'Control flow',
      url: 'https://angular.dev/guide/templates/control-flow',
      source: 'guide',
      description: 'Alla block, track och fullständighetskontrollen i @switch.',
    },
    {
      title: 'Migration to the control flow syntax',
      url: 'https://angular.dev/reference/migrations/control-flow',
      source: 'guide',
      description: 'Schematicen som skriver om *ngIf, *ngFor och *ngSwitch.',
    },
    {
      title: '@for',
      url: 'https://angular.dev/api/core/@for',
      source: 'api',
    },
    {
      title: '@switch',
      url: 'https://angular.dev/api/core/@switch',
      source: 'api',
    },
  ],
};
