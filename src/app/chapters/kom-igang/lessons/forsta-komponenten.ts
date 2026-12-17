import { Lesson } from '../../../core/models/lesson.model';

/**
 * Första lektionen: en standalone-komponent med en signal. Följer lektionsmallen, se `Lesson` i
 * `lesson.model.ts`.
 */
export const lesson: Lesson = {
  id: 'forsta-komponenten',
  title: 'Din första komponent',
  intro:
    'En Angular-app byggs av <strong>komponenter</strong>. En komponent är en TypeScript-klass ' +
    'plus en <em>mall</em> (HTML som visar komponentens data) och stilar. Här bygger du en räknare ' +
    'och ser hur klassen, mallen och tillståndet hänger ihop.',
  objectives: [
    'Förklara vad @Component-dekoratorn beskriver och vad standalone innebär',
    'Skapa tillstånd med signal() och läsa det i mallen',
    'Välja mellan set() och update() när en signal ska ändras',
    'Förklara varför fält som mallen använder görs protected',
  ],
  walkthrough: [
    {
      kind: 'callout',
      tone: 'info',
      title: 'Så är lektionerna uppbyggda',
      text:
        'Alla lektioner har samma delar: genomgång, vanliga misstag, best practice, övningar, ' +
        'quiz, sammanfattning och länkar till den officiella dokumentationen. Använd ' +
        'innehållsförteckningen överst för att hoppa mellan dem.',
    },
    {
      kind: 'explanation',
      title: 'Vad är en komponent?',
      paragraphs: [
        'En komponent är en klass med dekoratorn <code>@Component</code>. Dekoratorn talar om vilken ' +
          '<em>selector</em> komponenten har (taggen du skriver i HTML), vilken mall den renderar och ' +
          'vilka andra komponenter mallen använder (<code>imports</code>).',
        'Tillstånd som ska synas i mallen lägger man i en <strong>signal</strong>: ett värde som ' +
          'talar om när det ändras. Signaler har ett eget kapitel; här räcker det att veta att du ' +
          'läser värdet genom att anropa signalen, <code>count()</code>.',
      ],
    },
    {
      kind: 'explanation',
      title: 'Standalone och NgModules',
      paragraphs: [
        'I äldre Angular-kod måste varje komponent deklareras i en <code>NgModule</code>, en klass ' +
          'med <code>@NgModule</code> som samlade komponenter och deras beroenden. Det är därför du ' +
          'ser filer som <code>app.module.ts</code> i gamla exempel.',
        'En <strong>standalone</strong>-komponent behöver ingen modul: den anger själv vad den ' +
          'använder i <code>imports</code>. Sedan Angular 19 är alla komponenter standalone som ' +
          'standard, så du behöver inte skriva <code>standalone: true</code>. Ny kod ska inte använda ' +
          'NgModules.',
      ],
    },
    {
      kind: 'code',
      title: 'En räknare',
      description:
        'Klassen och mallen ligger här i samma fil: mallen står i <code>template</code>. Större ' +
        'mallar läggs ofta i en egen HTML-fil med <code>templateUrl</code>.',
      files: [
        {
          name: 'counter.ts',
          language: 'typescript',
          code: `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: \`
    <p>Antal klick: {{ count() }}</p>
    <button type="button" (click)="increment()">+1</button>
    <button type="button" (click)="reset()">Nollställ</button>
  \`,
})
export class Counter {
  protected readonly count = signal(0);

  protected increment(): void {
    this.count.update((n) => n + 1);
  }

  protected reset(): void {
    this.count.set(0);
  }
}`,
        },
      ],
      notes: [
        {
          lines: '3-10',
          text:
            'Dekoratorn beskriver komponenten. Här finns ingen <code>imports</code>, eftersom mallen ' +
            'bara använder vanliga HTML-element.',
        },
        {
          lines: '4',
          text: 'Selectorn är taggen du använder: <code>&lt;app-counter /&gt;</code>.',
        },
        {
          lines: '6',
          text:
            '<code>{{ }}</code> skriver ut ett värde i mallen. Signalen läses genom att anropa ' +
            'den: <code>count()</code>.',
        },
        {
          lines: '7-8',
          text: '<code>(click)</code> anropar en metod i klassen när knappen klickas.',
        },
        {
          lines: '12',
          text:
            '<code>signal(0)</code> skapar en signal med startvärdet 0. Fältet är ' +
            '<code>protected</code> så att mallen når det, men inte kod utanför komponenten.',
        },
        {
          lines: '14-16',
          text:
            '<code>update()</code> räknar fram nästa värde från det förra. Använd den när det nya ' +
            'värdet beror på det gamla.',
        },
        {
          lines: '18-20',
          text: '<code>set()</code> ersätter värdet direkt, oavsett vad det var innan.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Mer om mallar senare',
      text:
        'Här räcker det att <code>{{ }}</code> skriver ut ett värde och att <code>(click)</code> ' +
        'reagerar på ett klick. Bindningar, <code>@if</code>, <code>@for</code> och resten av ' +
        'mallsyntaxen går kapitlet <strong>Mallar och kontrollflöde</strong> igenom.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Varför protected?',
      text:
        'Mallen räknas som en del av komponenten och når både <code>protected</code>- och ' +
        '<code>public</code>-fält, men inte <code>private</code>. Med <code>protected</code> syns ' +
        'fältet i mallen men inte för andra klasser som använder komponenten. Det som är ' +
        '<code>public</code> blir en del av komponentens API.',
    },
    {
      kind: 'explanation',
      title: 'Change detection och OnPush',
      paragraphs: [
        '<strong>Change detection</strong> är hur Angular håller sidan i synk med tillståndet: ' +
          'Angular går igenom komponenternas mallar och uppdaterar de delar av DOM:en vars värden ' +
          'har ändrats.',
        'Sedan Angular 22 är strategin <code>OnPush</code> standard. Då kontrolleras en komponent ' +
          'bara när något talar om att den kan ha ändrats: en signal som mallen läser får ett nytt ' +
          'värde, en input ändras, eller ett event i komponenten hanteras. Därför behöver räknaren ' +
          'ingen <code>changeDetection</code>-rad: klicket och signalen räcker.',
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>signal()</code> för komponentens tillstånd',
      'Gör fält och metoder som bara mallen använder <code>protected</code>',
      'Använd <code>update()</code> när nästa värde beror på det förra, och <code>set()</code> ' +
        'när du ersätter värdet',
      'Behåll standardstrategin <code>OnPush</code>',
      'Håll komponenter små med ett tydligt ansvar',
    ],
    dont: [
      'Affärslogik i mallen',
      '<code>ChangeDetectionStrategy.Eager</code> (det gamla standardläget) i ny kod',
      'NgModules för nya komponenter',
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
        import('./forsta-komponenten-ovning/predict-counter').then((m) => m.PredictCounter),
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
        id: 'las-signal',
        type: 'single',
        prompt: 'Hur läser du värdet av signalen <code>count</code> i mallen?',
        options: [
          { id: 'a', text: '<code>{{ count }}</code>' },
          { id: 'b', text: '<code>{{ count() }}</code>' },
          { id: 'c', text: '<code>{{ count.value }}</code>' },
        ],
        correct: ['b'],
        explanation: 'En signal är en funktion. Man läser värdet genom att anropa den.',
      },
      {
        id: 'dekorator',
        type: 'multiple',
        prompt: 'Vad kan anges i <code>@Component</code>?',
        options: [
          { id: 'a', text: '<code>selector</code>' },
          { id: 'b', text: '<code>imports</code>' },
          { id: 'c', text: '<code>providedIn</code>' },
          { id: 'd', text: '<code>changeDetection</code>' },
        ],
        correct: ['a', 'b', 'd'],
        explanation:
          '<code>providedIn</code> hör till <code>@Injectable</code>, inte till komponenter.',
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
      {
        id: 'standalone',
        type: 'single',
        prompt: 'Vad behöver du för att använda en annan komponent i din komponents mall?',
        options: [
          { id: 'a', text: 'Lägga den i <code>imports</code> i <code>@Component</code>' },
          { id: 'b', text: 'Deklarera båda komponenterna i samma <code>NgModule</code>' },
          { id: 'c', text: 'Skriva <code>standalone: true</code> i båda komponenterna' },
        ],
        correct: ['a'],
        explanation:
          'Standalone-komponenter anger själva vad de använder i <code>imports</code>. ' +
          'NgModules behövs inte, och <code>standalone: true</code> är standard sedan Angular 19.',
      },
    ],
  },
  summary: [
    'En komponent är en klass med <code>@Component</code>, som anger selector, mall och ' +
      'vilka andra komponenter mallen använder.',
    'Komponenter är standalone som standard sedan Angular 19. NgModules behövs inte i ny kod.',
    'Tillstånd som mallen visar läggs i en <code>signal()</code> och läses med ' +
      '<code>count()</code>. <code>update()</code> räknar från det förra värdet, <code>set()</code> ' +
      'ersätter det.',
    'Fält som bara mallen använder görs <code>protected</code>.',
    'Sedan Angular 22 är <code>OnPush</code> standard: en komponent kontrolleras när en signal den ' +
      'läser ändras, när en input ändras eller när ett event i den hanteras.',
  ],
  readMore: [
    {
      title: 'Composition with components',
      url: 'https://angular.dev/essentials/components',
      source: 'guide',
      description: 'Kort introduktion till komponenter i Angular Essentials.',
    },
    {
      title: 'Anatomy of components',
      url: 'https://angular.dev/guide/components',
      source: 'guide',
      description: 'Guiden om vad en komponent består av: klass, mall, stilar och imports.',
    },
    {
      title: 'Component selectors',
      url: 'https://angular.dev/guide/components/selectors',
      source: 'guide',
      description: 'Vilka selectors som stöds och hur du namnger dem.',
    },
    {
      title: 'Advanced component configuration',
      url: 'https://angular.dev/guide/components/advanced-configuration',
      source: 'guide',
      description: 'Om ChangeDetectionStrategy och andra inställningar i @Component.',
    },
    {
      title: 'Component',
      url: 'https://angular.dev/api/core/Component',
      source: 'api',
      description: 'Alla fält du kan ange i @Component.',
    },
    {
      title: 'Learn Angular',
      url: 'https://angular.dev/tutorials/learn-angular',
      source: 'tutorial',
      description: 'Den officiella interaktiva tutorialen, steg för steg i webbläsaren.',
    },
  ],
};
