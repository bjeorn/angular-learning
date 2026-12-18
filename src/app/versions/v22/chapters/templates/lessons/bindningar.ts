import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om mallar: bindningar, uttryck, @let och pipes. */
export const lesson: Lesson = {
  id: 'bindningar',
  title: 'Bindningar, @let och pipes',
  intro:
    'Du kan redan <code>{{ }}</code>, <code>[egenskap]</code> och <code>(event)</code>. Den här ' +
    'lektionen tar upp det som ofta blir fel eller har ändrats: egenskap eller attribut, ' +
    '<dfn title="bindning">bindningar</dfn> av klasser och stilar, vad ett malluttryck får ' +
    'innehålla i Angular 22, lokala variabler med ' +
    '<code>@let</code> och när en pipe är rätt verktyg.',
  objectives: [
    'Välja mellan egenskapsbindning och attributbindning',
    'Binda klasser och stilar utan NgClass och NgStyle',
    'Deklarera variabler i mallen med @let och förklara deras räckvidd',
    'Förklara hur ?. och pilfunktioner fungerar i malluttryck i Angular 22',
    'Avgöra när en pipe passar bättre än en computed',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Egenskap eller attribut?',
      paragraphs: [
        '<code>[disabled]="…"</code> sätter en <em>egenskap</em> på DOM-objektet, eller en input ' +
          'på en komponent eller ett direktiv. Det är nästan alltid det du vill.',
        'Vissa attribut saknar en motsvarande egenskap, till exempel egna <code>data-</code>-' +
          'attribut och många SVG-attribut. Då binder du attributet med prefixet ' +
          '<code>attr.</code>. Blir värdet <code>null</code> eller <code>undefined</code> tas ' +
          'attributet bort.',
        'ARIA-attribut kan bindas direkt med sitt namn, till exempel ' +
          '<code>[aria-label]="label()"</code>. Angular skriver strängen till attributet och tar ' +
          'bort det vid <code>null</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Bindningar i en tabellrad',
      files: [
        {
          name: 'order-row.html',
          language: 'html',
          code: `<tr [class.overdue]="isOverdue()" [attr.data-order-id]="order().id">
  <td>{{ order().title }}</td>
  <td [attr.colspan]="compact() ? 2 : null">{{ order().customer }}</td>
  <td [style.width.%]="progress()">
    <progress [value]="progress()" max="100" [aria-label]="'Status för ' + order().title"></progress>
  </td>
  <td>
    <button type="button" [disabled]="!canCancel()" (click)="cancel()">Avbryt</button>
  </td>
</tr>`,
        },
      ],
      notes: [
        {
          lines: '1',
          text:
            '<code>[class.overdue]</code> lägger till klassen när värdet är truthy. ' +
            '<code>data-</code>-attribut binds med <code>attr.</code>.',
        },
        {
          lines: '3',
          text:
            'Med <code>attr.</code> tar <code>null</code> bort attributet helt, vilket en tom ' +
            'sträng inte gör.',
        },
        {
          lines: '4',
          text:
            'En stilbindning kan ha en enhet: <code>[style.width.%]</code>, ' +
            '<code>[style.height.px]</code>, <code>[style.font-size.rem]</code>.',
        },
        {
          lines: '5',
          text: 'ARIA-attribut binds direkt med namnet.',
        },
        {
          lines: '8',
          text: '<code>disabled</code> är en egenskap på knappen och binds utan prefix.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Klasser och stilar utan NgClass och NgStyle',
      description:
        '<code>[class]</code> tar en sträng, en array eller ett objekt. <code>[style]</code> tar en ' +
        'sträng eller ett objekt. Statiska klasser, <code>[class]</code> och ' +
        '<code>[class.x]</code> på samma element slås ihop. Det finns schematics som skriver om ' +
        '<code>ngClass</code> och <code>ngStyle</code> till de här bindningarna.',
      files: [
        {
          name: 'chip.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-chip',
  template: \`
    <span class="chip" [class]="variantClass()" [class.selected]="selected()" [style]="colors()">
      <ng-content />
    </span>
  \`,
})
export class Chip {
  readonly variant = input<'filled' | 'outlined'>('filled');
  readonly selected = input(false);
  readonly color = input('#6750a4');

  protected readonly variantClass = computed(() => \`chip--\${this.variant()}\`);
  protected readonly colors = computed(() => ({
    '--chip-color': this.color(),
    'border-width': this.variant() === 'outlined' ? '1px' : '0',
  }));
}`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            'Resultatet blir till exempel <code>class="chip chip--filled selected"</code>. ' +
            'Ordningen mellan klasserna är inte garanterad.',
        },
        {
          lines: '15-18',
          text:
            'Objekt och arrayer jämförs med <code>===</code>. En <code>computed</code> skapar ett ' +
            'nytt objekt när något ändras, så bindningen uppdateras. CSS-variabler går också ' +
            'att sätta.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Vad ett malluttryck får innehålla',
      paragraphs: [
        'Malluttryck är en delmängd av JavaScript. Sedan Angular 21.1 finns spridning i objekt och ' +
          'arrayer, sedan 21.2 <code>instanceof</code> och pilfunktioner med ett uttryck som ' +
          'kropp, till exempel <code>items().filter((i) =&gt; i.active)</code>. Det finns ingen ' +
          '<code>new</code>, inga bitoperatorer och inga globala objekt utöver ' +
          '<code>undefined</code> och <code>$any</code>, så <code>Math</code> och ' +
          '<code>Number</code> nås inte.',
        'En nyhet i Angular 22: <code>a?.b</code> ger <code>undefined</code> när <code>a</code> ' +
          'är <code>null</code> eller <code>undefined</code>, precis som i JavaScript. Tidigare ' +
          'gav Angular <code>null</code>. Vid uppdateringen lägger <code>ng update</code> in ' +
          '<code>$safeNavigationMigration(…)</code> runt uttryck som kan bero på skillnaden. Det ' +
          'är en tillfällig hjälp som du bör ta bort när koden inte längre skiljer på ' +
          '<code>null</code> och <code>undefined</code>.',
        'Att uttryck <em>kan</em> innehålla logik betyder inte att de bör. En mall som räknar, ' +
          'filtrerar och formaterar blir svår att läsa och testa. Lägg logiken i en ' +
          '<code>computed</code> och låt mallen läsa resultatet.',
      ],
    },
    {
      kind: 'code',
      title: 'Lokala variabler med @let',
      description:
        '<code>@let</code> deklarerar en skrivskyddad variabel i mallen. Den hålls uppdaterad ' +
        'med uttrycket, som en bindning, och gäller i den <dfn>vy</dfn> där den står och i ' +
        'vyerna inuti. Det är variabelns <dfn>räckvidd</dfn>. Den kan inte tilldelas om.',
      files: [
        {
          name: 'profile.html',
          language: 'html',
          code: `@let user = this.user();
@let fullName = user.firstName + ' ' + user.lastName;

<h2>{{ fullName }}</h2>

@if (user.address; as address) {
  @let isLocal = address.country === 'SE';
  <p>{{ address.city }} @if (!isLocal) { ({{ address.country }}) }</p>
}

<!-- Fel: isLocal finns bara inuti @if -->
<!-- {{ isLocal }} -->

<button type="button" (click)="edit(user)">Redigera {{ fullName }}</button>`,
        },
      ],
      notes: [
        {
          lines: '1',
          text:
            'Signalen läses en gång och resultatet får ett namn. <code>this.user()</code> ' +
            'pekar på klassens fält, eftersom <code>@let user</code> annars skuggar det.',
        },
        {
          lines: '7',
          text: 'Ett <code>@if</code> skapar en ny vy. <code>@let</code> inuti den syns inte utanför.',
        },
        {
          lines: '14',
          text:
            'Variabeln går att läsa i en händelsehanterare, men inte att tilldela: ' +
            '<code>(click)="fullName = \'x\'"</code> är ett fel.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Mallreferenser med #',
      text:
        '<code>&lt;input #search /&gt;</code> ger ett namn åt elementet i mallen. På en ' +
        'komponent pekar namnet på komponentinstansen, och på ett direktiv med ' +
        '<code>exportAs</code> skriver du <code>#zon="dropZone"</code>. Precis som ' +
        '<code>@let</code> gäller referensen i sin vy och vyerna inuti, inte utanför ett ' +
        '<code>@if</code> eller <code>@for</code>.',
    },
    {
      kind: 'code',
      title: 'Pipes',
      description:
        'En pipe är en ren funktion med ett namn som används i mallen. De inbyggda ligger i ' +
        '<code>@angular/common</code> och importeras en och en. Ett argument skrivs efter ' +
        '<code>:</code>.',
      files: [
        {
          name: 'receipt.ts',
          language: 'typescript',
          code: `import { CurrencyPipe, DatePipe, PercentPipe, UpperCasePipe } from '@angular/common';

@Component({
  selector: 'app-receipt',
  imports: [CurrencyPipe, DatePipe, PercentPipe, UpperCasePipe],
  template: \`
    <p>Köpt {{ purchasedAt() | date: 'd MMMM y' }}</p>
    <p>Rabatt {{ discount() | percent }}</p>
    <p>Att betala {{ total() | currency: 'SEK' }}</p>
    <p>{{ (paid() ? 'Betald' : 'Obetald') | uppercase }}</p>
  \`,
})
export class Receipt { /* ... */ }`,
        },
        {
          name: 'initials.pipe.ts',
          language: 'typescript',
          code: `import { Pipe, PipeTransform } from '@angular/core';

export function toInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .join('');
}

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string): string {
    return toInitials(name);
  }
}`,
        },
      ],
      notes: [
        {
          file: 'receipt.ts',
          lines: '10',
          text:
            'Pipe-operatorn binder hårdare än <code>?:</code>. Utan parenteser skulle bara ' +
            "<code>'Obetald'</code> bli versaler.",
        },
        {
          file: 'initials.pipe.ts',
          lines: '3-9',
          text:
            'Lägg logiken i en vanlig funktion. Den kan då användas i tjänster och tester utan att ' +
            'man injicerar pipen.',
        },
        {
          file: 'initials.pipe.ts',
          lines: '11',
          text:
            'Pipes är <em>rena</em> som standard: <code>transform</code> körs bara när indatat ' +
            'byts ut (nytt primitivt värde eller ny referens), inte vid varje ' +
            '<dfn>ändringsdetektering</dfn>.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Pipe eller computed?',
      text:
        'En pipe passar för formatering som används i många mallar: datum, valuta, initialer. ' +
        'Logik som hör till en enda komponent, som att filtrera eller summera en lista, blir ' +
        'tydligare som en <code>computed</code>. Båda cachar resultatet.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Ändra objektet bakom [class] eller [style]',
      description:
        'Bindningen jämför referenser. Ändras ett fält i samma objekt ser Angular ingen ' +
        'skillnad. Med en signal blir det dessutom ingen notifiering, eftersom ' +
        '<code>update</code> returnerade samma objekt.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `protected readonly classes = signal({ active: false, error: false });

protected activate(): void {
  this.classes.update((c) => {
    c.active = true;
    return c;
  });
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly classes = signal({ active: false, error: false });

protected activate(): void {
  this.classes.update((c) => ({ ...c, active: true }));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Binda ett attribut som egenskap',
      description:
        'Element har inte en egenskap för varje attribut. Binder du ett <code>data-</code>-' +
        'attribut som egenskap får du ett kompileringsfel om att egenskapen inte finns. Använd ' +
        '<code>attr.</code>.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<li [data-id]="item.id" [data-state]="item.state">{{ item.name }}</li>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<li [attr.data-id]="item.id" [attr.data-state]="item.state">{{ item.name }}</li>`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Lita på att ?. ger null',
      description:
        'Sedan Angular 22 ger <code>?.</code> <code>undefined</code>, som i JavaScript. Kod som ' +
        'jämför med <code>null</code> slutar då att fungera. Jämför med <code>==</code> mot ' +
        '<code>null</code>, eller använd <code>??</code>.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@if (user()?.address === null) {
  <p>Ingen adress angiven</p>
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@if (user()?.address == null) {
  <p>Ingen adress angiven</p>
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Logik i mallen i stället för i klassen',
      description:
        'Pilfunktioner och spridning i mallen är tillåtna, men långa uttryck räknas om vid ' +
        'varje ändringsdetektering av komponenten och går inte att testa för sig. En ' +
        '<code>computed</code> räknas bara om när signalerna ändras.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<p>
  {{ items().filter((i) => i.inStock).reduce((sum, i) => sum + i.price * i.qty, 0) | currency: 'SEK' }}
</p>`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly stockValue = computed(() =>
  this.items()
    .filter((i) => i.inStock)
    .reduce((sum, i) => sum + i.price * i.qty, 0),
);

// I mallen: <p>{{ stockValue() | currency: 'SEK' }}</p>`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>[class.x]</code>, <code>[class]</code> och <code>[style]</code> i stället ' +
        'för <code>NgClass</code> och <code>NgStyle</code>',
      'Bind attribut utan motsvarande egenskap med <code>attr.</code>, och använd ' +
        '<code>null</code> för att ta bort dem',
      'Använd <code>@let</code> för att läsa en signal en gång och ge långa uttryck ett namn',
      'Skriv egna pipes som tunna omslag kring en vanlig funktion',
      'Sätt parenteser runt <code>?:</code> när resultatet ska gå genom en pipe',
    ],
    dont: [
      'Mutera objekt eller arrayer som är bundna till <code>[class]</code> eller ' +
        '<code>[style]</code>',
      'Lägg affärslogik i mallen bara för att uttrycken tillåter det',
      'Gör en pipe oren (<code>pure: false</code>) om det inte är absolut nödvändigt',
      'Injicera en pipe i en tjänst: använd funktionen bakom den',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'uttryck',
      title: 'Förutsäg vad mallen visar',
      instructions:
        'Du får sex malluttryck och värdena i komponenten. Välj vad mallen visar för varje ' +
        'uttryck. Efter varje svar får du en förklaring eller ett tips. Uttrycken handlar om ' +
        '<code>?.</code> i Angular 22, <code>??</code>, <code>==</code> mot <code>===</code>, ' +
        'pipes tillsammans med <code>?:</code> och pilfunktioner i mallen. Övningen är klar när ' +
        'alla sex har fått rätt svar.',
      component: () => import('./uttryck-labb/expression-lab').then((m) => m.ExpressionLab),
      hints: [
        'Sedan Angular 22 ger <code>a?.b</code> <code>undefined</code> när <code>a</code> är ' +
          '<code>null</code>, precis som i JavaScript.',
        'Pipe-operatorn binder hårdare än <code>?:</code>.',
        'Pilfunktioner med ett uttryck som kropp är tillåtna, men en pipe får inte stå inuti en ' +
          'pilfunktion.',
      ],
      solution: [
        {
          name: 'losning.txt',
          language: 'bash',
          code: `# 1. user?.name ?? 'Okänd'                    -> Okänd
# 2. user?.address === null ? ... : ...        -> Finns (undefined === null är falskt)
# 3. user?.address == null ? ... : ...         -> Saknas (== null fångar även undefined)
# 4. paid ? 'Betald' : 'Obetald' | uppercase   -> Betald (pipen gäller bara 'Obetald')
# 5. items.filter((i) => i.done).length        -> 2
# 6. items.map((i) => i.name | uppercase)      -> kompileringsfel (pipe i pilfunktion)`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'attr',
        type: 'single',
        prompt: 'Vilken bindning sätter attributet <code>data-test-id</code>?',
        options: [
          { id: 'a', text: '<code>[attr.data-test-id]="id"</code>' },
          { id: 'b', text: '<code>[data-test-id]="id"</code>' },
          { id: 'c', text: '<code>[dataTestId]="id"</code>' },
        ],
        correct: ['a'],
        explanation:
          '<code>data-</code>-attribut har ingen egen egenskap på elementet, så de binds med ' +
          '<code>attr.</code>. Sedan Angular 22 binder <code>data-</code>-attribut inte heller ' +
          'längre inputs eller outputs.',
      },
      {
        id: 'mutera',
        type: 'single',
        prompt: 'Mallen har <code>[class]="classes()"</code>. Vad händer när koden nedan körs?',
        code: `this.classes.update((c) => {
  c.active = true;
  return c;
});`,
        options: [
          {
            id: 'a',
            text: 'Ingenting syns: signalen fick samma objekt och notifierar ingen',
          },
          { id: 'b', text: 'Klassen <code>active</code> läggs till' },
          { id: 'c', text: 'Ett fel kastas eftersom objektet är fruset' },
        ],
        correct: ['a'],
        explanation:
          'Signaler och klassbindningar jämför med <code>===</code>. Returnera ett nytt objekt: ' +
          '<code>({ ...c, active: true })</code>.',
      },
      {
        id: 'let-scope',
        type: 'single',
        prompt:
          'Vad händer på sista raden? Komponenten har inget fält som heter <code>total</code>.',
        code: `@if (order(); as o) {
  @let total = o.price * o.qty;
  <p>{{ total }}</p>
}
<p>{{ total }}</p>`,
        codeLanguage: 'html',
        options: [
          {
            id: 'a',
            text: 'Kompileringsfel: <code>total</code> finns bara inuti <code>@if</code>',
          },
          { id: 'b', text: 'Det visar samma summa som inuti <code>@if</code>' },
          { id: 'c', text: 'Det visar en tom sträng när ordern saknas' },
        ],
        correct: ['a'],
        explanation:
          '<code>@if</code> skapar en ny vy, och <code>@let</code> gäller i sin vy och vyerna ' +
          'inuti, inte i föräldern.',
      },
      {
        id: 'safe-nav',
        type: 'single',
        prompt:
          'I Angular 22: vad blir <code>{{ user?.name === undefined }}</code> när ' +
          '<code>user</code> är <code>null</code>?',
        options: [
          { id: 'a', text: '<code>true</code>' },
          { id: 'b', text: '<code>false</code>, eftersom uttrycket ger <code>null</code>' },
          { id: 'c', text: 'Ett fel om att <code>name</code> inte kan läsas' },
        ],
        correct: ['a'],
        explanation:
          'Sedan Angular 22 följer <code>?.</code> JavaScript och ger <code>undefined</code>. ' +
          'Före 22 gav uttrycket <code>null</code> och svaret var <code>false</code>.',
      },
      {
        id: 'pipe-prioritet',
        type: 'single',
        prompt: 'Vad visas när <code>isAdmin</code> är <code>true</code>?',
        code: `{{ isAdmin ? 'Admin' : 'Gäst' | uppercase }}`,
        codeLanguage: 'html',
        options: [
          { id: 'a', text: '<code>Admin</code>' },
          { id: 'b', text: '<code>ADMIN</code>' },
          { id: 'c', text: 'Ett kompileringsfel' },
        ],
        correct: ['a'],
        explanation:
          "Pipen binder hårdare än <code>?:</code>, så bara <code>'Gäst'</code> går genom " +
          "<code>uppercase</code>. Skriv <code>(isAdmin ? 'Admin' : 'Gäst') | uppercase</code>.",
      },
      {
        id: 'ren-pipe',
        type: 'single',
        prompt:
          'En ren pipe används som <code>{{ cart() | itemCount }}</code>. När körs ' +
          '<code>transform</code> igen?',
        options: [
          { id: 'a', text: 'När <code>cart()</code> returnerar ett nytt objekt' },
          { id: 'b', text: 'När någon lägger till en vara med <code>cart().items.push(…)</code>' },
          { id: 'c', text: 'Vid varje ändringsdetektering av komponenten' },
        ],
        correct: ['a'],
        explanation:
          'En ren pipe körs bara när indatat byts ut: ett nytt primitivt värde eller en ny ' +
          'referens. En mutation av samma objekt syns inte.',
      },
    ],
  },
  summary: [
    'Bind egenskaper med <code>[x]</code>, attribut utan egenskap med <code>[attr.x]</code> och ' +
      'ARIA direkt med <code>[aria-x]</code>.',
    '<code>[class]</code> och <code>[style]</code> ersätter <code>NgClass</code> och ' +
      '<code>NgStyle</code>. Byt ut objekten, mutera dem inte.',
    '<code>@let</code> ger ett skrivskyddat namn åt ett uttryck och gäller i sin vy och vyerna ' +
      'inuti.',
    'I Angular 22 ger <code>?.</code> <code>undefined</code>, som i JavaScript.',
    'Pipes är rena funktioner för formatering. Logik för en enda komponent hör hemma i en ' +
      '<code>computed</code>.',
  ],
  readMore: [
    {
      title: 'Binding dynamic text, properties and attributes',
      url: 'https://angular.dev/guide/templates/binding',
      source: 'guide',
      description: 'Egenskaper, attribut, klasser, stilar och ARIA.',
    },
    {
      title: 'Expression syntax',
      url: 'https://angular.dev/guide/templates/expression-syntax',
      source: 'guide',
      description: 'Vilka operatorer som stöds och ändringen av ?. i Angular 22.',
    },
    {
      title: 'Variables in templates',
      url: 'https://angular.dev/guide/templates/variables',
      source: 'guide',
      description: '@let och mallreferenser med #.',
    },
    {
      title: 'Pipes',
      url: 'https://angular.dev/guide/templates/pipes',
      source: 'guide',
      description: 'Inbyggda pipes, egna pipes och rena eller orena.',
    },
  ],
};
