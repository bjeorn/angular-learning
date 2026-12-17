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
    'signaler för att veta exakt vilka komponenter som behöver uppdateras, utan att leta ' +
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
          '<code>localStorage</code> eller ett diagrambibliotek. Den är det sista verktyget du tar ' +
          'till: härledda värden ska vara <code>computed</code>.',
        'Beroenden spåras automatiskt: de signaler som läses medan en <code>computed</code>, en ' +
          '<code>effect</code> eller en mall körs blir dess beroenden. Du behöver aldrig ange dem ' +
          'själv. Bara synkrona läsningar räknas: det som läses efter en <code>await</code> spåras inte.',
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
          code: `import { Component, computed, effect, signal } from '@angular/core';

@Component({
  selector: 'app-cart',
  template: \`
    <p>{{ quantity() }} st × {{ price() }} kr</p>
    <p>Totalt: {{ total() }} kr</p>
    <button type="button" (click)="addOne()">Lägg till en</button>
  \`,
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
          lines: '6-7',
          text:
            'Mallen läser signalerna genom att anropa dem. Då registreras mallen som konsument, så ' +
            'Angular vet att just den här komponenten ska uppdateras när värdena ändras.',
        },
        {
          lines: '12-13',
          text:
            '<code>signal(100)</code> skapar en <code>WritableSignal&lt;number&gt;</code>; typen ' +
            'härleds från startvärdet. Fälten är <code>readonly</code> eftersom själva signalen ' +
            'aldrig byts ut, bara värdet i den.',
        },
        {
          lines: '15',
          text:
            '<code>total</code> beror på <code>price</code> och <code>quantity</code> eftersom den ' +
            'läser dem. Den räknas om först när någon läser den efter en ändring.',
        },
        {
          lines: '17-21',
          text:
            'En effect körs minst en gång, och sedan igen när något den läste har ändrats. Den körs ' +
            'asynkront under change detection, inte direkt när du skriver. Den behöver en injection ' +
            'context, så den skapas i konstruktorn (eller i en fältinitierare).',
        },
        {
          lines: '23-25',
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
        'Omräkningarna i grafen görs av riktiga signaler; markeringen “inaktuell” är en förenklad ' +
        'bild av hur Angular håller reda på ändringar. Prova att stänga ' +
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
        'Som standard jämför signaler gammalt och nytt värde med <code>Object.is</code> (du kan ange ' +
        'en egen <code>equal</code>-funktion). Om du sätter samma värde, eller samma objektreferens, ' +
        'notifieras ingen. Därför ska du aldrig ändra ett objekt eller en array på plats.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Mutera en array',
      description:
        '<code>push()</code> ändrar arrayen, men referensen är densamma. Signalen notifierar ' +
        'ingen: <code>count</code> räknas inte om och effects körs inte. Att listan i mallen ibland ' +
        'ändå visar den nya posten beror bara på att något annat (som klicket) råkade trigga change ' +
        'detection, och det kan du inte lita på.',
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
      kind: 'code',
      title: 'Synka tillstånd med effect',
      description:
        'Om ett värde kan räknas fram ur andra signaler ska det vara en <code>computed</code>. ' +
        'Med en effect finns ett ögonblick där värdet är inaktuellt, det kan skrivas över av ' +
        'misstag, och det kan ge <code>ExpressionChangedAfterItHasBeenChecked</code>-fel, loopar ' +
        'eller onödiga varv av change detection. Ska värdet både härledas och kunna sättas för ' +
        'hand finns <code>linkedSignal()</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly first = signal('Ada');
readonly last = signal('Lovelace');
readonly fullName = signal('');

constructor() {
  effect(() => {
    this.fullName.set(\`\${this.first()} \${this.last()}\`);
  });
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly first = signal('Ada');
readonly last = signal('Lovelace');
readonly fullName = computed(() => \`\${this.first()} \${this.last()}\`);`,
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
        '<code>localStorage</code>, tredjepartsbibliotek',
      'Använd <code>afterRenderEffect()</code> när koden måste läsa eller skriva DOM:en efter ' +
        'att Angular har renderat',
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
        'Få <code>total</code> att räknas om utan att <code>subtotal</code> räknas om. Grafen ' +
        'bygger vidare på varukorgen med en signal till, <code>discount</code> (10 % rabatt). Titta i ' +
        'grafen på vilka signaler var och en beror på.',
      component: loadSignalGraph,
      hints: [
        'En computed räknas bara om när något av <em>dess egna</em> beroenden har ändrats.',
        'Vilken signal läses av <code>total</code> men inte av <code>subtotal</code>?',
        'Något måste läsa <code>total</code>: låt mallen vara påslagen eller slå på effecten.',
      ],
      solution: [
        {
          name: 'losning.ts',
          language: 'typescript',
          code: `// Klicka på "Slå på rabatt". discount läses bara av total,
// så subtotal behåller sitt cachade värde.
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
        prompt: 'Vad händer med det som läser <code>n</code>?',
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
          'tillstånd och ska vara en <code>computed</code>. Behöver diagrammet läsa DOM:en efter ' +
          'renderingen passar <code>afterRenderEffect()</code> ännu bättre.',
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
    'En ändring avgörs som standard med <code>Object.is</code>: skapa nya objekt och arrayer i stället för ' +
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
    {
      title: 'Dependent state with linkedSignal',
      url: 'https://angular.dev/guide/signals/linked-signal',
      source: 'guide',
      description: 'För värden som både härleds och kan sättas för hand.',
    },
    {
      title: 'afterRenderEffect',
      url: 'https://angular.dev/api/core/afterRenderEffect',
      source: 'api',
    },
  ],
};
