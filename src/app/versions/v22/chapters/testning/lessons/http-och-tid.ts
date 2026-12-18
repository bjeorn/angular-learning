import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om testning: HttpTestingController, resurser och falska timers. */
export const lesson: Lesson = {
  id: 'http-och-tid',
  title: 'Testa HTTP, resurser och tid',
  intro:
    'Kod som pratar med en server eller väntar på tid är den svåraste att testa och den som ' +
    'oftast går sönder. Angular har en testbackend som fångar anropen, och Vitest har ' +
    '<dfn>falska timers</dfn> som flyttar klockan. Lektionen visar hur du testar tjänster, interceptors och ' +
    'komponenter med <code>httpResource()</code>, och var testerna brukar fastna.',
  objectives: [
    'Fånga och besvara anrop med HttpTestingController',
    'Testa fel från servern och nätverket',
    'Testa en komponent med httpResource() utan att testet hänger',
    'Styra tid med Vitests falska timers',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Exempel: en tjänst mot testbackenden',
      files: [
        {
          name: 'produkt-api.spec.ts',
          language: 'typescript',
          code: `describe('ProduktApi', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('söker med parametrar', async () => {
    const svar = firstValueFrom(TestBed.inject(ProduktApi).sok('lampa', 2));

    const req = http.expectOne('/api/produkter?q=lampa&sida=2');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: '1', namn: 'Lampa' }]);

    expect(await svar).toEqual([{ id: '1', namn: 'Lampa' }]);
  });

  it('ger HttpErrorResponse vid serverfel', async () => {
    const svar = firstValueFrom(TestBed.inject(ProduktApi).hamta('9'));
    http.expectOne('/api/produkter/9').flush('Finns inte', { status: 404, statusText: 'Not Found' });
    await expect(svar).rejects.toMatchObject({ status: 404 });
  });
});`,
        },
      ],
      notes: [
        {
          lines: '5',
          text:
            '<code>provideHttpClientTesting()</code> byter nätverket mot en testbackend. ' +
            '<code>HttpClient</code> finns redan i testmiljön.',
        },
        {
          lines: '9',
          text:
            '<code>verify()</code> misslyckas om något anrop inte har besvarats, eller om koden ' +
            'gjort anrop som testet inte väntade sig.',
        },
        {
          lines: '12',
          text:
            '<code>firstValueFrom()</code> prenumererar, så anropet skickas. Spara löftet och ' +
            'vänta på det efter <code>flush()</code>.',
        },
        {
          lines: '14',
          text: 'URL:en jämförs med frågesträngen. <code>expectOne()</code> kräver exakt ett anrop.',
        },
        {
          lines: '23-24',
          text:
            '<code>flush()</code> med status ger ett serverfel. Nätverksfel med status 0 får du ' +
            "med <code>req.error(new ProgressEvent('error'))</code>.",
        },
      ],
    },
    {
      kind: 'code',
      title: 'Interceptors',
      description:
        'En interceptor testas genom att göra ett anrop och titta på det som når ' +
        'testbackenden.',
      files: [
        {
          name: 'auth.interceptor.spec.ts',
          language: 'typescript',
          code: `beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      { provide: Auth, useValue: { token: () => 'abc' } },
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
    ],
  });
});

it('lägger till token för det egna API:et', () => {
  TestBed.inject(HttpClient).get('/api/profil').subscribe();
  const req = TestBed.inject(HttpTestingController).expectOne('/api/profil');
  expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
});`,
        },
      ],
      notes: [
        {
          lines: '5-6',
          text:
            '<code>provideHttpClient()</code> måste stå före <code>provideHttpClientTesting()</code>, ' +
            'annars skriver den över testbackenden.',
        },
        {
          lines: '12',
          text: 'Anropet besvaras aldrig, så testet ser bara vad interceptorn skickade vidare.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Komponenter med httpResource()',
      description:
        'En resurs startar sitt anrop när Angular kör sina effekter, inte när komponenten ' +
        'skapas. Medan resursen laddar räknas den som <dfn>väntande arbete</dfn>, så ' +
        '<code>whenStable()</code> väntar tills anropet har besvarats. Ett vanligt ' +
        '<code>HttpClient</code>-anrop mot testbackenden räknas däremot inte.',
      files: [
        {
          name: 'produkt.spec.ts',
          language: 'typescript',
          code: `it('visar produkten', async () => {
  TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
  const http = TestBed.inject(HttpTestingController);
  const fixture = TestBed.createComponent(ProduktSida);
  fixture.componentRef.setInput('id', '7');

  TestBed.tick();
  http.expectOne('/api/produkter/7').flush({ id: '7', namn: 'Lampa' });
  await fixture.whenStable();

  expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Lampa');
});

it('visar ett fel', async () => {
  // ... samma början
  TestBed.tick();
  http.expectOne('/api/produkter/7').flush(null, { status: 500, statusText: 'Fel' });
  await fixture.whenStable();

  expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
});`,
        },
      ],
      notes: [
        {
          lines: '7',
          text:
            '<code>TestBed.tick()</code> kör <dfn>ändringsdetektering</dfn> och effekter, så att resursen ' +
            'skickar sitt anrop. Före det finns inget att hitta.',
        },
        {
          lines: '8-9',
          text:
            'Besvara först och vänta sedan. Väntar du före <code>flush()</code> hänger testet, ' +
            'eftersom resursen räknas som väntande arbete medan den laddar.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Falska timers',
      description:
        'En sökning med <code>debounced()</code> (experimentell i Angular 22), ett ' +
        '<dfn>omförsök</dfn> med växande väntetid eller en ' +
        'notis som försvinner efter fem sekunder ska inte göra testet långsamt. Vitest ' +
        'flyttar klockan åt dig.',
      files: [
        {
          name: 'sok.spec.ts',
          language: 'typescript',
          code: `beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('söker först när användaren slutat skriva', async () => {
  TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(Sok);
  const http = TestBed.inject(HttpTestingController);
  await vi.runAllTimersAsync();

  const falt = fixture.nativeElement.querySelector('input');
  for (const q of ['l', 'la', 'lam']) {
    falt.value = q;
    falt.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(100);
  }
  http.expectNone(() => true);

  await vi.advanceTimersByTimeAsync(300);
  http.expectOne('/api/produkter?q=lam').flush([]);
  await vi.runAllTimersAsync();
});`,
        },
      ],
      notes: [
        {
          lines: '1-2',
          text: 'Återställ alltid de riktiga timrarna, annars påverkas nästa test.',
        },
        {
          lines: '8',
          text:
            'Renderingen schemaläggs med en timer, så med falska timers flyttar du klockan i ' +
            'stället för att anropa <code>whenStable()</code>.',
        },
        {
          lines: '14',
          text:
            'Hundra millisekunder mellan tangenttrycken, kortare än väntetiden i ' +
            '<code>debounced()</code>. Funktionen är experimentell och kan ändras.',
        },
        {
          lines: '16',
          text:
            '<code>expectNone(() =&gt; true)</code> bekräftar att inget anrop alls har gjorts ' +
            'medan användaren skriver. Det förutsätter att <code>Sok</code> inte gör ett första ' +
            'anrop med tom söksträng när den skapas. Gör den det, besvara det anropet med ' +
            '<code>expectOne()</code> före loopen.',
        },
        {
          lines: '18-19',
          text: 'När väntetiden har gått skickas ett enda anrop, för det sista sökordet.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'whenStable() före flush()',
      description:
        'En <code>httpResource()</code> som laddar är väntande arbete. ' +
        '<code>whenStable()</code> väntar på den, och testet når sin <dfn>tidsgräns</dfn> utan ' +
        'ett tydligt fel. Ett vanligt <code>HttpClient</code>-anrop mot testbackenden hindrar däremot inte ' +
        '<code>whenStable()</code>.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `await fixture.whenStable(); // hänger
http.expectOne('/api/produkter/7').flush(produkt);`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `TestBed.tick();
http.expectOne('/api/produkter/7').flush(produkt);
await fixture.whenStable();`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma verify()',
      description:
        'Utan <code>verify()</code> märks inte ett anrop för mycket, till exempel en resurs ' +
        'som hämtar två gånger för att parametrarna ändras i onödan.',
      files: [
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `afterEach(() => TestBed.inject(HttpTestingController).verify());`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ersätta HttpClient med en egen låtsasklient',
      description:
        'En egen ersättning för <code>HttpClient</code> hoppar över interceptors, ' +
        'parametrar och felhantering, och testar därför mindre än det verkar.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `providers: [{ provide: HttpClient, useValue: { get: () => of(produkt) } }]`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `providers: [provideHttpClientTesting()]`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>provideHttpClientTesting()</code> och <code>HttpTestingController</code>.',
      'Kör <code>verify()</code> i <code>afterEach</code>.',
      'Testa både lyckade svar, serverfel och nätverksfel.',
      'Använd <code>TestBed.tick()</code> innan du letar efter en resurs anrop.',
      'Återställ timrarna med <code>vi.useRealTimers()</code> efter varje test.',
    ],
    dont: [
      'Ersätta <code>HttpClient</code> med en egen låtsasklient.',
      'Vänta med <code>whenStable()</code> medan en resurs väntar på svar.',
      'Låta tester vänta på riktig tid med <code>setTimeout</code>.',
      'Lägga <code>provideHttpClient()</code> efter <code>provideHttpClientTesting()</code>.',
    ],
  },
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'tick',
        type: 'single',
        prompt:
          'En komponent med <code>httpResource()</code> har skapats. Varför hittar ' +
          '<code>expectOne()</code> inget anrop?',
        options: [
          { id: 'a', text: 'Resursen skickar först när effekterna körs, med TestBed.tick()' },
          { id: 'b', text: 'httpResource går inte att testa med HttpTestingController' },
          { id: 'c', text: 'URL:en måste anges utan snedstreck' },
        ],
        correct: ['a'],
        explanation:
          'Anropet startar i en effekt. <code>TestBed.tick()</code> kör ändringsdetektering och ' +
          'effekterna.',
      },
      {
        id: 'hanger',
        type: 'single',
        prompt:
          'En komponent hämtar data med <code>httpResource()</code>. Varför hänger ' +
          '<code>await fixture.whenStable()</code> innan anropet har besvarats?',
        options: [
          { id: 'a', text: 'En resurs som laddar räknas som arbete som inte är klart' },
          {
            id: 'b',
            text: 'Alla obesvarade <code>HttpClient</code>-anrop räknas som arbete som inte är klart',
          },
          { id: 'c', text: 'whenStable() väntar alltid fem sekunder' },
        ],
        correct: ['a'],
        explanation:
          'Resursen räknas som väntande arbete tills den har fått svar. Ett vanligt ' +
          '<code>HttpClient</code>-anrop mot testbackenden räknas inte, så det hindrar inte ' +
          '<code>whenStable()</code>. Besvara anropet med <code>flush()</code> först.',
      },
      {
        id: 'ordning',
        type: 'single',
        prompt: 'I vilken ordning ska providers för ett interceptortest stå?',
        options: [
          {
            id: 'a',
            text: '<code>provideHttpClient(...)</code> före <code>provideHttpClientTesting()</code>',
          },
          {
            id: 'b',
            text: '<code>provideHttpClientTesting()</code> före <code>provideHttpClient(...)</code>',
          },
          { id: 'c', text: 'Ordningen spelar ingen roll' },
        ],
        correct: ['a'],
        explanation:
          '<code>provideHttpClientTesting()</code> ersätter delar av ' +
          '<code>provideHttpClient()</code> och måste därför komma efter.',
      },
      {
        id: 'natverk',
        type: 'single',
        prompt: 'Hur simulerar du ett nätverksfel?',
        options: [
          { id: 'a', text: "<code>req.error(new ProgressEvent('error'))</code>" },
          { id: 'b', text: '<code>req.flush(null, { status: 500 })</code>' },
          { id: 'c', text: 'Genom att inte anropa flush()' },
        ],
        correct: ['a'],
        explanation:
          'Det ger en <code>HttpErrorResponse</code> med status 0. Status 500 är ett fel från ' +
          'servern.',
      },
      {
        id: 'timers',
        type: 'multiple',
        prompt: 'Vad stämmer om Vitests falska timers?',
        options: [
          {
            id: 'a',
            text: '<code>advanceTimersByTimeAsync()</code> flyttar klockan och väntar in löften',
          },
          { id: 'b', text: 'De måste återställas efter testet' },
          { id: 'c', text: 'De kräver zone.js' },
        ],
        correct: ['a', 'b'],
        explanation:
          'De fungerar utan zone.js. Återställ med <code>vi.useRealTimers()</code> så att ' +
          'nästa test får riktig tid.',
      },
    ],
  },
  summary: [
    '<code>provideHttpClientTesting()</code> fångar anropen, och ' +
      '<code>HttpTestingController</code> besvarar dem.',
    'Testa lyckade svar, serverfel med status och nätverksfel med <code>error()</code>.',
    'För <code>httpResource()</code>: <code>TestBed.tick()</code>, sedan ' +
      '<code>flush()</code>, sedan <code>whenStable()</code>.',
    'Falska timers gör tid snabb och förutsägbar. Återställ dem efter varje test.',
  ],
  readMore: [
    {
      title: 'Test requests',
      url: 'https://angular.dev/guide/http/testing',
      source: 'guide',
      description: 'HttpTestingController, fel och interceptors.',
    },
    {
      title: 'Reactive data fetching with httpResource',
      url: 'https://angular.dev/guide/http/http-resource',
      source: 'guide',
      description: 'Avsnittet om att testa en httpResource.',
    },
    {
      title: 'Component testing scenarios',
      url: 'https://angular.dev/guide/testing/components-scenarios',
      source: 'guide',
      description: 'Asynkrona tester med Vitests falska timers.',
    },
  ],
};
