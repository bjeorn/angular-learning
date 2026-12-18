import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om HTTP: resource(), httpResource() och rxResource(). */
export const lesson: Lesson = {
  id: 'resource-och-httpresource',
  title: 'resource() och httpResource()',
  intro:
    'Signaler är synkrona, men data från servern kommer när den kommer. En ' +
    '<code>Resource</code> överbryggar det: den hämtar data när signalerna den beror på ändras ' +
    'och visar resultatet, laddningen och felen som signaler. I Angular 22 är ' +
    '<code>resource()</code>, <code>httpResource()</code> och <code>rxResource()</code> ' +
    'stabila. Lektionen visar hur de fungerar och när du väljer vilken.',
  objectives: [
    'Hämta data som följer signaler med httpResource()',
    'Läsa status, värde och fel på ett säkert sätt',
    'Använda resource() och rxResource() för annat än HttpClient',
    'Avbryta, ladda om, kedja och fördröja hämtningar',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Två delar: params och loader',
      paragraphs: [
        'Du har redan sett <code>resource()</code> i routingkapitlet, där route-resources bygger ' +
          'på den. Här går vi igenom den på djupet. ' +
          'En <code>resource()</code> har en <code>params</code>-funktion som läser signaler, ' +
          'som en <code>computed</code>, och en <code>loader</code> som hämtar data för de ' +
          'parametrarna. När parametrarna ändras körs loadern igen, och en hämtning som ' +
          'fortfarande pågår avbryts.',
        'Returnerar <code>params</code> <code>undefined</code> körs ingen loader och resursen ' +
          'blir <code>idle</code>. Det är så du väntar tills det finns något att hämta.',
        '<code>httpResource()</code> är samma sak byggd på <code>HttpClient</code>: du ' +
          'returnerar en URL eller ett anropsobjekt, och interceptors används som vanligt. ' +
          '<code>rxResource()</code> tar en <code>stream</code> som returnerar en Observable.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: produktsidan med httpResource',
      files: [
        {
          name: 'produkt.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-produkt',
  templateUrl: './produkt.html',
})
export default class ProduktSida {
  readonly id = input.required<string>();

  protected readonly produkt = httpResource<Produkt>(
    () => \`/api/produkter/\${encodeURIComponent(this.id())}\`,
  );

  protected readonly recensioner = httpResource<Recension[]>(
    () => ({ url: '/api/recensioner', params: { produkt: this.id() } }),
    { defaultValue: [] },
  );

  protected readonly snitt = computed(() => {
    if (!this.recensioner.hasValue()) return null;
    const lista = this.recensioner.value();
    return lista.length ? lista.reduce((s, r) => s + r.betyg, 0) / lista.length : null;
  });
}`,
        },
        {
          name: 'produkt.html',
          language: 'html',
          code: `@if (produkt.hasValue()) {
  <h1>{{ produkt.value().namn }}</h1>
  @if (snitt(); as betyg) {
    <p>Snittbetyg {{ betyg }}</p>
  }
} @else if (produkt.error()) {
  <p>Produkten kunde inte hämtas.</p>
  <button type="button" (click)="produkt.reload()">Försök igen</button>
} @else if (produkt.isLoading()) {
  <app-skelett />
}`,
        },
      ],
      notes: [
        {
          lines: '6',
          text:
            'Komponenten får id:t som input från routern. Det kräver ' +
            '<code>withComponentInputBinding()</code> i <code>provideRouter()</code>, som i ' +
            'routingkapitlet. När id:t ändras hämtar resurserna ny data av sig själva.',
        },
        {
          lines: '8-10',
          text:
            'Funktionen läser signaler och returnerar URL:en. Anropet görs direkt, utan ' +
            'prenumeration, och ett pågående anrop avbryts när URL:en ändras.',
        },
        {
          lines: '12-15',
          text:
            'Ett anropsobjekt ger plats för <code>params</code>, headers och annat. Med ' +
            '<code>defaultValue</code> är värdet aldrig <code>undefined</code>.',
        },
        {
          lines: '17-21',
          text:
            'Allt som räknas fram ur en resurs är vanliga <code>computed</code>. Kontrollera ' +
            '<code>hasValue()</code> även här: <code>value()</code> kastar om hämtningen ' +
            'misslyckats, också med <code>defaultValue</code>.',
        },
        {
          file: 'produkt.html',
          lines: '1-2',
          text:
            '<code>hasValue()</code> först. Att läsa <code>value()</code> när resursen har ett ' +
            'fel kastar ett undantag.',
        },
        {
          file: 'produkt.html',
          lines: '8',
          text: '<code>reload()</code> kör loadern igen med samma parametrar.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Status',
      paragraphs: [
        '<code>status()</code> är en av sex: <code>idle</code> (inga parametrar), ' +
          '<code>loading</code> (nya parametrar), <code>reloading</code> ' +
          '(<code>reload()</code>, förra värdet finns kvar), <code>resolved</code>, ' +
          '<code>error</code> och <code>local</code> (värdet har satts med <code>set()</code> ' +
          'eller <code>update()</code>).',
        'Oftast räcker <code>hasValue()</code>, <code>isLoading()</code> och ' +
          '<code>error()</code>. Observera att <code>loading</code> tömmer värdet, eller ' +
          'visar <code>defaultValue</code> om du har satt ett, medan <code>reloading</code> ' +
          'behåller det förra värdet.',
      ],
    },
    {
      kind: 'code',
      title: 'resource() och rxResource()',
      description:
        'Använd <code>resource()</code> för allt som returnerar ett Promise, och ' +
        '<code>rxResource()</code> när du redan har en Observable, till exempel från en ' +
        'befintlig <dfn>tjänst</dfn>.',
      files: [
        {
          name: 'lager.ts',
          language: 'typescript',
          code: `protected readonly lager = resource({
  params: () => {
    const butik = this.valdButik();
    return butik ? { butik, id: this.id() } : undefined;
  },
  loader: ({ params, abortSignal }) => this.lagerKlient.saldo(params, { signal: abortSignal }),
});

protected readonly historik = rxResource({
  params: () => this.id(),
  stream: ({ params: id }) => this.produktApi.historik(id),
});

protected readonly leverantor = resource({
  params: ({ chain }) => chain(this.produkt)?.leverantorId,
  loader: ({ params: id }) => this.leverantorer.hamta(id),
});`,
        },
      ],
      notes: [
        {
          lines: '2-5',
          text:
            '<code>undefined</code> ger <code>idle</code>. Ingen butik vald, ingen hämtning. ' +
            'Läs signalen en gång till en <code>const</code>, så slipper du läsa den igen med ' +
            '<code>!</code>.',
        },
        {
          lines: '6',
          text:
            'Skicka vidare <code>abortSignal</code>, så avbryts anropet när parametrarna ändras ' +
            'innan svaret kommit.',
        },
        {
          lines: '9-12',
          text:
            '<code>rxResource</code> prenumererar själv och avslutar prenumerationen när den ' +
            'inte behövs, vilket avbryter anrop från <code>HttpClient</code>.',
        },
        {
          lines: '15',
          text:
            '<code>chain()</code> väntar in en annan resurs och tar över dess status: laddar ' +
            'produkten laddar även leverantören, och ett fel sprids vidare.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Sökning med debounced()',
      description:
        '<code>debounced()</code> kom i Angular 22 och är experimentell. Den ger en resurs ' +
        'vars värde följer en signal först när signalen har slutat ändras.',
      files: [
        {
          name: 'sok.ts',
          language: 'typescript',
          code: `export class Sok {
  protected readonly q = signal('');
  private readonly lugnQ = debounced(this.q, 300);

  protected readonly traffar = httpResource<Produkt[]>(() => {
    const q = this.lugnQ.value().trim();
    return q ? { url: '/api/produkter', params: { q } } : undefined;
  });
}`,
        },
      ],
      notes: [
        {
          lines: '3',
          text:
            'Värdet uppdateras 300 ms efter sista ändringen. Under väntan är dess status ' +
            '<code>loading</code> och värdet det förra.',
        },
        {
          lines: '7',
          text: 'Tomt sökord ger <code>undefined</code>, alltså inget anrop.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Resurser är till för att läsa',
      text:
        'En resurs startar sitt anrop när parametrarna ändras, inte när användaren klickar. ' +
        'Använd den för att läsa data. För att spara, ändra eller ta bort anropar du ' +
        '<code>HttpClient</code> direkt. Det är ämnet för nästa lektion.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Läsa value() utan hasValue()',
      description:
        'När resursen har ett fel kastar <code>value()</code> ett undantag, och mallen ' +
        'slutar fungera.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<h1>{{ produkt.value()?.namn }}</h1>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@if (produkt.hasValue()) {
  <h1>{{ produkt.value().namn }}</h1>
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Objekt i params när en del saknas',
      description:
        'Ett objekt är aldrig <code>undefined</code>, även om det innehåller ' +
        '<code>undefined</code>. Loadern körs då med ett ofullständigt värde. Returnera ' +
        '<code>undefined</code> för hela parametern.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `params: () => ({ butik: this.valdButik() }), // körs även utan butik`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `params: () => {
  const butik = this.valdButik();
  return butik ? { butik } : undefined;
},`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Spara med httpResource',
      description:
        'Resursen skickar så fort signalerna ändras, och avbryter förra anropet om de ändras ' +
        'igen. För en ändring på servern blir det fel på flera sätt.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `protected readonly sparat = httpResource(() => ({
  url: '/api/produkter',
  method: 'POST',
  body: this.utkast(),
}));`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `async spara(): Promise<void> {
  await firstValueFrom(this.http.post('/api/produkter', this.utkast()));
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Läs data i komponenter med <code>httpResource()</code>.',
      'Kontrollera <code>hasValue()</code> innan du läser <code>value()</code>.',
      'Returnera <code>undefined</code> från <code>params</code> när det inte finns något ' +
        'att hämta.',
      'Skicka <code>abortSignal</code> vidare i egna loaders.',
      'Använd <code>chain()</code> när en hämtning beror på en annan.',
    ],
    dont: [
      'Skicka <code>POST</code>, <code>PUT</code> eller <code>DELETE</code> med en resurs.',
      'Prenumerera själv och skriva svaret till en signal när en resurs gör det åt dig.',
      'Läsa en annan resurs <code>value()</code> i <code>params</code> i stället för ' +
        '<code>chain()</code>.',
      'Glömma att <code>debounced()</code> fortfarande är experimentell.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'ett-anrop',
      title: 'Ett sökord, ett anrop',
      instructions:
        'Sökningen använder <code>resource()</code> mot en låtsad server som svarar efter en ' +
        'halv sekund. Loggen visar varje anrop och om det avbröts. Skriv ett sökord på minst ' +
        'fem tecken så att bara ett anrop görs. Prova först utan debounce.',
      component: () => import('./sok-labb/search-lab').then((m) => m.SearchLab),
      hints: [
        'Utan debounce ändras parametrarna vid varje tangenttryck.',
        'Slå på <code>debounced(300)</code> och skriv utan att stanna.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'idle',
        type: 'single',
        prompt: 'Vad händer när <code>params</code> returnerar <code>undefined</code>?',
        options: [
          { id: 'a', text: 'Loadern körs inte och status blir idle' },
          { id: 'b', text: 'Loadern körs med undefined' },
          { id: 'c', text: 'Resursen får ett fel' },
        ],
        correct: ['a'],
        explanation: 'Så väntar en resurs tills det finns något att hämta.',
      },
      {
        id: 'avbryt',
        type: 'single',
        prompt:
          'Användaren byter produkt medan den förra fortfarande hämtas. Vad gör ' +
          '<code>httpResource</code>?',
        options: [
          { id: 'a', text: 'Avbryter det pågående anropet och startar ett nytt' },
          { id: 'b', text: 'Väntar tills det första är klart' },
          { id: 'c', text: 'Kör båda och visar det som blir klart sist' },
        ],
        correct: ['a'],
        explanation:
          'Nya parametrar avbryter den pågående hämtningen. För egna loaders sker det via ' +
          '<code>abortSignal</code>.',
      },
      {
        id: 'value-fel',
        type: 'single',
        prompt: 'Vad händer om du läser <code>value()</code> när status är error?',
        options: [
          { id: 'a', text: 'Det kastar ett undantag' },
          { id: 'b', text: 'Du får undefined' },
          { id: 'c', text: 'Du får det senaste lyckade värdet' },
        ],
        correct: ['a'],
        explanation: 'Därför ska <code>hasValue()</code> kontrolleras först.',
      },
      {
        id: 'reload',
        type: 'single',
        prompt: 'Vad skiljer status <code>reloading</code> från <code>loading</code>?',
        options: [
          { id: 'a', text: 'Vid reloading finns det förra värdet kvar' },
          { id: 'b', text: 'Reloading betyder att ett fel ska försökas igen' },
          { id: 'c', text: 'Ingen skillnad' },
        ],
        correct: ['a'],
        explanation:
          '<code>reload()</code> behåller värdet medan nya parametrar ger <code>loading</code>, ' +
          'där bara <code>defaultValue</code> finns kvar.',
      },
      {
        id: 'rx',
        type: 'single',
        prompt: 'Du har en tjänst som returnerar Observables. Vilken passar bäst?',
        options: [
          { id: 'a', text: '<code>rxResource()</code> med <code>stream</code>' },
          { id: 'b', text: '<code>resource()</code> med <code>firstValueFrom</code> i loadern' },
          { id: 'c', text: '<code>httpResource()</code>' },
        ],
        correct: ['a'],
        explanation:
          'Det andra fungerar men avbryter inte anropet när parametrarna ändras, om du inte ' +
          'kopplar <code>abortSignal</code> själv.',
      },
    ],
  },
  summary: [
    'En resurs hämtar data när signalerna i <code>params</code> ändras och avbryter det som ' +
      'pågår.',
    '<code>httpResource()</code> för HTTP, <code>resource()</code> för Promises och ' +
      '<code>rxResource()</code> för Observables. Alla tre är stabila i Angular 22.',
    'Kontrollera <code>hasValue()</code> före <code>value()</code>, och använd ' +
      '<code>undefined</code> i <code>params</code> för att vänta.',
    '<code>reload()</code>, <code>chain()</code> och <code>debounced()</code> styr när och ' +
      'i vilken ordning data hämtas.',
    'Resurser är till för att läsa. Ändringar görs med <code>HttpClient</code>.',
  ],
  readMore: [
    {
      title: 'Async reactivity with resources',
      url: 'https://angular.dev/guide/signals/resource',
      source: 'guide',
      description: 'resource(), status, avbrott, chain() och ögonblicksbilder (snapshots).',
    },
    {
      title: 'Reactive data fetching with httpResource',
      url: 'https://angular.dev/guide/http/http-resource',
      source: 'guide',
    },
    {
      title: 'Debouncing signals with debounced',
      url: 'https://angular.dev/guide/signals/debounced',
      source: 'guide',
    },
    {
      title: 'rxResource',
      url: 'https://angular.dev/api/core/rxjs-interop/rxResource',
      source: 'api',
    },
  ],
};
