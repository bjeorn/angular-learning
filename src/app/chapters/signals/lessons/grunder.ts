import { Lesson } from '../../../core/models/lesson.model';

const loadSignalGraph = () =>
  import('./grunder-visualisering/signal-graph').then((m) => m.SignalGraph);

/**
 * Första lektionen om signals. Följer lektionsmallen fullt ut (alla delar, inklusive en egen
 * interaktiv visualisering) och fungerar som exempel för nya lektioner.
 */
export const lesson: Lesson = {
  id: 'grunder',
  title: 'Grunderna i signals',
  intro:
    'En <strong>signal</strong> är ett värde som talar om när det ändras. Angular använder ' +
    'signaler för att veta exakt vilka delar av sidan som behöver uppdateras, utan att leta ' +
    'igenom hela komponentträdet. Lektionen går igenom de tre byggstenarna ' +
    '<code>signal()</code>, <code>computed()</code> och <code>effect()</code>.',
  objectives: [
    'Skapa, läsa och skriva signaler med signal(), set() och update()',
    'Härleda tillstånd med computed() och förklara varför den är lat och cachad',
    'Veta när effect() passar och när den inte gör det',
    'Undvika de vanligaste misstagen, som att mutera en array på plats',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Tre byggstenar',
      paragraphs: [
        '<strong><code>signal()</code></strong> håller ett skrivbart värde. Du läser det genom att ' +
          'anropa signalen, <code>count()</code>, och ändrar det med <code>set()</code> eller ' +
          '<code>update()</code>.',
        '<strong><code>computed()</code></strong> räknar fram ett värde ur andra signaler. Den är ' +
          '<em>lat</em> (räknas först när någon läser den), <em>cachad</em> (räknas bara om när ett ' +
          'beroende faktiskt har ändrats) och skrivskyddad.',
        '<strong><code>effect()</code></strong> kör kod när signaler den läser ändras. Den är till ' +
          'för sidoeffekter utanför Angulars tillstånd, till exempel loggning, ' +
          '<code>localStorage</code> eller ett diagrambibliotek.',
        'Beroenden spåras automatiskt: de signaler som läses medan en <code>computed</code>, en ' +
          '<code>effect</code> eller en mall körs blir dess beroenden. Du behöver aldrig ange dem ' +
          'själv.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en varukorg',
      description:
        'Komponenten har två skrivbara signaler, en härledd summa och en effect som loggar summan.',
      files: [
        {
          name: 'cart.ts',
          language: 'typescript',
          code: `import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';

@Component({
  selector: 'app-cart',
  template: \`
    <p>{{ quantity() }} st × {{ price() }} kr</p>
    <p>Totalt: {{ total() }} kr</p>
    <button type="button" (click)="addOne()">Lägg till en</button>
  \`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cart {
  protected readonly price = signal(100);
  protected readonly quantity = signal(1);

  protected readonly total = computed(() => this.price() * this.quantity());

  constructor() {
    effect(() => {
      console.log(\`Totalt just nu: \${this.total()} kr\`);
    });
  }

  protected addOne(): void {
    this.quantity.update((q) => q + 1);
  }
}`,
        },
      ],
      notes: [
        {
          lines: '13-14',
          text:
            '<code>signal(100)</code> skapar en <code>WritableSignal&lt;number&gt;</code>; typen ' +
            'härleds från startvärdet. Fälten är <code>readonly</code> eftersom själva signalen ' +
            'aldrig byts ut, bara värdet i den.',
        },
        {
          lines: '6-7',
          text:
            'Mallen läser signalerna genom att anropa dem. Då registreras mallen som konsument, så ' +
            'Angular vet att just den här vyn ska uppdateras när värdena ändras.',
        },
        {
          lines: '16',
          text:
            '<code>total</code> beror på <code>price</code> och <code>quantity</code> eftersom den ' +
            'läser dem. Den räknas om först när någon läser den efter en ändring.',
        },
        {
          lines: '18-22',
          text:
            'En effect körs minst en gång, och sedan igen när något den läste har ändrats. Den körs ' +
            'asynkront under change detection, inte direkt när du skriver. Den skapas i ' +
            'konstruktorn eftersom den behöver en injection context.',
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
      kind: 'visualization',
      title: 'Se grafen arbeta',
      caption:
        'Grafen drivs av riktiga signaler och visar exakt vad Angular räknar om. Prova att stänga ' +
        'av mallen och ändra priset: ingenting räknas om förrän någon läser. Prova ' +
        '<strong>Sätt samma värde</strong> (ingen ändring, ingen notifiering) och ' +
        '<strong>Halvera pris, dubbla antal</strong> (<code>subtotal</code> räknas om men blir ' +
        'samma, så <code>total</code> slipper). Slå på effecten och se att den körs efter ' +
        'skrivningen.',
      component: loadSignalGraph,
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Samma värde är ingen ändring',
      text:
        'Signaler jämför gammalt och nytt värde med <code>Object.is</code>. Om du sätter samma ' +
        'värde, eller samma objektreferens, notifieras ingen. Därför ska du aldrig ändra ett objekt ' +
        'eller en array på plats.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Mutera en array',
      description:
        '<code>push()</code> ändrar arrayen, men referensen är densamma. Signalen ser ingen ' +
        'ändring och inget uppdateras.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly items = signal<string[]>([]);

add(item: string): void {
  this.items().push(item); // ingen märker något
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly items = signal<string[]>([]);

add(item: string): void {
  this.items.update((list) => [...list, item]);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Synka tillstånd med effect',
      description:
        'Om ett värde kan räknas fram ur andra signaler ska det vara en <code>computed</code>. ' +
        'Med en effect finns ett ögonblick där värdet är inaktuellt, och det kan skrivas över av ' +
        'misstag.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly fullName = signal('');

constructor() {
  effect(() => {
    this.fullName.set(\`\${this.first()} \${this.last()}\`);
  });
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly fullName = computed(() => \`\${this.first()} \${this.last()}\`);`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Härled värden med <code>computed()</code>',
      'Skapa nya objekt och arrayer med <code>update()</code> i stället för att ändra på plats',
      'Håll skrivbara signaler privata i en tjänst och exponera dem med ' +
        '<code>asReadonly()</code> eller som <code>computed</code>',
      'Använd <code>effect()</code> för sidoeffekter utanför Angular: loggning, ' +
        '<code>localStorage</code>, DOM-API:er',
      'Läs med <code>untracked()</code> i en effect när en signal inte ska trigga en ny körning',
    ],
    dont: [
      'Synka en signal från en annan med <code>effect()</code>',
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
        'Få <code>total</code> att räknas om utan att <code>subtotal</code> räknas om. Titta i ' +
        'grafen på vilka signaler var och en beror på.',
      component: loadSignalGraph,
      hints: [
        'En computed räknas bara om när något av <em>dess egna</em> beroenden har ändrats.',
        'Vilken signal läses av <code>total</code> men inte av <code>subtotal</code>?',
      ],
      solution: [
        {
          name: 'losning.ts',
          language: 'typescript',
          code: `// discount läses bara av total, så subtotal behåller sitt cachade värde.
discount.set(!discount());`,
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
        id: 'mutera',
        type: 'single',
        prompt: 'Varför uppdateras inte listan i mallen?',
        code: `readonly items = signal<string[]>([]);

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
          { id: 'd', text: '<code>items</code> saknar en <code>computed</code>' },
        ],
        correct: ['a'],
        explanation:
          'Signaler jämför med <code>Object.is</code>. Använd ' +
          '<code>this.items.update((list) =&gt; [...list, item])</code> så att en ny array skapas.',
      },
      {
        id: 'harleda',
        type: 'single',
        prompt:
          '<code>fullName</code> ska alltid vara förnamn plus efternamn. Vilket är det bästa sättet?',
        options: [
          { id: 'a', text: 'En <code>computed</code> som läser båda namnen' },
          {
            id: 'b',
            text: 'En <code>effect</code> som skriver till en <code>fullName</code>-signal',
          },
          {
            id: 'c',
            text: 'Uppdatera <code>fullName</code> för hand överallt där namnen ändras',
          },
        ],
        correct: ['a'],
        explanation:
          'Härlett tillstånd hör hemma i <code>computed</code>: alltid i synk, cachat och ' +
          'skrivskyddat.',
      },
      {
        id: 'samma-varde',
        type: 'single',
        prompt: 'Vad händer med de som läser <code>n</code>?',
        code: `const n = signal(5);
n.set(5);`,
        options: [
          { id: 'a', text: 'Ingenting, värdet är detsamma enligt <code>Object.is</code>' },
          { id: 'b', text: 'Alla computed som läser <code>n</code> räknas om' },
          { id: 'c', text: 'Alla effects som läser <code>n</code> körs igen' },
          { id: 'd', text: 'Det kastas ett fel' },
        ],
        correct: ['a'],
        explanation:
          'Samma värde räknas inte som en ändring. Prova <strong>Sätt samma värde</strong> i ' +
          'visualiseringen.',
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
        id: 'effect-passar',
        type: 'multiple',
        prompt: 'Vilka av de här passar bra som en <code>effect()</code>?',
        options: [
          { id: 'a', text: 'Spara en signal till <code>localStorage</code> när den ändras' },
          { id: 'b', text: 'Räkna fram en totalsumma ur två andra signaler' },
          { id: 'c', text: 'Logga ett värde när det ändras' },
          { id: 'd', text: 'Rita om ett diagram från ett tredjepartsbibliotek' },
        ],
        correct: ['a', 'c', 'd'],
        explanation:
          'Effects är till för sidoeffekter utanför Angulars tillstånd. En summa är härlett ' +
          'tillstånd och ska vara en <code>computed</code>.',
      },
      {
        id: 'untracked',
        type: 'single',
        prompt: 'Vad gör <code>untracked()</code> här?',
        code: `effect(() => {
  const id = userId();
  const theme = untracked(() => settings().theme);
  load(id, theme);
});`,
        options: [
          { id: 'a', text: 'Läser <code>settings</code> utan att effecten blir beroende av den' },
          { id: 'b', text: 'Stoppar effecten från att köras igen' },
          { id: 'c', text: 'Låser <code>settings</code> medan effecten körs' },
        ],
        correct: ['a'],
        explanation:
          'Effecten körs om när <code>userId</code> ändras, men inte när <code>settings</code> ' +
          'ändras.',
      },
    ],
  },
  summary: [
    '<code>signal()</code> håller ett skrivbart värde. Läs det genom att anropa signalen och ' +
      'ändra det med <code>set()</code> eller <code>update()</code>.',
    '<code>computed()</code> är lat, cachad och skrivskyddad. Använd den för allt som kan ' +
      'räknas fram ur andra signaler.',
    '<code>effect()</code> är till för sidoeffekter utanför Angulars tillstånd, inte för att ' +
      'synka en signal från en annan.',
    'Beroenden spåras automatiskt vid varje körning, utifrån vilka signaler som faktiskt lästes.',
    'En ändring avgörs med <code>Object.is</code>: skapa nya objekt och arrayer i stället för ' +
      'att mutera dem.',
  ],
  readMore: [
    {
      title: 'Signals: Overview',
      url: 'https://angular.dev/guide/signals',
      source: 'guide',
      description: 'Huvudguiden om signal(), computed(), reaktiva kontexter och untracked().',
    },
    {
      title: 'Side effects for non-reactive APIs',
      url: 'https://angular.dev/guide/signals/effect',
      source: 'guide',
      description: 'När effect() passar, när den körs och hur den städas upp.',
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
      title: 'effect',
      url: 'https://angular.dev/api/core/effect',
      source: 'api',
    },
    {
      title: 'untracked',
      url: 'https://angular.dev/api/core/untracked',
      source: 'api',
    },
  ],
};
