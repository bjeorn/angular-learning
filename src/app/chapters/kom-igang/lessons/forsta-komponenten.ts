import { Lesson } from '../../../core/models/lesson.model';

/**
 * Kort exempellektion som följer lektionsmallen. Se `Lesson` i `lesson.model.ts` för mallens delar.
 */
export const lesson: Lesson = {
  id: 'forsta-komponenten',
  title: 'Din första komponent',
  intro:
    'En Angular-app byggs av <strong>komponenter</strong>: en TypeScript-klass, en template och ' +
    'stilar. Sedan Angular 19 är alla komponenter <em>standalone</em> som standard.',
  objectives: [
    'Förklara vad @Component-dekoratorn beskriver',
    'Skapa state med signal() och läsa det i en template',
    'Känna igen lektionernas fasta delar, från genomgång till quiz och länkar för vidare läsning',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Vad är en komponent?',
      paragraphs: [
        'En komponent är en klass med dekoratorn <code>@Component</code>. Dekoratorn talar om vilken ' +
          '<em>selector</em> komponenten har, vilken template den renderar och vilka andra komponenter ' +
          'templaten använder (<code>imports</code>).',
        'State som ska synas i templaten lägger man i en <strong>signal</strong>. När signalen ändras vet ' +
          'Angular exakt vilka komponenter som behöver uppdateras.',
      ],
    },
    {
      kind: 'code',
      title: 'En räknare',
      description: 'Klassen och templaten ligger här i samma fil med <code>template</code>.',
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
  \`,
})
export class Counter {
  protected readonly count = signal(0);

  protected increment(): void {
    this.count.update((n) => n + 1);
  }
}`,
        },
      ],
      notes: [
        {
          lines: '3-9',
          text:
            'Ingen <code>changeDetection</code> behövs: sedan Angular 22 är <code>OnPush</code> standard. ' +
            'Komponenten kontrolleras när en signal som mallen läser ändras, när en input ändras eller ' +
            'när ett event i komponenten hanteras.',
        },
        {
          lines: '4',
          text: 'Selectorn är taggen du använder: <code>&lt;app-counter /&gt;</code>.',
        },
        { lines: '6', text: 'En signal läses genom att anropa den: <code>count()</code>.' },
        { lines: '14', text: '<code>update()</code> räknar fram nästa värde från det förra.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Tips',
      text: 'Gör fält som templaten använder <code>protected</code>: de syns i templaten men inte utanför komponenten.',
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>signal()</code> för lokal state',
      'Behåll standardstrategin <code>OnPush</code> (sedan Angular 22)',
      'Håll komponenter små med ett tydligt ansvar',
    ],
    dont: [
      'Affärslogik i templaten',
      '<code>ChangeDetectionStrategy.Eager</code> (det gamla standardläget) i ny kod',
      'NgModules för nya komponenter',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'raknare',
      title: 'Klicka till fem',
      instructions:
        'Här körs räknaren på riktigt. Klicka tills räknaren når 5, så markeras övningen som klar.',
      component: () =>
        import('./forsta-komponenten-ovning/counter-exercise').then((m) => m.CounterExercise),
      hints: ['Varje klick anropar <code>increment()</code>, som ökar signalen med ett.'],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'las-signal',
        type: 'single',
        prompt: 'Hur läser du värdet av signalen <code>count</code> i en template?',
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
    ],
  },
  summary: [
    'En komponent är en klass med <code>@Component</code>, som anger selector, template och ' +
      'vilka andra komponenter templaten använder.',
    'Komponenter är standalone som standard sedan Angular 19.',
    'State som templaten visar läggs i en <code>signal()</code> och läses med ' +
      '<code>count()</code>.',
    'Sedan Angular 22 är <code>OnPush</code> standard: tillsammans med signaler uppdateras bara ' +
      'de komponenter som läser en ändrad signal.',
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
      description: 'Guiden om vad en komponent består av: klass, template, stilar och imports.',
    },
    {
      title: 'Component selectors',
      url: 'https://angular.dev/guide/components/selectors',
      source: 'guide',
      description: 'Vilka selectors som stöds och hur du namnger dem.',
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
