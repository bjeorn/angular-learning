import { Lesson } from '../../../core/models/lesson.model';

/**
 * Första lektionen om signaler. Följer lektionsmallen fullt ut och fungerar som exempel för nya
 * lektioner. Kodexemplet och signalgrafen visar samma varukorg.
 */
export const lesson: Lesson = {
  id: 'signal-och-computed',
  title: 'signal() och computed()',
  intro:
    'En <strong>signal</strong> är ett värde som talar om när det ändras. Angular använder ' +
    'signaler för att veta exakt vilka komponenter som behöver uppdateras, utan att leta ' +
    'igenom hela komponentträdet. Lektionen går igenom skrivbara signaler med ' +
    '<code>signal()</code> och härledda värden med <code>computed()</code>.',
  objectives: [
    'Skapa, läsa och skriva signaler med signal(), set() och update()',
    'Härleda tillstånd med computed() och förklara varför den är lat och cachad',
    'Förklara varför en computed aldrig ser en blandning av gamla och nya värden',
    'Exponera en skrivbar signal som skrivskyddad med asReadonly()',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Skrivbara och härledda signaler',
      paragraphs: [
        '<strong><code>signal()</code></strong> håller ett skrivbart värde. Du läser det genom att ' +
          'anropa signalen, <code>price()</code>, och ändrar det med <code>set()</code> eller ' +
          '<code>update()</code>.',
        '<strong><code>computed()</code></strong> räknar fram ett värde ur andra signaler. Den är ' +
          '<em>lat</em> (räknas först när någon läser den), <em>cachad</em> (räknas bara om när ett ' +
          'beroende faktiskt har ändrats) och skrivskyddad.',
        'Beroenden spåras automatiskt: de signaler som läses medan en <code>computed</code> eller en ' +
          'mall körs blir dess beroenden. Du behöver aldrig ange dem själv. Bara synkrona läsningar ' +
          'räknas.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en varukorg',
      description:
        'Tre skrivbara signaler och tre härledda värden. Samma varukorg finns som interaktiv graf ' +
        'under <strong>Öva</strong>.',
      files: [
        {
          name: 'cart.ts',
          language: 'typescript',
          code: `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-cart',
  template: \`
    <p>{{ quantity() }} st × {{ price() }} kr = {{ subtotal() }} kr</p>
    <p>Frakt: {{ freeShipping() ? 'fri' : '49 kr' }}</p>
    <p>Totalt: {{ total() }} kr</p>
    <button type="button" (click)="addOne()">Lägg till en</button>
  \`,
})
export class Cart {
  protected readonly price = signal(100);
  protected readonly quantity = signal(2);
  protected readonly discount = signal(false);

  protected readonly subtotal = computed(() => this.price() * this.quantity());
  protected readonly freeShipping = computed(() => this.subtotal() >= 300);
  protected readonly total = computed(() => {
    const afterDiscount = this.discount() ? this.subtotal() * 0.9 : this.subtotal();
    return afterDiscount + (this.freeShipping() ? 0 : 49);
  });

  protected addOne(): void {
    this.quantity.update((q) => q + 1);
  }
}`,
        },
      ],
      notes: [
        {
          lines: '6-8',
          text:
            'Mallen läser signalerna genom att anropa dem. Då registreras mallen som konsument, så ' +
            'Angular vet att just den här komponenten ska uppdateras när värdena ändras.',
        },
        {
          lines: '13-15',
          text:
            '<code>signal(100)</code> skapar en <code>WritableSignal&lt;number&gt;</code>; typen ' +
            'härleds från startvärdet. Fälten är <code>readonly</code> eftersom själva signalen ' +
            'aldrig byts ut, bara värdet i den.',
        },
        {
          lines: '17',
          text:
            '<code>subtotal</code> beror på <code>price</code> och <code>quantity</code> eftersom den ' +
            'läser dem. Den räknas om först när någon läser den efter en ändring.',
        },
        {
          lines: '18-22',
          text:
            '<code>total</code> läser <code>subtotal</code> både direkt och via ' +
            '<code>freeShipping</code>. Den formen kallas en diamant, se nästa avsnitt.',
        },
        {
          lines: '24-26',
          text:
            '<code>update()</code> räknar fram nästa värde från det förra. <code>set()</code> ersätter ' +
            'värdet direkt.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Mallsyntaxen',
      text:
        'Mallen använder <code>{{ }}</code>, <code>(click)</code> och villkorsuttrycket ' +
        '<code>a ? b : c</code>, som i lektionen Din första komponent. Allt om mallar finns i ' +
        'kapitlet <strong>Mallar och kontrollflöde</strong>; här ligger fokus på signalerna.',
    },
    {
      kind: 'explanation',
      title: 'Aldrig en blandning av gammalt och nytt',
      paragraphs: [
        'Säg att <code>quantity</code> går från 2 till 3. Då blir <code>subtotal</code> 300 och ' +
          '<code>freeShipping</code> slår om till <code>true</code>. Om <code>total</code> räknades ' +
          'om direkt när <code>subtotal</code> ändrades, skulle den kunna se det nya ' +
          '<code>subtotal</code> men det gamla <code>freeShipping</code> och för ett ögonblick visa ' +
          '300 + 49 kr. Ett sådant felaktigt mellanläge kallas en <em>glitch</em>.',
        'Signaler är <strong>glitch-fria</strong>. En skrivning markerar bara beroende värden som ' +
          'inaktuella; inget räknas om förrän någon läser. När <code>total</code> sedan läses ser ' +
          'Angular först till att <code>subtotal</code> och <code>freeShipping</code> är aktuella. ' +
          '<code>total</code> räknas om en enda gång, med värden som hör ihop.',
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Samma värde är ingen ändring',
      text:
        'Som standard jämför signaler gammalt och nytt värde med <code>Object.is</code> (du kan ange ' +
        'en egen <code>equal</code>-funktion). Om du sätter samma värde, eller samma objektreferens, ' +
        'notifieras ingen. Därför ska du aldrig ändra ett objekt eller en array på plats.',
    },
    {
      kind: 'code',
      title: 'Skrivskyddat utåt med asReadonly()',
      description:
        'Ofta ska bara en klass få ändra en signal, medan andra får läsa den. ' +
        '<code>asReadonly()</code> ger en <code>Signal</code> som visar samma värde men saknar ' +
        '<code>set()</code> och <code>update()</code>. Mönstret är vanligt i tjänster, som kommer i ' +
        'kapitlet om dependency injection.',
      files: [
        {
          name: 'cart-items.ts',
          language: 'typescript',
          code: `import { computed, signal } from '@angular/core';

export class CartItems {
  private readonly items = signal<readonly string[]>([]);

  readonly list = this.items.asReadonly();
  readonly count = computed(() => this.items().length);

  add(item: string): void {
    this.items.update((list) => [...list, item]);
  }
}`,
        },
      ],
      notes: [
        {
          lines: '4',
          text: 'Den skrivbara signalen är <code>private</code>: bara klassen själv kan ändra den.',
        },
        {
          lines: '6-7',
          text:
            '<code>list</code> och <code>count</code> kan läsas av alla men inte skrivas. En ' +
            '<code>computed</code> är redan skrivskyddad.',
        },
        {
          lines: '9-11',
          text: 'Ändringar går genom en metod, så klassen bestämmer vilka ändringar som är tillåtna.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Mutera en array',
      description:
        '<code>push()</code> ändrar arrayen, men referensen är densamma. Signalen notifierar ' +
        'ingen: <code>count</code> räknas inte om. Att listan i mallen ibland ändå visar den nya ' +
        'posten beror bara på att något annat (som klicket) råkade trigga change detection, och det ' +
        'kan du inte lita på.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly items = signal<string[]>([]);
readonly count = computed(() => this.items().length);

add(item: string): void {
  this.items().push(item); // signalen notifierar ingen
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly items = signal<string[]>([]);
readonly count = computed(() => this.items().length);

add(item: string): void {
  this.items.update((list) => [...list, item]);
}`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Sidoeffekter i computed()',
      text:
        'En <code>computed</code> ska bara räkna fram ett värde. Den kan köras när som helst, eller ' +
        'inte alls om ingen läser den, så den får inte skriva till signaler, anropa servrar eller ' +
        'ändra DOM:en. Sidoeffekter tas upp i lektionen om <code>effect()</code>.',
    },
  ],
  bestPractice: {
    do: [
      'Härled värden med <code>computed()</code> i stället för att hålla dem i synk för hand',
      'Skapa nya objekt och arrayer med <code>update()</code> i stället för att ändra på plats',
      'Håll skrivbara signaler privata och exponera dem med <code>asReadonly()</code> eller som ' +
        '<code>computed</code>',
    ],
    dont: [
      'Skriv till signaler eller gör sidoeffekter inuti <code>computed()</code>',
      'Mutera objekt eller arrayer som ligger i en signal',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'bara-total',
      title: 'Räkna om total, men inte subtotal',
      instructions:
        'Grafen är varukorgen från exemplet, byggd med riktiga signaler. Utforska först: stäng av ' +
        'mallen och ändra priset (ingenting räknas om förrän någon läser), prova ' +
        '<strong>Sätt samma värde</strong>, öka antalet till 3 och se att <code>total</code> räknas ' +
        'om en gång med det nya <code>freeShipping</code>, och prova ' +
        '<strong>Halvera pris, dubbla antal</strong>. Målet: få <code>total</code> att räknas om ' +
        'utan att <code>subtotal</code> räknas om.',
      component: () => import('./signalgraf/graph-exercises').then((m) => m.TotalOnlyExercise),
      hints: [
        'En computed räknas bara om när något av <em>dess egna</em> beroenden har ändrats.',
        'Vilken signal läses av <code>total</code> men inte av <code>subtotal</code>?',
        'Något måste läsa <code>total</code>: låt mallen vara påslagen.',
      ],
      solution: [
        {
          name: 'losning.ts',
          language: 'typescript',
          code: `// Klicka på "Slå på rabatt". discount läses bara av total,
// så subtotal och freeShipping behåller sina cachade värden.
discount.update((on) => !on);`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'lasa',
        type: 'single',
        prompt: 'Vad händer när du anropar <code>count()</code> inuti en <code>computed</code>?',
        options: [
          {
            id: 'a',
            text: 'Du får det nuvarande värdet, och <code>count</code> blir ett beroende',
          },
          { id: 'b', text: 'Du får en Observable som du måste prenumerera på' },
          { id: 'c', text: 'Värdet ökas med ett' },
          { id: 'd', text: 'Du får det nuvarande värdet, men inget beroende registreras' },
        ],
        correct: ['a'],
        explanation:
          'Att läsa en signal i en reaktiv kontext (computed, effect eller en mall) både ' +
          'returnerar värdet och registrerar ett beroende.',
      },
      {
        id: 'lat',
        type: 'single',
        prompt:
          'Hur många gånger körs <code>expensive()</code> om ingen någonsin läser <code>doubled</code>?',
        code: `const count = signal(1);
const doubled = computed(() => expensive(count()));

count.set(2);
count.set(3);`,
        options: [
          { id: 'a', text: '0 gånger' },
          { id: 'b', text: '1 gång' },
          { id: 'c', text: '2 gånger' },
          { id: 'd', text: '3 gånger' },
        ],
        correct: ['a'],
        explanation:
          '<code>computed</code> är lat. Utan någon som läser den körs funktionen aldrig.',
      },
      {
        id: 'glitch',
        type: 'single',
        prompt:
          '<code>quantity</code> ändras från 2 till 3, så <code>subtotal</code> blir 300 och ' +
          '<code>freeShipping</code> blir <code>true</code>. Vad kan <code>total</code> se när den ' +
          'räknas om?',
        code: `const subtotal = computed(() => price() * quantity());
const freeShipping = computed(() => subtotal() >= 300);
const total = computed(() => subtotal() + (freeShipping() ? 0 : 49));`,
        options: [
          { id: 'a', text: 'Bara subtotal 300 och freeShipping true, så total blir 300' },
          {
            id: 'b',
            text: 'Först 300 och gammalt freeShipping (349), sedan rätt värde (300)',
          },
          { id: 'c', text: 'Det beror på i vilken ordning signalerna skapades' },
        ],
        correct: ['a'],
        explanation:
          'Signaler är glitch-fria. Skrivningen markerar bara beroenden som inaktuella, och när ' +
          '<code>total</code> läses görs <code>subtotal</code> och <code>freeShipping</code> ' +
          'aktuella först. <code>total</code> räknas om en gång, med värden som hör ihop.',
      },
      {
        id: 'mutera',
        type: 'single',
        prompt: 'Varför räknas inte <code>count</code> om när <code>add()</code> anropas?',
        code: `readonly items = signal<string[]>([]);
readonly count = computed(() => this.items().length);

add(item: string): void {
  this.items().push(item);
}`,
        options: [
          {
            id: 'a',
            text: 'Arrayen ändras på plats, så referensen är densamma och ingen notifieras',
          },
          { id: 'b', text: 'Signaler kan inte innehålla arrayer' },
          {
            id: 'c',
            text: 'Man måste anropa <code>detectChanges()</code> efter <code>push()</code>',
          },
          { id: 'd', text: '<code>computed</code> räknas bara om när den skapas' },
        ],
        correct: ['a'],
        explanation:
          'Signaler jämför som standard med <code>Object.is</code>, och arrayen är samma objekt. ' +
          '<code>detectChanges()</code> hjälper inte: <code>count</code> är fortfarande inte ' +
          'notifierad. Använd ' +
          '<code>this.items.update((list) =&gt; [...list, item])</code> så att en ny array skapas.',
      },
      {
        id: 'samma-varde',
        type: 'single',
        prompt: 'Vad händer med det som läser <code>n</code>?',
        code: `const n = signal(5);
n.set(5);`,
        options: [
          { id: 'a', text: 'Ingenting, värdet är detsamma enligt <code>Object.is</code>' },
          { id: 'b', text: 'Alla computed som läser <code>n</code> räknas om' },
          { id: 'c', text: 'Mallen som läser <code>n</code> renderas om' },
          { id: 'd', text: 'Det kastas ett fel' },
        ],
        correct: ['a'],
        explanation:
          'Samma värde räknas inte som en ändring. Prova <strong>Sätt samma värde</strong> i ' +
          'grafen under Öva.',
      },
      {
        id: 'dynamiska-beroenden',
        type: 'single',
        prompt:
          '<code>showDetails</code> är <code>false</code>. Räknas <code>text</code> om när ' +
          '<code>details</code> ändras?',
        code: `const text = computed(() => (showDetails() ? details() : 'Dold'));`,
        options: [
          {
            id: 'a',
            text: 'Nej, <code>details</code> lästes inte senast och är inget beroende just nu',
          },
          { id: 'b', text: 'Ja, alla signaler som står i funktionen är beroenden' },
          { id: 'c', text: 'Nej, en computed räknas aldrig om efter första gången' },
        ],
        correct: ['a'],
        explanation:
          'Beroenden spåras på nytt vid varje körning. Bara signaler som faktiskt lästes räknas.',
      },
      {
        id: 'as-readonly',
        type: 'multiple',
        prompt: 'Vad gäller för <code>list</code>?',
        code: `private readonly items = signal<string[]>([]);
readonly list = this.items.asReadonly();`,
        options: [
          { id: 'a', text: 'Den visar alltid samma värde som <code>items</code>' },
          { id: 'b', text: 'Den saknar <code>set()</code> och <code>update()</code>' },
          { id: 'c', text: 'Den är en kopia som inte uppdateras när <code>items</code> ändras' },
          { id: 'd', text: 'Kod utanför klassen kan ändra <code>items</code> via den' },
        ],
        correct: ['a', 'b'],
        explanation:
          '<code>asReadonly()</code> ger en skrivskyddad vy av samma signal: den följer med i ' +
          'ändringarna men går inte att skriva till.',
      },
    ],
  },
  summary: [
    '<code>signal()</code> håller ett skrivbart värde. Läs det genom att anropa signalen och ' +
      'ändra det med <code>set()</code> eller <code>update()</code>.',
    '<code>computed()</code> är lat, cachad och skrivskyddad. Använd den för allt som kan ' +
      'räknas fram ur andra signaler.',
    'Beroenden spåras automatiskt vid varje körning, utifrån vilka signaler som faktiskt lästes.',
    'Signaler är glitch-fria: en computed ser aldrig en blandning av gamla och nya värden.',
    'En ändring avgörs som standard med <code>Object.is</code>: skapa nya objekt och arrayer i ' +
      'stället för att mutera dem, och exponera skrivbara signaler med <code>asReadonly()</code>.',
  ],
  readMore: [
    {
      title: 'Signals: Overview',
      url: 'https://angular.dev/guide/signals',
      source: 'guide',
      description: 'Huvudguiden om signal(), computed() och reaktiva kontexter.',
    },
    {
      title: 'Reactivity with signals',
      url: 'https://angular.dev/essentials/signals',
      source: 'guide',
      description: 'Kort introduktion i Angular Essentials.',
    },
    {
      title: 'signal',
      url: 'https://angular.dev/api/core/signal',
      source: 'api',
    },
    {
      title: 'computed',
      url: 'https://angular.dev/api/core/computed',
      source: 'api',
    },
    {
      title: 'WritableSignal',
      url: 'https://angular.dev/api/core/WritableSignal',
      source: 'api',
      description: 'set(), update() och asReadonly().',
    },
  ],
};
