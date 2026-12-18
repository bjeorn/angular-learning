import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om HTTP: HttpClient i Angular 22, anrop, fel och interceptors. */
export const lesson: Lesson = {
  id: 'httpclient',
  title: 'HttpClient och interceptors',
  intro:
    '<code>HttpClient</code> är fortfarande grunden för all HTTP i Angular, även när du ' +
    'hämtar data med signaler. Det som har ändrats är runt omkring: klienten finns utan ' +
    'konfiguration, den använder <code>fetch</code> som standard och interceptors är vanliga ' +
    'funktioner. Lektionen går igenom hur anropen beter sig, hur fel ser ut, hur du sätter ' +
    '<dfn title="tidsgräns">tidsgränser</dfn> och gör <dfn>omförsök</dfn>, och hur du lägger ' +
    'gemensam logik i interceptors.',
  objectives: [
    'Använda HttpClient i Angular 22 och veta när provideHttpClient behövs',
    'Förklara varför ett Observable från HttpClient inte skickar något förrän någon prenumererar',
    'Hantera fel, tidsgränser och omförsök',
    'Skriva funktionella interceptors och styra dem per anrop med HttpContext',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Vad som är nytt runt HttpClient',
      paragraphs: [
        'Sedan Angular 21 går <code>HttpClient</code> att injicera utan att något har lagts i ' +
          '<code>providers</code>. <code>provideHttpClient()</code> behövs bara när du vill slå ' +
          'på funktioner, till exempel interceptors.',
        'I Angular 22 använder klienten webbläsarens <code>fetch</code> som standard, och ' +
          '<code>withFetch()</code> är utfasad eftersom den inte längre gör något. Behöver du ' +
          'uppladdningsförlopp, som bara <code>XMLHttpRequest</code> rapporterar, slår du på ' +
          '<code>withXhr()</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en tjänst för produkter',
      files: [
        {
          name: 'produkt-api.ts',
          language: 'typescript',
          code: `@Service()
export class ProduktApi {
  private readonly http = inject(HttpClient);

  hamta(id: string): Observable<Produkt> {
    return this.http.get<Produkt>(\`/api/produkter/\${encodeURIComponent(id)}\`);
  }

  sok(q: string, sida = 1): Observable<Produkt[]> {
    return this.http.get<Produkt[]>('/api/produkter', {
      params: { q, sida },
      timeout: 5000,
    });
  }

  spara(produkt: Produkt): Observable<Produkt> {
    return this.http.put<Produkt>(\`/api/produkter/\${produkt.id}\`, produkt);
  }
}`,
        },
        {
          name: 'app.config.ts',
          language: 'typescript',
          code: `export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([authInterceptor, loggInterceptor]))],
};`,
        },
      ],
      notes: [
        {
          lines: '1-3',
          text:
            'Samla anropen i en <dfn>tjänst</dfn>. Komponenter ska inte behöva känna till URL:er och ' +
            'svarsformat.',
        },
        {
          lines: '6',
          text:
            'Typparametern beskriver vad du förväntar dig. Den kontrollerar inget i svaret, så ' +
            'den är ett löfte från servern, inte en garanti.',
        },
        {
          lines: '11',
          text: '<code>params</code> kodas av klienten, så du slipper bygga frågesträngen själv.',
        },
        {
          lines: '12',
          text:
            '<code>timeout</code> är en tidsgräns i millisekunder. Den avbryter anropet efter ' +
            'angiven tid och ger ett fel med status <code>0</code>.',
        },
        {
          file: 'app.config.ts',
          lines: '2',
          text: '<code>provideHttpClient()</code> behövs här bara för att lägga till interceptors.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Kalla Observables',
      paragraphs: [
        'Metoderna på <code>HttpClient</code> skickar inget. De returnerar en beskrivning av ' +
          'ett anrop, och anropet görs först när någon prenumererar. Varje prenumeration gör ' +
          'ett nytt anrop, och att avsluta prenumerationen avbryter anropet.',
        'Det gör att <code>switchMap</code> och <code>toSignal</code> städar av sig själva, ' +
          'men också att ett <code>spara()</code> som ingen prenumererar på aldrig når servern. ' +
          'För att läsa data i en komponent är <code>httpResource()</code> från nästa lektion ' +
          'oftast enklast.',
      ],
    },
    {
      kind: 'code',
      title: 'Fel och omförsök',
      description:
        'Alla fel kommer som <code>HttpErrorResponse</code>. Nätverksfel och tidsgränser har ' +
        'status <code>0</code>, fel från servern har serverns statuskod.',
      files: [
        {
          name: 'produkt-sida.ts',
          language: 'typescript',
          code: `async spara(): Promise<void> {
  try {
    await firstValueFrom(this.api.spara(this.utkast()));
    this.meddelande.set('Sparat');
  } catch (fel) {
    if (fel instanceof HttpErrorResponse && fel.status === 409) {
      this.meddelande.set('Någon annan har ändrat produkten. Ladda om och försök igen.');
    } else {
      this.meddelande.set('Det gick inte att spara just nu.');
    }
  }
}`,
        },
        {
          name: 'retry.interceptor.ts',
          language: 'typescript',
          code: `export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') return next(req);
  return next(req).pipe(
    retry({
      count: 2,
      delay: (fel, forsok) =>
        fel instanceof HttpErrorResponse && (fel.status === 0 || fel.status >= 500)
          ? timer(500 * 2 ** forsok)
          : throwError(() => fel),
    }),
  );
};`,
        },
      ],
      notes: [
        {
          lines: '3',
          text:
            '<code>firstValueFrom</code> prenumererar och gör om svaret till ett Promise, så ' +
            'det fungerar med <code>await</code>.',
        },
        {
          lines: '6',
          text: 'Statuskoden avgör vad användaren ska få veta.',
        },
        {
          file: 'retry.interceptor.ts',
          lines: '2',
          text:
            'Försök bara igen med anrop som går att upprepa. Ett <code>POST</code> som gick ' +
            'fram men vars svar försvann kan annars skapa dubbletter.',
        },
        {
          file: 'retry.interceptor.ts',
          lines: '5',
          text: '<code>count: 2</code> ger högst två omförsök efter det första anropet.',
        },
        {
          file: 'retry.interceptor.ts',
          lines: '6-9',
          text:
            'Försök igen vid nätverksfel och serverfel, med längre väntan för varje försök. ' +
            'Andra fel skickas vidare direkt med <code>throwError</code>: ett <code>404</code> ' +
            'blir inte bättre av att frågas igen.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Funktionella interceptors',
      paragraphs: [
        'En interceptor är en funktion som får anropet och <code>next</code>, nästa steg i ' +
          'kedjan. Den kan ändra anropet, titta på svaret eller svara själv utan att anropa ' +
          '<code>next</code>. De körs i en <dfn>injektionskontext</dfn>, så <code>inject()</code> ' +
          'fungerar.',
        'Interceptors körs i den ordning de står i <code>withInterceptors</code> på väg ut, och ' +
          'i omvänd ordning när svaret kommer tillbaka. Ett anrop går inte att ändra direkt. ' +
          'Gör en kopia med <code>clone()</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: token till rätt API, men inte alltid',
      files: [
        {
          name: 'auth.interceptor.ts',
          language: 'typescript',
          code: `export const UTAN_TOKEN = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/') || req.context.get(UTAN_TOKEN)) return next(req);

  const token = inject(Auth).token();
  if (!token) return next(req);

  return next(req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } }));
};`,
        },
        {
          name: 'inloggning-api.ts',
          language: 'typescript',
          code: `loggaIn(uppgifter: Inloggning): Observable<Session> {
  return this.http.post<Session>('/api/inloggning', uppgifter, {
    context: new HttpContext().set(UTAN_TOKEN, true),
  });
}`,
        },
      ],
      notes: [
        {
          lines: '1',
          text:
            'En <code>HttpContextToken</code> är en nyckel för information som följer med ' +
            'anropet till interceptors men aldrig skickas till servern.',
        },
        {
          lines: '4',
          text:
            'Lägg bara till token för det egna API:et. Skickas den till alla URL:er kan den ' +
            'hamna hos tredje part.',
        },
        {
          lines: '6',
          text: '<code>inject()</code> fungerar eftersom interceptors körs i en injektionskontext.',
        },
        {
          lines: '9',
          text: '<code>clone()</code> med <code>setHeaders</code> ger ett nytt anrop med headern.',
        },
        {
          file: 'inloggning-api.ts',
          lines: '3',
          text: 'Anropet väljer själv bort token via sin <code>HttpContext</code>.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Ingen prenumererar',
      description:
        'Anropet görs först vid prenumeration. Här skickas ingenting, och inget fel syns ' +
        'heller.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `spara(): void {
  this.api.spara(this.utkast()); // ingen prenumeration, inget anrop
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `async spara(): Promise<void> {
  await firstValueFrom(this.api.spara(this.utkast()));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Samma Observable på flera ställen',
      description:
        'Varje <code>async</code> i mallen är en egen prenumeration och därmed ett eget anrop. ' +
        'Gör om resultatet till en signal en gång och läs den överallt. Här är ' +
        '<code>id</code> en vanlig sträng som inte ändras. Kommer id:t från en signal, till ' +
        'exempel en input från routern, hämtar <code>toSignal</code> inte om när det ändras. ' +
        'Använd då <code>httpResource()</code> från nästa lektion.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<h1>{{ (produkt$ | async)?.namn }}</h1>
<p>{{ (produkt$ | async)?.pris }} kr</p>`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly produkt = toSignal(this.api.hamta(this.id));`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ändra anropet i stället för att klona',
      description:
        '<code>HttpRequest</code> och dess headers går inte att ändra. <code>set()</code> ' +
        'returnerar en ny kopia, så anropet skickas utan headern.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `req.headers.set('X-Sprak', 'sv'); // returnerar nya headers, som slängs
return next(req);`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `return next(req.clone({ setHeaders: { 'X-Sprak': 'sv' } }));`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Samla anrop i tjänster och låt komponenterna arbeta med data.',
      'Använd funktionella interceptors för det som gäller alla anrop.',
      'Begränsa interceptors som lägger till token till det egna API:et.',
      'Sätt <code>timeout</code> på anrop där användaren väntar.',
      'Försök bara igen med anrop som går att upprepa.',
    ],
    dont: [
      'Lägga till <code>withFetch()</code>. Den är standard och utfasad.',
      'Prenumerera på samma anrop flera gånger i mallen.',
      'Lita på att typparametern stämmer med vad servern skickar.',
      'Skriva nya klassbaserade interceptors med <code>withInterceptorsFromDi()</code>.',
    ],
  },
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'provide',
        type: 'single',
        prompt: 'När behövs <code>provideHttpClient()</code> i Angular 22?',
        options: [
          { id: 'a', text: 'När du vill slå på funktioner som interceptors' },
          { id: 'b', text: 'Alltid, annars går HttpClient inte att injicera' },
          { id: 'c', text: 'Bara i appar med server-side rendering' },
        ],
        correct: ['a'],
        explanation: 'Sedan Angular 21 finns <code>HttpClient</code> utan konfiguration.',
      },
      {
        id: 'kall',
        type: 'single',
        prompt:
          "<code>const produkt$ = http.get('/api/produkt')</code>, och ingen prenumererar. " +
          'Hur många anrop görs?',
        options: [
          { id: 'a', text: 'Inga' },
          { id: 'b', text: 'Ett' },
          { id: 'c', text: 'Ett, men svaret slängs' },
        ],
        correct: ['a'],
        explanation:
          'Observables från <code>HttpClient</code> är kalla. Anropet görs vid prenumeration, ' +
          'ett per prenumeration.',
      },
      {
        id: 'status-noll',
        type: 'single',
        prompt: 'Ett fel har <code>status === 0</code>. Vad betyder det?',
        options: [
          { id: 'a', text: 'Anropet nådde aldrig fram eller tog för lång tid' },
          { id: 'b', text: 'Servern svarade med ett tomt fel' },
          { id: 'c', text: 'Svaret gick inte att tolka som JSON' },
        ],
        correct: ['a'],
        explanation: 'Nätverksfel och tidsgränser har status 0. Serverfel har serverns kod.',
      },
      {
        id: 'ordning',
        type: 'single',
        prompt:
          '<code>withInterceptors([a, b])</code>. I vilken ordning ser de svaret som kommer ' +
          'tillbaka?',
        options: [
          { id: 'a', text: '<code>b</code> först, sedan <code>a</code>' },
          { id: 'b', text: '<code>a</code> först, sedan <code>b</code>' },
          { id: 'c', text: 'Samtidigt' },
        ],
        correct: ['a'],
        explanation:
          'På väg ut går anropet genom <code>a</code> och sedan <code>b</code>. Svaret går ' +
          'tillbaka samma väg, alltså baklänges.',
      },
      {
        id: 'context',
        type: 'single',
        prompt: 'Vad är <code>HttpContext</code> till för?',
        options: [
          { id: 'a', text: 'Information till interceptors som inte skickas till servern' },
          { id: 'b', text: 'Extra headers till servern' },
          { id: 'c', text: 'Att dela data mellan komponenter' },
        ],
        correct: ['a'],
        explanation:
          'Värdena följer med anropet genom kedjan, till exempel för att stänga av en ' +
          'interceptor för ett visst anrop.',
      },
    ],
  },
  summary: [
    '<code>HttpClient</code> finns utan konfiguration och använder <code>fetch</code> som ' +
      'standard i Angular 22.',
    'Anrop görs först vid prenumeration, ett per prenumeration, och avbryts när den avslutas.',
    'Fel kommer som <code>HttpErrorResponse</code>. Status 0 betyder nätverksfel eller ' +
      'tidsgräns.',
    'Funktionella interceptors körs i ordning ut och baklänges in, och ändrar anrop med ' +
      '<code>clone()</code>.',
    'Omförsök med <code>retry</code> görs bara för anrop som går att upprepa, och bara vid ' +
      'nätverks- och serverfel.',
    '<code>HttpContext</code> styr interceptors per anrop.',
  ],
  readMore: [
    {
      title: 'Setting up HttpClient',
      url: 'https://angular.dev/guide/http/setup',
      source: 'guide',
      description: 'provideHttpClient, withXhr och övriga funktioner.',
    },
    {
      title: 'Making HTTP requests',
      url: 'https://angular.dev/guide/http/making-requests',
      source: 'guide',
      description: 'Parametrar, headers, fel, tidsgränser och hur Observables beter sig.',
    },
    {
      title: 'Interceptors',
      url: 'https://angular.dev/guide/http/interceptors',
      source: 'guide',
    },
  ],
};
