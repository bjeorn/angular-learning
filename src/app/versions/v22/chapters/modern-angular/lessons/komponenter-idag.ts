import { Lesson } from '../../../../../core/models/lesson.model';

/**
 * Första lektionen, för den som redan kan grunderna: hur en komponent skrivs i Angular 22 jämfört
 * med äldre kod. Följer lektionsmallen, se `Lesson` i `lesson.model.ts`.
 */
export const lesson: Lesson = {
  id: 'komponenter-idag',
  title: 'Komponenter i Angular 22',
  intro:
    'Du vet redan vad en komponent, en <dfn>mall</dfn> och en <dfn>tjänst</dfn> är. Den här lektionen handlar om vad som ' +
    'har ändrats: hur samma komponent ser ut i äldre Angular och i Angular 22, och varför ' +
    '<strong>signaler</strong>, <strong>OnPush</strong> och <strong><dfn title="zonlös">zonlösa</dfn> appar</strong> hänger ihop.',
  objectives: [
    'Känna igen äldre mönster (NgModules, konstruktorinjektion, vanliga fält som tillstånd) och skriva om dem',
    'Hålla komponentens tillstånd i signaler och välja mellan set() och update()',
    'Förklara vad som får Angular 22 att uppdatera en vy när OnPush och zonlöst läge är standard',
    'Förklara varför fält som bara mallen använder görs protected',
  ],
  walkthrough: [
    {
      kind: 'callout',
      tone: 'info',
      title: 'Så är lektionerna uppbyggda',
      text:
        'Alla lektioner har samma delar: genomgång, vanliga misstag, best practice, övningar, ' +
        'quiz, sammanfattning och länkar till den officiella dokumentationen. Kursen förutsätter ' +
        'att du kan grunderna i Angular och fokuserar på hur man skriver Angular i dag.',
    },
    {
      kind: 'code',
      title: 'Samma komponent, förr och nu',
      description:
        'En räknare som loggar varje klick via en tjänst. Den vänstra fliken är skriven som i många ' +
        'äldre kodbaser, den högra som i Angular 22. Båda fungerar i en app med zone.js, men bara ' +
        'den nya uppdaterar <dfn title="vy">vyn</dfn> pålitligt i en zonlös app.',
      files: [
        {
          name: 'counter.component.ts (äldre)',
          language: 'typescript',
          code: `import { ChangeDetectionStrategy, Component, NgModule } from '@angular/core';
import { ClickLogger } from './click-logger.service';

@Component({
  selector: 'app-counter',
  template: \`
    <p>Antal klick: {{ count }}</p>
    <button type="button" (click)="increment()">+1</button>
  \`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class CounterComponent {
  count = 0;

  constructor(private logger: ClickLogger) {}

  increment(): void {
    this.count++;
    this.logger.log(this.count);
  }
}

@NgModule({ declarations: [CounterComponent], exports: [CounterComponent] })
export class CounterModule {}`,
        },
        {
          name: 'counter.ts (Angular 22)',
          language: 'typescript',
          code: `import { Component, inject, signal } from '@angular/core';
import { ClickLogger } from './click-logger';

@Component({
  selector: 'app-counter',
  template: \`
    <p>Antal klick: {{ count() }}</p>
    <button type="button" (click)="increment()">+1</button>
  \`,
})
export class Counter {
  private readonly logger = inject(ClickLogger);

  protected readonly count = signal(0);

  protected increment(): void {
    this.count.update((n) => n + 1);
    this.logger.log(this.count());
  }
}`,
        },
      ],
      notes: [
        {
          file: 'counter.component.ts (äldre)',
          lines: '10-11',
          text:
            'Förr var <code>Default</code> standard och OnPush fick anges för hand. Komponenter ' +
            'deklarerades i en <code>NgModule</code>, vilket i dag kräver ' +
            '<code>standalone: false</code>.',
        },
        {
          file: 'counter.component.ts (äldre)',
          lines: '14',
          text:
            'Ett vanligt fält. Angular märker inte själv att det ändras, utan förlitar sig på att ' +
            'zone.js eller en händelse startar <dfn>ändringsdetektering</dfn>.',
        },
        {
          file: 'counter.component.ts (äldre)',
          lines: '16',
          text: 'Konstruktorinjektion. Fungerar fortfarande, men <code>inject()</code> föredras.',
        },
        {
          file: 'counter.ts (Angular 22)',
          lines: '4-10',
          text:
            'Ingen <code>standalone</code>, ingen <code>changeDetection</code> och ingen modul: ' +
            'standalone är standard sedan v19 och <code>OnPush</code> sedan v22. Filen heter ' +
            '<code>counter.ts</code> och klassen <code>Counter</code>, utan suffix, enligt den ' +
            'nuvarande stilguiden.',
        },
        {
          file: 'counter.ts (Angular 22)',
          lines: '12',
          text:
            '<code>inject()</code> i ett fält. Beroendet är <code>private</code> eftersom mallen ' +
            'inte använder det.',
        },
        {
          file: 'counter.ts (Angular 22)',
          lines: '14',
          text:
            'Tillståndet är en signal. Mallen läser den med <code>count()</code>, och Angular vet ' +
            'därmed exakt vilken vy som ska uppdateras när värdet ändras.',
        },
        {
          file: 'counter.ts (Angular 22)',
          lines: '16-19',
          text:
            '<code>update()</code> räknar fram nästa värde från det förra. <code>set()</code> ' +
            'ersätter värdet oavsett vad det var. Fält och metoder som bara mallen använder är ' +
            '<code>protected</code>.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'OnPush och zonlöst läge hänger ihop',
      paragraphs: [
        'Sedan Angular 21 är nya appar <strong>zonlösa</strong>: zone.js laddas inte, och ingenting ' +
          'startar ändringsdetektering bara för att en <code>setTimeout</code>, ett HTTP-svar eller ' +
          'ett promise blev klart. Angular kör i stället ändringsdetektering när något uttryckligen ' +
          'säger att <dfn title="tillstånd">tillståndet</dfn> har ändrats.',
        'Det som räknas är: en signal som en mall läser får ett nytt värde, en input ändras, en ' +
          'händelse i mallen hanteras, eller någon anropar <code>markForCheck()</code> (vilket ' +
          '<code>async</code>-pipen gör). Sedan Angular 22 är <code>OnPush</code> standard, och då ' +
          'kontrolleras en komponent bara när just den har markerats på det sättet. Det gamla ' +
          'standardläget heter nu <code>ChangeDetectionStrategy.Eager</code>.',
        'Slutsatsen är enkel: lägg tillstånd som vyn visar i signaler, så fungerar komponenten ' +
          'oavsett vad som ändrade värdet.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Varför protected?',
      text:
        'Mallen når både <code>protected</code>- och <code>public</code>-fält, men inte ' +
        '<code>private</code>. Med <code>protected</code> syns fältet i mallen men blir inte en del ' +
        'av komponentens publika API, som andra klasser kan använda. Stilguiden rekommenderar det ' +
        'för allt som bara mallen använder.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Ändra ett vanligt fält i asynkron kod',
      description:
        'I en zonlös app startar en <code>setTimeout</code>, en prenumeration eller ett ' +
        '<code>await</code> ingen ändringsdetektering. Vyn visar då det gamla värdet tills något ' +
        'annat råkar uppdatera den. Med en signal markeras vyn när värdet ändras.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export class Clock {
  protected time = new Date();

  constructor() {
    setInterval(() => (this.time = new Date()), 1000);
  }
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export class Clock {
  protected readonly time = signal(new Date());

  constructor() {
    setInterval(() => this.time.set(new Date()), 1000);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ändra ett objekt eller en lista inne i en signal',
      description:
        'En signal jämför med <code>Object.is</code>. Om du ändrar listan på plats är det ' +
        'fortfarande samma lista, så ingen som läser signalen får veta något. Skapa ett nytt ' +
        'värde med <code>update()</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `protected readonly todos = signal<string[]>([]);

protected add(todo: string): void {
  this.todos().push(todo);
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly todos = signal<readonly string[]>([]);

protected add(todo: string): void {
  this.todos.update((list) => [...list, todo]);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma parenteserna i mallen',
      description:
        'En signal är en funktion, och en funktion är alltid sann. Utan parenteser visas ' +
        'innehållet i <code>@if</code> därför alltid, oavsett signalens värde.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@if (isLoggedIn) {
  <app-user-menu />
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@if (isLoggedIn()) {
  <app-user-menu />
}`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Gamla vanor som bara blir brus',
      text:
        '<code>standalone: true</code> och <code>changeDetection: ChangeDetectionStrategy.OnPush</code> ' +
        'är standard i Angular 22 och behöver inte skrivas. Det är inte fel, men gör det svårare ' +
        'att se när en komponent faktiskt avviker från standard.',
    },
  ],
  bestPractice: {
    do: [
      'Lägg tillstånd som vyn visar i <code>signal()</code>',
      'Använd <code>update()</code> när nästa värde beror på det förra och <code>set()</code> ' +
        'när du ersätter värdet',
      'Hämta beroenden med <code>inject()</code>',
      'Gör fält och metoder som bara mallen använder <code>protected</code>, och beroenden ' +
        '<code>private</code>',
      'Behåll standardinställningarna: standalone och <code>OnPush</code>',
    ],
    dont: [
      'Vanliga fält som tillstånd när de ändras i asynkron kod',
      'Ändra listor och objekt på plats inne i en signal',
      'NgModules eller <code>ChangeDetectionStrategy.Eager</code> i ny kod',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'forutsag',
      title: 'Förutsäg räknaren',
      instructions:
        'Räknaren har tre metoder: två använder <code>update()</code> och en använder ' +
        '<code>set()</code>. Räkna ut vad <code>count()</code> visar efter klicken, skriv in ditt ' +
        'svar och kontrollera. Övningen blir klar när förutsägelsen stämmer.',
      component: () =>
        import('./komponenter-idag-ovning/predict-counter').then((m) => m.PredictCounter),
      hints: [
        '<code>update()</code> får det nuvarande värdet och returnerar nästa.',
        '<code>set(0)</code> bryr sig inte om vad värdet var innan: efter Nollställ börjar du om från 0.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'zoneless-falt',
        type: 'single',
        prompt:
          'Appen är zonlös och komponenten använder standardinställningarna. Vad händer i vyn ' +
          'när <code>message</code> ändras?',
        code: `export class Status {
  protected message = 'Laddar...';

  constructor() {
    setTimeout(() => (this.message = 'Klart'), 1000);
  }
}`,
        options: [
          { id: 'a', text: 'Vyn visar "Klart" efter en sekund' },
          {
            id: 'b',
            text: 'Vyn fortsätter visa "Laddar..." tills något annat startar ändringsdetektering',
          },
          { id: 'c', text: 'Angular kastar ett fel eftersom fältet inte är en signal' },
        ],
        correct: ['b'],
        explanation:
          'Utan zone.js startar en <code>setTimeout</code> ingen ändringsdetektering, och ett vanligt ' +
          "fält markerar inte vyn. Med <code>message = signal('Laddar...')</code> och " +
          "<code>set('Klart')</code> hade vyn uppdaterats.",
      },
      {
        id: 'overflodigt',
        type: 'multiple',
        prompt:
          'Vilka rader behöver du <em>inte</em> skriva i <code>@Component</code> i Angular 22?',
        options: [
          { id: 'a', text: '<code>standalone: true</code>' },
          { id: 'b', text: '<code>changeDetection: ChangeDetectionStrategy.OnPush</code>' },
          { id: 'c', text: '<code>imports: [UserCard]</code>, när mallen använder UserCard' },
          { id: 'd', text: "<code>selector: 'app-user-list'</code>" },
        ],
        correct: ['a', 'b'],
        explanation:
          'Standalone är standard sedan v19 och OnPush sedan v22. <code>imports</code> behövs ' +
          'fortfarande för det mallen använder, och väljaren (<code>selector</code>) behövs för att använda komponenten i ' +
          'en mall.',
      },
      {
        id: 'set-update',
        type: 'single',
        prompt: '<code>count</code> är 3. Vad är den efter de här två raderna?',
        code: `this.count.update((n) => n * 2);
this.count.set(5);`,
        options: [
          { id: 'a', text: '5' },
          { id: 'b', text: '6' },
          { id: 'c', text: '10' },
          { id: 'd', text: '11' },
        ],
        correct: ['a'],
        explanation:
          '<code>update()</code> gör 3 till 6, men <code>set(5)</code> ersätter sedan värdet ' +
          'oavsett vad det var.',
      },
      {
        id: 'push',
        type: 'single',
        prompt: "Varför uppdateras inte vyn när du kör <code>this.todos().push('Handla')</code>?",
        options: [
          { id: 'a', text: 'Listan är samma objekt, så signalen ser ingen ändring' },
          { id: 'b', text: 'Signaler kan inte innehålla listor' },
          { id: 'c', text: '<code>push()</code> är inte tillåtet i OnPush-komponenter' },
        ],
        correct: ['a'],
        explanation:
          'Signalen jämför med <code>Object.is</code> och har inte ens fått något nytt värde. ' +
          "Skapa en ny lista: <code>todos.update((l) => [...l, 'Handla'])</code>.",
      },
      {
        id: 'protected',
        type: 'single',
        prompt: 'Varför är <code>count</code> <code>protected</code> i räknaren?',
        options: [
          {
            id: 'a',
            text: 'Mallen når fältet, men det blir inte en del av komponentens publika API',
          },
          { id: 'b', text: 'Annars går det inte att ändra signalen' },
          { id: 'c', text: 'Signaler måste alltid vara <code>protected</code>' },
          { id: 'd', text: 'Mallen kan bara läsa <code>protected</code>-fält' },
        ],
        correct: ['a'],
        explanation:
          'Mallen når både <code>protected</code>- och <code>public</code>-fält men inte ' +
          '<code>private</code>. <code>protected</code> håller fältet utanför det andra klasser ser.',
      },
    ],
  },
  summary: [
    'Komponenter är standalone som standard sedan v19 och använder <code>OnPush</code> sedan v22. ' +
      'Nya appar är zonlösa sedan v21.',
    'Utan zone.js uppdateras vyn när en signal den läser ändras, en input ändras, en händelse ' +
      'hanteras eller <code>markForCheck()</code> anropas.',
    'Lägg därför tillstånd i <code>signal()</code>. <code>update()</code> räknar från det förra ' +
      'värdet, <code>set()</code> ersätter det, och listor och objekt byts ut i stället för att ' +
      'ändras på plats.',
    'Hämta beroenden med <code>inject()</code>. Gör det som bara mallen använder ' +
      '<code>protected</code>.',
  ],
  readMore: [
    {
      title: 'Anatomy of components',
      url: 'https://angular.dev/guide/components',
      source: 'guide',
      description: 'Vad en komponent består av: klass, mall, stilar och imports.',
    },
    {
      title: 'Angular without ZoneJS (Zoneless)',
      url: 'https://angular.dev/guide/zoneless',
      source: 'guide',
      description:
        'Vad som startar ändringsdetektering utan zone.js, och hur du gör kod kompatibel.',
    },
    {
      title: 'Advanced component configuration',
      url: 'https://angular.dev/guide/components/advanced-configuration',
      source: 'guide',
      description: 'ChangeDetectionStrategy och andra inställningar i @Component.',
    },
    {
      title: 'Angular coding style guide',
      url: 'https://angular.dev/style-guide',
      source: 'guide',
      description: 'Filnamn, inject(), protected och andra rekommendationer för ny kod.',
    },
    {
      title: 'Component',
      url: 'https://angular.dev/api/core/Component',
      source: 'api',
      description: 'Alla fält du kan ange i @Component.',
    },
  ],
};
