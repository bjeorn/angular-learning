import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om testning: komponentharnesses, routing och vad som är värt att testa. */
export const lesson: Lesson = {
  id: 'harnesses-och-routing',
  title: 'Harnesses, routing och vad du ska testa',
  intro:
    'Ett test som letar efter Materials CSS-klasser går sönder vid nästa uppdatering, och ett ' +
    'test som läser komponentens fält går sönder vid nästa omskrivning. Harnesses och ' +
    '<code>RouterTestingHarness</code> låter testet arbeta med komponenter och routes som ' +
    'användaren gör. Lektionen visar hur, och hur du väljer vad som är värt ett test.',
  objectives: [
    'Använda Materials harnesses för fält, knappar och dialoger',
    'Skriva en enkel harness för en egen komponent',
    'Testa routes, parametrar och guards med RouterTestingHarness',
    'Välja vad som testas med enhetstester och vad som inte behöver testas',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Vad en harness är',
      paragraphs: [
        'En harness är en klass med metoder som <code>click()</code>, <code>setValue()</code> ' +
          'och <code>isDisabled()</code>. Den vet hur komponentens DOM ser ut, så att testet ' +
          'inte behöver veta det. När Material ändrar sin DOM uppdateras harnessen i samma ' +
          'version.',
        'Harnesses hämtas med en loader från <code>TestbedHarnessEnvironment</code>. Alla ' +
          'metoder är asynkrona och väntar själva på att Angular har renderat, så du behöver ' +
          'inte anropa <code>whenStable()</code> mellan dem.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: ett formulär med Materials harnesses',
      files: [
        {
          name: 'profil.spec.ts',
          language: 'typescript',
          code: `describe('Profil', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Profil);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const epost = await loader.getHarness(MatFormFieldHarness.with({ floatingLabelText: 'E-post' }));
    const spara = await loader.getHarness(MatButtonHarness.with({ text: 'Spara' }));
    return { fixture, loader, epost, spara };
  }

  it('visar fel för en ogiltig adress', async () => {
    const { epost } = await setup();
    const falt = (await epost.getControl(MatInputHarness))!;

    await falt.setValue('ada@');
    await falt.blur();

    expect(await epost.getTextErrors()).toEqual(['Det ser inte ut som en e-postadress']);
  });

  it('kan inte sparas tomt', async () => {
    const { spara } = await setup();
    expect(await spara.isDisabled()).toBe(true);
  });
});`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            'Loadern söker inom komponentens element. Den ersätter <code>querySelector</code> ' +
            'för Material-komponenter.',
        },
        {
          lines: '5-6',
          text:
            '<code>with()</code> filtrerar på det användaren ser: etiketten och texten. ' +
            'Ordningen i DOM:en spelar ingen roll.',
        },
        {
          lines: '12',
          text: 'Fältets harness ger harnessen för kontrollen inuti, här <code>matInput</code>.',
        },
        {
          lines: '14-15',
          text:
            '<code>setValue()</code> skriver och skickar händelserna, <code>blur()</code> ' +
            'markerar fältet som <dfn title="rörd">rört</dfn>. Fungerar lika med Signal Forms ' +
            'och reactive forms.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Dialoger och egna harnesses',
      description:
        'En dialog läggs i <code>body</code>, utanför komponenten. Den hittas med ' +
        '<code>documentRootLoader()</code>.',
      files: [
        {
          name: 'uppgift.spec.ts',
          language: 'typescript',
          code: `it('tar bort efter bekräftelse', async () => {
  const api = { taBort: vi.fn() };
  TestBed.configureTestingModule({ providers: [{ provide: UppgiftApi, useValue: api }] });
  const fixture = TestBed.createComponent(UppgiftRad);
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const body = TestbedHarnessEnvironment.documentRootLoader(fixture);

  await (await loader.getHarness(MatButtonHarness.with({ text: 'Ta bort' }))).click();

  const dialog = await body.getHarness(MatDialogHarness);
  expect(await dialog.getTitleText()).toContain('Ta bort');
  await (await dialog.getHarness(MatButtonHarness.with({ text: 'Ta bort' }))).click();

  expect(api.taBort).toHaveBeenCalledOnce();
});`,
        },
        {
          name: 'betyg.harness.ts',
          language: 'typescript',
          code: `export class BetygHarness extends ComponentHarness {
  static hostSelector = 'app-betyg';

  private readonly stjarnor = this.locatorForAll('button');

  async valj(betyg: number): Promise<void> {
    const knappar = await this.stjarnor();
    await knappar[betyg - 1].click();
  }

  async max(): Promise<number> {
    return (await this.stjarnor()).length;
  }
}`,
        },
      ],
      notes: [
        {
          lines: '6',
          text:
            'Allt som öppnas i ett overlay, som dialoger, menyer och snackbars, hittas från ' +
            'dokumentets rot.',
        },
        {
          lines: '12',
          text:
            'En dialogs harness kan hämta harnesses inuti dialogen, så rätt Ta bort-knapp ' +
            'används.',
        },
        {
          file: 'betyg.harness.ts',
          lines: '2',
          text:
            'Elementet som harnessen hör till, samma som komponentens ' +
            '<dfn title="väljare">väljare</dfn>. Som rot i ett test hittas komponenten inte ' +
            'så: <code>TestBed.createComponent()</code> ger den en <code>&lt;div&gt;</code> ' +
            'som <dfn>värdelement</dfn> om inte <code>inferTagName</code> är satt, och ' +
            'loadern letar bara inuti fixturens element. Testar du <code>Betyg</code> själv, ' +
            'hämta harnessen med ' +
            '<code>TestbedHarnessEnvironment.harnessForFixture(fixture, BetygHarness)</code>.',
        },
        {
          file: 'betyg.harness.ts',
          lines: '4',
          text:
            'En <dfn>lokator</dfn> är en funktion som <code>locatorFor()</code> eller ' +
            '<code>locatorForAll()</code> skapar. Varje anrop letar upp elementen eller ' +
            'harnesses inom komponenten på nytt. DOM-detaljerna finns bara här, och testerna ' +
            'använder <code>valj()</code> och <code>max()</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Routing med RouterTestingHarness',
      description:
        'Routes, parametrar och guards testas med den riktiga routern. Harnessen navigerar och ' +
        'renderar komponenten som visas.',
      files: [
        {
          name: 'routes.spec.ts',
          language: 'typescript',
          code: `describe('routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  it('visar produkten för id:t i URL:en', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/produkter/7', ProduktSida);
    expect(harness.routeNativeElement!.textContent).toContain('Produkt 7');
  });

  it('skickar en utloggad användare till inloggningen', async () => {
    TestBed.inject(Auth).loggaUt();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/konto');
    expect(TestBed.inject(Router).url).toBe('/logga-in?tillbaka=%2Fkonto');
  });
});`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            'Appens riktiga routes och routerinställningar. Då testas samma konfiguration som körs i ' +
            'produktion.',
        },
        {
          lines: '10',
          text:
            'Med en komponenttyp kontrollerar harnessen att just den komponenten visas, och ' +
            'returnerar instansen.',
        },
        {
          lines: '15-18',
          text:
            'Guarden körs på riktigt. Kontrollera URL:en efter <dfn title="omdirigering">omdirigeringen</dfn> i stället för att ' +
            'anropa guarden som en funktion.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Vad är värt ett test?',
      paragraphs: [
        'Testa logik i tjänster och rena funktioner direkt: beräkningar, regler och ' +
          'tillståndsövergångar. De testerna är snabba och säger exakt vad som är fel.',
        'Testa komponenter genom det användaren gör och ser: fyll i, klicka, läs texten. ' +
          'Testa inte att Angular fungerar, till exempel att en input binds eller att ' +
          '<code>@if</code> döljer något utan logik bakom.',
        'Ett fåtal end-to-end-tester i en riktig webbläsare täcker det viktigaste flödet ' +
          'genom hela appen. <code>ng test --coverage</code> visar vad som inte körs alls, men ' +
          'hög täckning betyder inte att rätt saker kontrolleras.',
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Leta efter Materials CSS-klasser',
      description:
        'Klasserna är interna och byter namn mellan versioner. Testet går sönder utan att ' +
        'appen har ändrats.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `const fel = el.querySelector('.mat-mdc-form-field-error')!.textContent;`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `const fel = await epost.getTextErrors();`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma await på en harness',
      description:
        'Alla harnessmetoder returnerar löften. Utan <code>await</code> jämförs ett ' +
        '<code>Promise</code>, och ordningen mellan klick och kontroll blir fel.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `spara.click();
expect(spara.isDisabled()).toBeTruthy(); // ett Promise är alltid truthy`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `await spara.click();
expect(await spara.isDisabled()).toBe(true);`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Leta efter en dialog med komponentens loader',
      description:
        'Dialogen ligger i ett overlay i <code>body</code>, inte i komponenten. ' +
        '<code>getHarness()</code> hittar den inte och kastar ett fel.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `const dialog = await loader.getHarness(MatDialogHarness);`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `const body = TestbedHarnessEnvironment.documentRootLoader(fixture);
const dialog = await body.getHarness(MatDialogHarness);`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd Materials harnesses för alla Material-komponenter i tester.',
      'Välj harnesses med <code>with()</code> på etikett och text.',
      'Skriv en harness för egna komponenter som används i många tester.',
      'Testa routes och guards med <code>RouterTestingHarness</code> och appens routes.',
      'Lägg logik i tjänster och funktioner, där den är lätt att testa.',
    ],
    dont: [
      'Använda <code>.mdc-</code>- eller <code>.mat-mdc-</code>-klasser i tester.',
      'Välja element på index när det finns en text att välja på.',
      'Testa att Angular binder inputs eller visar <code>@if</code>.',
      'Jaga täckningsgrad i stället för att testa viktiga flöden.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'tal-uppdateringen',
      title: 'Tester som tål en uppdatering',
      instructions:
        'Tre tester ska klicka, läsa ett fel och kontrollera en knapp. Välj hur varje test ' +
        'hittar det, och slå sedan på en tänkt uppdatering av Material. I den har formuläret ' +
        'också fått en Avbryt-knapp före Spara och ett namnfält med eget felmeddelande före ' +
        'e-post. Få alla tre att hålla.',
      component: () => import('./selektor-labb/selector-lab').then((m) => m.SelectorLab),
      hints: [
        'Före ändringen går alla val igenom. Det är därför sköra tester är lömska.',
        'Ett test som går igenom men läser komponentens fält kontrollerar inte mallen.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'varfor',
        type: 'single',
        prompt: 'Varför är Materials harnesses bättre än <code>querySelector</code> i tester?',
        options: [
          { id: 'a', text: 'De är ett publikt API som följer med när komponentens DOM ändras' },
          { id: 'b', text: 'De är snabbare' },
          { id: 'c', text: 'De fungerar utan TestBed' },
        ],
        correct: ['a'],
        explanation:
          'Materials DOM och klasser är interna. Harnessen uppdateras i samma version som ' +
          'komponenten.',
      },
      {
        id: 'overlay',
        type: 'single',
        prompt: 'Hur hittar du en öppen dialog i ett test?',
        options: [
          { id: 'a', text: '<code>TestbedHarnessEnvironment.documentRootLoader(fixture)</code>' },
          { id: 'b', text: '<code>TestbedHarnessEnvironment.loader(fixture)</code>' },
          {
            id: 'c',
            text: "<code>fixture.nativeElement.querySelector('mat-dialog-container')</code>",
          },
        ],
        correct: ['a'],
        explanation: 'Dialogen ligger i <code>body</code>, utanför komponentens element.',
      },
      {
        id: 'await',
        type: 'single',
        prompt: 'Vad är fel med <code>expect(knapp.isDisabled()).toBeTruthy()</code>?',
        options: [
          { id: 'a', text: 'Det jämför ett Promise, som alltid är truthy' },
          { id: 'b', text: 'isDisabled() finns inte' },
          { id: 'c', text: 'Inget' },
        ],
        correct: ['a'],
        explanation: 'Skriv <code>expect(await knapp.isDisabled()).toBe(true)</code>.',
      },
      {
        id: 'guard',
        type: 'single',
        prompt:
          'Vilket test visar att en utloggad användare faktiskt hamnar på inloggningen, så ' +
          'som användaren upplever det?',
        options: [
          {
            id: 'a',
            text: 'Navigera med <code>RouterTestingHarness</code> och kontrollera URL:en',
          },
          { id: 'b', text: 'Anropa guarden och kontrollera att den returnerar false' },
          { id: 'c', text: 'Det går bara att testa end-to-end' },
        ],
        correct: ['a'],
        explanation:
          'Då körs guarden med den riktiga routern, och testet visar vad användaren hamnar på. ' +
          'Att anropa guarden direkt är ett giltigt enhetstest av dess logik, men visar inte ' +
          'att den är kopplad till rätt route.',
      },
      {
        id: 'varde',
        type: 'multiple',
        prompt: 'Vilka tester ger mest värde?',
        options: [
          { id: 'a', text: 'Att rabatten räknas rätt för olika koder' },
          { id: 'b', text: 'Att felet visas när e-postadressen är ogiltig' },
          { id: 'c', text: 'Att en input binds till komponenten' },
        ],
        correct: ['a', 'b'],
        explanation: 'Testa din logik och det användaren ser. Att inputs binds är Angulars ansvar.',
      },
    ],
  },
  summary: [
    'Harnesses är Materials API för tester. Hämta dem med en loader och filtrera med ' +
      '<code>with()</code>.',
    'Overlays som dialoger hittas med <code>documentRootLoader()</code>.',
    'Egna komponenter kan få en harness med <code>ComponentHarness</code> och lokatorer.',
    '<code>RouterTestingHarness</code> testar routes, parametrar och guards med den riktiga ' +
      'routern.',
    'Testa logik direkt och komponenter genom det användaren gör och ser.',
  ],
  readMore: [
    {
      title: 'Using component harnesses in tests',
      url: 'https://angular.dev/guide/testing/using-component-harnesses',
      source: 'guide',
    },
    {
      title: 'Creating harnesses for your components',
      url: 'https://angular.dev/guide/testing/creating-component-harnesses',
      source: 'guide',
    },
    {
      title: 'Testing routing and navigation',
      url: 'https://angular.dev/guide/routing/testing',
      source: 'guide',
    },
    {
      title: 'Form field testing',
      url: 'https://material.angular.dev/components/form-field/api',
      source: 'material',
    },
  ],
};
