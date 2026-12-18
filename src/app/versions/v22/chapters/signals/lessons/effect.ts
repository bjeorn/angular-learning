import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om signaler: effect(), untracked() och afterRenderEffect(). */
export const lesson: Lesson = {
  id: 'effect',
  title: 'effect() och sidoeffekter',
  intro:
    'Med <code>signal()</code> och <code>computed()</code> beskriver du <dfn>tillstånd</dfn>. Ibland behöver ' +
    'ett ändrat värde också nå något <em>utanför</em> Angular: en logg, <code>localStorage</code> ' +
    'eller ett diagrambibliotek. Det är vad <strong><code>effect()</code></strong> är till för.',
  objectives: [
    'Avgöra när effect() passar och när computed() är rätt verktyg',
    'Förklara när en effect körs och när den hoppar över en körning',
    'Läsa en signal utan att skapa ett beroende med untracked()',
    'Välja afterRenderEffect() när koden arbetar med DOM:en',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Vad är en effect?',
      paragraphs: [
        'En <strong><code>effect()</code></strong> kör en funktion och spårar vilka signaler den ' +
          'läser, precis som en <code>computed</code>. När någon av dem ändras körs funktionen igen. ' +
          'Skillnaden är att en effect inte returnerar något värde: den finns till för ' +
          'sidoeffekter.',
        'En effect är det sista verktyget du tar till. Allt som kan räknas fram ur andra signaler ska ' +
          'vara en <code>computed</code>. En effect passar för det som ligger utanför Angulars ' +
          'tillstånd: loggning, <code>localStorage</code>, tredjepartsbibliotek.',
        'En effect behöver en <dfn>injektionskontext</dfn> och skapas därför i konstruktorn eller i en ' +
          'fältinitierare. Vad en injektionskontext är tas upp i kapitlet om <dfn>beroendeinjektion</dfn>. ' +
          'Effecten städas upp automatiskt när komponenten förstörs.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: logga varukorgens summa',
      description:
        'Samma varukorg som i lektionen om <code>signal()</code> och <code>computed()</code>, med en ' +
        'effect som loggar summan. Mallen är utelämnad.',
      files: [
        {
          name: 'cart.ts',
          language: 'typescript',
          code: `import { Component, computed, effect, signal } from '@angular/core';

@Component({ selector: 'app-cart', template: '...' })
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

  constructor() {
    effect(() => {
      console.log(\`Totalt just nu: \${this.total()} kr\`);
    });
  }
}`,
        },
      ],
      notes: [
        {
          lines: '9-14',
          text: 'Det härledda tillståndet är <code>computed</code>, precis som tidigare.',
        },
        {
          lines: '16-20',
          text:
            'Effecten skapas i konstruktorn, där det finns en injektionskontext. Den läser ' +
            '<code>total</code> och har därmed bara ett <dfn>beroende</dfn>, även om <code>total</code> i sin ' +
            'tur beror på flera signaler.',
        },
        {
          lines: '18',
          text: 'Loggningen är en sidoeffekt: den ändrar inget tillstånd i Angular.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'När körs en effect?',
      paragraphs: [
        'En effect körs alltid minst en gång. Den körs inte direkt när du skriver till en signal, ' +
          'utan schemaläggs och körs som en del av <dfn title="ändringsdetektering">ändringsdetekteringen</dfn>. Flera skrivningar i samma klick ger ' +
          'därför bara en körning, med de senaste värdena.',
        'När en signal som effecten beror på ändras blir effecten notifierad. Innan den körs ' +
          'kontrollerar Angular om något den faktiskt läste har fått ett nytt värde. Om ' +
          '<code>price</code> halveras och <code>quantity</code> dubblas blir <code>total</code> ' +
          'densamma, och då körs inte effectens funktion alls.',
      ],
    },
    {
      kind: 'code',
      title: 'Läsa utan att lyssna: untracked()',
      description:
        'Ibland behöver en effect ett värde men ska inte köras om när det värdet ändras. Läs det då ' +
        'inuti <code>untracked()</code>.',
      files: [
        {
          name: 'profile.ts',
          language: 'typescript',
          code: `effect(() => {
  const id = userId();
  const theme = untracked(() => settings().theme);
  loadProfile(id, theme);
});`,
        },
      ],
      notes: [
        {
          lines: '2',
          text: '<code>userId</code> läses som vanligt och blir ett beroende.',
        },
        {
          lines: '3',
          text:
            '<code>settings</code> läses utan att spåras. Effecten körs om när <code>userId</code> ' +
            'ändras, men inte när <code>settings</code> ändras.',
        },
        {
          lines: '4',
          text:
            'Anropar du en funktion som själv läser signaler, kan det vara klokt att lägga hela ' +
            'anropet i <code>untracked()</code> så att den inte skapar oväntade beroenden.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'DOM-arbete: afterRenderEffect()',
      text:
        'En vanlig <code>effect()</code> körs innan Angular har uppdaterat DOM:en. Måste koden mäta ' +
        'eller ändra element efter renderingen, till exempel för att rita om ett diagram, använd ' +
        '<code>afterRenderEffect()</code> i stället.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Synka tillstånd med effect',
      description:
        'Om ett värde kan räknas fram ur andra signaler ska det vara en <code>computed</code>. ' +
        'Med en effect finns ett ögonblick där värdet är inaktuellt, det kan skrivas över av ' +
        'misstag, och det kan ge <code>ExpressionChangedAfterItHasBeenChecked</code>-fel, loopar ' +
        'eller onödiga varv av ändringsdetektering. Ska värdet både härledas och kunna sättas för ' +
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
    {
      kind: 'code',
      title: 'Läsa signaler efter await',
      description:
        'Bara synkrona läsningar spåras. Det som läses efter en <code>await</code> blir inget ' +
        'beroende, så effecten körs inte om när det ändras. Läs alla signaler först.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `effect(async () => {
  const user = await fetchUser(userId());
  render(user, theme()); // theme spåras inte
});`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `effect(async () => {
  const id = userId();
  const currentTheme = theme();
  const user = await fetchUser(id);
  render(user, currentTheme);
});`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>effect()</code> för sidoeffekter utanför Angular: loggning, ' +
        '<code>localStorage</code>, tredjepartsbibliotek',
      'Använd <code>afterRenderEffect()</code> när koden måste läsa eller skriva DOM:en efter ' +
        'att Angular har renderat',
      'Läs med <code>untracked()</code> när en signal inte ska utlösa en ny körning',
      'Läs alla signaler synkront, före första <code>await</code>',
    ],
    dont: [
      'Synka en signal från en annan med <code>effect()</code>: använd <code>computed()</code> ' +
        'eller <code>linkedSignal()</code>',
      'Lita på att en effect körs direkt efter en skrivning',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'hoppa-over',
      title: 'Få effecten att hoppa över en körning',
      instructions:
        'Slå på effecten i grafen och se att den körs en gång direkt. Skriv sedan till signalerna ' +
        'så att effecten blir notifierad, men inte körs. Följ loggen under grafen.',
      component: () => import('./signalgraf/graph-exercises').then((m) => m.SkipEffectExercise),
      hints: [
        'Effecten läser bara <code>total</code>. Den körs om <code>total</code> får ett nytt värde.',
        '<strong>Sätt samma värde</strong> räcker inte: då notifieras ingen alls.',
        'Kan du ändra två signaler så att <code>subtotal</code>, och därmed <code>total</code>, ' +
          'blir som förut?',
      ],
      solution: [
        {
          name: 'losning.ts',
          language: 'typescript',
          code: `// Klicka på "Halvera pris, dubbla antal".
// price och quantity ändras, men subtotal blir densamma.
// Effecten notifieras, ser att total är oförändrad och kör inte.
price.set(price() / 2);
quantity.set(quantity() * 2);`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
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
        id: 'effect-passar',
        type: 'multiple',
        prompt: 'Vilka av de här passar bra som en <code>effect()</code>?',
        options: [
          { id: 'a', text: 'Spara en signal till <code>localStorage</code> när den ändras' },
          { id: 'b', text: 'Räkna fram en totalsumma ur två andra signaler' },
          { id: 'c', text: 'Logga ett värde när det ändras' },
          { id: 'd', text: 'Skicka ett värde till ett tredjepartsbibliotek när det ändras' },
        ],
        correct: ['a', 'c', 'd'],
        explanation:
          'En effect är till för sidoeffekter utanför Angulars tillstånd. En summa är härlett ' +
          'tillstånd och ska vara en <code>computed</code>. Behöver biblioteket läsa DOM:en efter ' +
          'renderingen passar <code>afterRenderEffect()</code> ännu bättre.',
      },
      {
        id: 'tva-skrivningar',
        type: 'single',
        prompt:
          'En klickhanterare kör de två raderna. Hur många gånger loggar effecten efter klicket?',
        code: `effect(() => console.log(count()));

// i klickhanteraren:
count.set(1);
count.set(2);`,
        options: [
          { id: 'a', text: 'En gång, med värdet 2' },
          { id: 'b', text: 'Två gånger, med 1 och sedan 2' },
          { id: 'c', text: 'Ingen gång, en effect körs bara när den skapas' },
        ],
        correct: ['a'],
        explanation:
          'Effecten körs inte direkt vid skrivningen utan schemaläggs och körs som en del av ' +
          'ändringsdetekteringen. Då har båda skrivningarna redan skett.',
      },
      {
        id: 'hoppar-over',
        type: 'single',
        prompt:
          'En effect läser bara <code>total</code>, som är <code>price() * quantity()</code>. ' +
          'Vad händer när <code>price</code> går från 100 till 50 och <code>quantity</code> från 2 ' +
          'till 4?',
        options: [
          {
            id: 'a',
            text: 'Effecten notifieras, men körs inte eftersom <code>total</code> blev densamma',
          },
          { id: 'b', text: 'Effecten körs, eftersom två signaler har ändrats' },
          { id: 'c', text: 'Effecten notifieras inte alls' },
        ],
        correct: ['a'],
        explanation:
          'Ändringarna gör <code>total</code> inaktuell och effecten notifierad. Innan effecten ' +
          'körs kontrolleras om något den läste fick ett nytt värde. <code>total</code> räknas om ' +
          'till 200 igen, så effecten hoppar över körningen.',
      },
      {
        id: 'untracked',
        type: 'single',
        prompt: 'Vad gör <code>untracked()</code> här?',
        code: `effect(() => {
  const id = userId();
  const theme = untracked(() => settings().theme);
  loadProfile(id, theme);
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
      {
        id: 'await',
        type: 'single',
        prompt: 'Körs effecten om när <code>theme</code> ändras?',
        code: `effect(async () => {
  const user = await fetchUser(userId());
  render(user, theme());
});`,
        options: [
          {
            id: 'a',
            text: 'Nej, <code>theme</code> läses efter <code>await</code> och spåras inte',
          },
          { id: 'b', text: 'Ja, alla signaler i funktionen spåras' },
          { id: 'c', text: 'Ja, men bara om <code>userId</code> också ändras' },
        ],
        correct: ['a'],
        explanation:
          'Bara läsningar som sker synkront, innan första <code>await</code>, spåras. Läs ' +
          '<code>theme()</code> före <code>await</code>.',
      },
    ],
  },
  summary: [
    '<code>effect()</code> är till för sidoeffekter utanför Angulars tillstånd, inte för att ' +
      'synka en signal från en annan.',
    'En effect körs minst en gång, schemaläggs vid ändringar och körs som en del av ändringsdetekteringen, så ' +
      'flera skrivningar ger en körning.',
    'Fick inget av det effecten läste ett nytt värde, körs den inte.',
    '<code>untracked()</code> läser en signal utan att skapa ett beroende. Bara synkrona läsningar ' +
      'spåras.',
    'Använd <code>afterRenderEffect()</code> för arbete med DOM:en efter renderingen.',
  ],
  readMore: [
    {
      title: 'Side effects for non-reactive APIs',
      url: 'https://angular.dev/guide/signals/effect',
      source: 'guide',
      description: 'När effect() passar, när den körs och hur den städas upp.',
    },
    {
      title: 'Signals: Overview',
      url: 'https://angular.dev/guide/signals',
      source: 'guide',
      description: 'Om reaktiva kontexter och untracked().',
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
      title: 'afterRenderEffect',
      url: 'https://angular.dev/api/core/afterRenderEffect',
      source: 'api',
    },
    {
      title: 'Dependent state with linkedSignal',
      url: 'https://angular.dev/guide/signals/linked-signal',
      source: 'guide',
      description: 'För värden som både härleds och kan sättas för hand.',
    },
  ],
};
