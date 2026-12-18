import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om testning: Vitest, TestBed och komponenttester utan zone.js. */
export const lesson: Lesson = {
  id: 'vitest-och-testbed',
  title: 'Vitest och TestBed',
  intro:
    'Nya Angular-projekt testas med Vitest i stället för Karma och Jasmine, och utan zone.js ' +
    'finns inget <code>fakeAsync</code>. Renderingen schemaläggs automatiskt även i testerna, ' +
    'men asynkront, så testet väntar på den med <code>await fixture.whenStable()</code>. ' +
    '<code>TestBed</code> är kvar, men sättet att vänta på renderingen och att sätta inputs ' +
    'har ändrats. Lektionen visar hur ett test för en tjänst och en komponent ser ut i ' +
    'Angular 22.',
  objectives: [
    'Köra och konfigurera Vitest med ng test',
    'Testa en tjänst med TestBed.inject() och ersätta beroenden med vi.fn()',
    'Skapa en komponent, sätta inputs och vänta på renderingen med whenStable()',
    'Simulera användaren med DOM-händelser och kontrollera resultatet i DOM:en',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Vitest som standard',
      paragraphs: [
        '<code>ng test</code> bygger projektet och kör Vitest. Testerna körs i Node med ' +
          '<code>jsdom</code> som låtsad DOM, vilket är snabbt. Är <code>happy-dom</code> ' +
          'installerat används det i stället. Behövs en riktig webbläsare finns ' +
          '<code>--browsers=chromiumHeadless</code>, som kräver paketen ' +
          '<code>@vitest/browser-playwright</code> och <code>playwright</code>.',
        '<code>describe</code>, <code>it</code>, <code>expect</code> och <code>vi</code> ' +
          'finns globalt. <code>vi.fn()</code> ersätter Jasmines <code>createSpy</code>, och ' +
          'matchare som <code>toHaveBeenCalledExactlyOnceWith()</code> finns inbyggda.',
        'Inställningarna ligger under <code>test</code> i <code>angular.json</code>: ' +
          '<code>include</code>, <code>setupFiles</code>, <code>providersFile</code> för ' +
          'providers i alla tester och <code>coverage</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en tjänst med ett beroende',
      files: [
        {
          name: 'kassa.spec.ts',
          language: 'typescript',
          code: `import type { Mocked } from 'vitest';

describe('Kassa', () => {
  const moms: Mocked<Pick<Moms, 'berakna'>> = { berakna: vi.fn() };

  beforeEach(() => {
    moms.berakna.mockReturnValue(25);
    TestBed.configureTestingModule({
      providers: [{ provide: Moms, useValue: moms }],
    });
  });

  afterEach(() => moms.berakna.mockClear());

  it('lägger moms på summan', () => {
    const kassa = TestBed.inject(Kassa);
    expect(kassa.total(100)).toBe(125);
    expect(moms.berakna).toHaveBeenCalledExactlyOnceWith(100);
  });

  it('räknar om totalen när korgen ändras', () => {
    const kassa = TestBed.inject(Kassa);
    kassa.lagg({ pris: 40 });
    kassa.lagg({ pris: 60 });
    expect(kassa.summa()).toBe(100);
  });
});`,
        },
      ],
      notes: [
        {
          lines: '1-4',
          text:
            '<code>Mocked&lt;T&gt;</code> importeras som typ från Vitest och kontrollerar att ' +
            'ersättningens metoder har samma typ som i det riktiga beroendet. ' +
            '<code>Pick</code> väljer bara de metoder testet använder, så klassen får ha fler ' +
            'medlemmar.',
        },
        {
          lines: '8-10',
          text:
            'Ersätt bara det som är långsamt eller oförutsägbart. Utan provider används den ' +
            'riktiga tjänsten.',
        },
        {
          lines: '16',
          text:
            '<code>TestBed.inject()</code> skapar tjänsten i testets injektor, med ' +
            'ersättningarna.',
        },
        {
          lines: '22-25',
          text:
            'Signaler och <code>computed</code> läses direkt. Det är bara effekter som behöver ' +
            '<code>TestBed.tick()</code> för att köras.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en komponent med input och händelse',
      description:
        'Komponenten <code>Rabatt</code> tar en rabattkod som input och räknar pris efter ' +
        'antal i ett fält. Testet följer användaren: skriv i fältet och läs priset.',
      files: [
        {
          name: 'rabatt.spec.ts',
          language: 'typescript',
          code: `describe('Rabatt', () => {
  async function setup(kod: string) {
    TestBed.configureTestingModule({
      providers: [{ provide: Prislista, useValue: { styckpris: () => 100 } }],
    });
    const fixture = TestBed.createComponent(Rabatt);
    fixture.componentRef.setInput('kod', kod);
    await fixture.whenStable();
    return fixture;
  }

  it('ger tio procent med JUL10', async () => {
    const fixture = await setup('JUL10');
    const el: HTMLElement = fixture.nativeElement;
    const antal = el.querySelector('input')!;

    antal.value = '3';
    antal.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(el.querySelector('.pris')!.textContent).toContain('270 kr');
  });
});`,
        },
      ],
      notes: [
        {
          lines: '2',
          text:
            'En <code>setup</code>-funktion med parametrar är ofta tydligare än ' +
            '<code>beforeEach</code> och variabler som delas.',
        },
        {
          lines: '3-5',
          text:
            'Konfigurera före <code>createComponent()</code>. Efteråt är TestBed låst och ' +
            'kastar ett fel.',
        },
        {
          lines: '7',
          text:
            '<code>setInput()</code> sätter en input som om en förälder bundit den. Gör det ' +
            'före första renderingen om inputen är obligatorisk.',
        },
        {
          lines: '8',
          text:
            '<code>createComponent()</code> skapar bara elementen: statiska element finns, men ' +
            '<dfn title="bindning">bindningar</dfn> är tomma och innehåll i <code>@if</code> ' +
            'och <code>@for</code> saknas. <code>whenStable()</code> väntar tills ' +
            '<dfn>ändringsdetektering</dfn> har körts och allt som ' +
            'pågår är klart.',
        },
        {
          lines: '17-18',
          text:
            'Sätt värdet och skicka händelsen som webbläsaren skulle ha skickat. Angular läser ' +
            'inte <code>value</code> förrän händelsen kommer.',
        },
        {
          lines: '19',
          text: 'Vänta igen innan du läser DOM:en. Utan det visar den fortfarande det gamla priset.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Inputs och outputs med bindings',
      description:
        '<code>createComponent()</code> tar samma <code>bindings</code> som dialoger och ' +
        'dynamiska komponenter. Det är ett alternativ till en testvärd-komponent.',
      files: [
        {
          name: 'betyg.spec.ts',
          language: 'typescript',
          code: `it('meddelar valt betyg', async () => {
  const max = signal(5);
  const valda: number[] = [];
  const fixture = TestBed.createComponent(Betyg, {
    bindings: [
      inputBinding('max', max),
      outputBinding<number>('valt', (v) => valda.push(v)),
    ],
  });
  await fixture.whenStable();

  fixture.nativeElement.querySelectorAll('button')[3].click();
  expect(valda).toEqual([4]);

  max.set(3);
  await fixture.whenStable();
  expect(fixture.nativeElement.querySelectorAll('button').length).toBe(3);
});`,
        },
      ],
      notes: [
        {
          lines: '6',
          text:
            'Inputen följer signalen. Ändrar du den uppdateras komponenten, som när en ' +
            'förälder ändrar sitt värde.',
        },
        {
          lines: '7',
          text: 'Outputen samlas i en vanlig array, utan <code>subscribe</code>.',
        },
        {
          lines: '12-13',
          text:
            'Ett klick kör händelsehanteraren direkt. Outputen behöver ingen rendering, så ' +
            'ingen <code>whenStable()</code> behövs före kontrollen.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'detectChanges() och fakeAsync',
      text:
        '<code>fixture.detectChanges()</code> finns kvar, men <code>whenStable()</code> är ' +
        'rekommenderat eftersom det också väntar på det som pågår. <code>fakeAsync</code> ' +
        'kräver zone.js och rekommenderas inte längre. Använd Vitests <dfn>falska timers</dfn>, som i ' +
        'nästa lektion.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Läsa DOM:en innan den har renderats',
      description:
        'Efter <code>createComponent()</code> är bindningarna tomma och innehåll i ' +
        '<code>@if</code> saknas. Testet hittar tomma element och misslyckas, eller ännu ' +
        'värre: går igenom av fel anledning.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `const fixture = TestBed.createComponent(Rubrik);
expect(fixture.nativeElement.textContent).toBe('');`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `const fixture = TestBed.createComponent(Rubrik);
await fixture.whenStable();
expect(fixture.nativeElement.textContent).toContain('Välkommen');`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Sätta inputs på instansen',
      description:
        'En signal-input är skrivskyddad, och en vanlig egenskap ändrad på instansen ' +
        'markerar inte komponenten för rendering. <code>setInput()</code> gör både och.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `fixture.componentInstance.kod = 'JUL10';`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `fixture.componentRef.setInput('kod', 'JUL10');
await fixture.whenStable();`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Testa privata detaljer',
      description:
        'Ett test som läser skyddade fält eller anropar interna metoder går sönder vid varje ' +
        'omskrivning, även när komponenten fungerar. Testa det användaren ser och gör.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `(fixture.componentInstance as any).berakna(3);
expect((fixture.componentInstance as any).pris()).toBe(270);`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `antal.value = '3';
antal.dispatchEvent(new Event('input'));
await fixture.whenStable();
expect(el.querySelector('.pris')!.textContent).toContain('270 kr');`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Vänta med <code>await fixture.whenStable()</code> före varje kontroll av DOM:en.',
      'Sätt inputs med <code>setInput()</code> eller <code>bindings</code>.',
      'Ersätt bara beroenden som är långsamma eller oförutsägbara, med <code>vi.fn()</code>.',
      'Testa genom DOM:en, som användaren, i stället för genom instansens fält.',
      'Lägg gemensamma providers i <code>providersFile</code>.',
    ],
    dont: [
      'Konfigurera TestBed efter <code>createComponent()</code>.',
      'Använda <code>fakeAsync</code> i en <dfn>zonlös</dfn> app.',
      'Använda <code>as any</code> för att nå skyddade fält.',
      'Skriva tester som bara kontrollerar att komponenten kan skapas.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'ordna-testet',
      title: 'Ordna testet',
      instructions:
        'Raderna i testet för <code>Rabatt</code> står i fel ordning. Flytta dem så att testet ' +
        'går igenom, och kör det.',
      component: () => import('./testordning-labb/test-order-lab').then((m) => m.TestOrderLab),
      hints: [
        'Mönstret är konfigurera, skapa, sätt inputs, rendera, agera, rendera, kontrollera.',
        'De två <code>whenStable()</code>-raderna är likadana, så ordningen mellan dem spelar ' +
          'ingen roll.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'rendera',
        type: 'single',
        prompt: 'Vad visar DOM:en direkt efter <code>TestBed.createComponent()</code>?',
        options: [
          { id: 'a', text: 'Den färdiga mallen' },
          { id: 'b', text: 'Inget renderat än, först efter whenStable()' },
          { id: 'c', text: 'Bara element utan bindningar' },
        ],
        correct: ['c'],
        explanation:
          'Elementen skapas direkt, men bindningar och innehåll i <code>@if</code> och ' +
          '<code>@for</code> kommer först med ändringsdetektering. Den väntar, så att du ' +
          'hinner sätta inputs och ändra tillstånd före första ändringsdetekteringen.',
      },
      {
        id: 'input',
        type: 'single',
        prompt: 'Hur sätter du en signal-input i ett test?',
        options: [
          { id: 'a', text: "<code>fixture.componentRef.setInput('kod', 'JUL10')</code>" },
          { id: 'b', text: "<code>fixture.componentInstance.kod.set('JUL10')</code>" },
          { id: 'c', text: "<code>fixture.componentInstance.kod = 'JUL10'</code>" },
        ],
        correct: ['a'],
        explanation:
          'En signal-input har ingen <code>set()</code>. <code>setInput()</code> eller ' +
          '<code>inputBinding()</code> sätter den som en förälder skulle.',
      },
      {
        id: 'handelse',
        type: 'single',
        prompt: 'Du sätter <code>input.value</code> i ett test. Varför ändras inget?',
        options: [
          { id: 'a', text: 'Angular läser värdet först när en input-händelse skickas' },
          { id: 'b', text: 'jsdom stöder inte value' },
          { id: 'c', text: 'Fältet måste ha fokus' },
        ],
        correct: ['a'],
        explanation:
          "Skicka <code>new Event('input')</code> och vänta sedan med " +
          '<code>whenStable()</code>.',
      },
      {
        id: 'konfig',
        type: 'single',
        prompt:
          'Vad händer om du anropar <code>configureTestingModule()</code> efter <code>createComponent()</code>?',
        options: [
          { id: 'a', text: 'Den nya konfigurationen gäller från nästa rendering' },
          { id: 'b', text: 'Testet kastar ett fel' },
          { id: 'c', text: 'Ingenting' },
        ],
        correct: ['b'],
        explanation: '<code>createComponent()</code> låser TestBed för resten av testet.',
      },
      {
        id: 'fake',
        type: 'single',
        prompt: 'Vad ersätter <code>fakeAsync</code> i en zonlös app med Vitest?',
        options: [
          { id: 'a', text: 'Vitests falska timers, <code>vi.useFakeTimers()</code>' },
          { id: 'b', text: '<code>waitForAsync</code>' },
          { id: 'c', text: 'Inget, tid går inte att testa' },
        ],
        correct: ['a'],
        explanation:
          '<code>fakeAsync</code> bygger på zone.js. Vitests timers fungerar utan zone.js.',
      },
    ],
  },
  summary: [
    'Angular 22 testar med Vitest och jsdom (eller happy-dom) via <code>ng test</code>.',
    'Tjänster testas med <code>TestBed.inject()</code> och ersatta beroenden med ' +
      '<code>vi.fn()</code>.',
    'Bindningar och <code>@if</code>-innehåll syns först efter ' +
      '<code>await fixture.whenStable()</code>.',
    'Inputs sätts med <code>setInput()</code> eller <code>bindings</code>, och användaren ' +
      'simuleras med DOM-händelser.',
  ],
  readMore: [
    {
      title: 'Unit testing',
      url: 'https://angular.dev/guide/testing',
      source: 'guide',
      description: 'Vitest, konfiguration och tester i webbläsare.',
    },
    {
      title: 'Basics of testing components',
      url: 'https://angular.dev/guide/testing/components-basics',
      source: 'guide',
    },
    {
      title: 'Component testing scenarios',
      url: 'https://angular.dev/guide/testing/components-scenarios',
      source: 'guide',
    },
    {
      title: 'Testing services',
      url: 'https://angular.dev/guide/testing/services',
      source: 'guide',
    },
  ],
};
