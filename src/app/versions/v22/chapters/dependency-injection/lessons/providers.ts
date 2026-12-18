import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om dependency injection: providers och InjectionToken. */
export const lesson: Lesson = {
  id: 'providers',
  title: 'Providers och InjectionToken',
  intro:
    'En <em>provider</em> talar om för en <dfn>injektor</dfn> vad den ska ge ut när någon ' +
    'frågar efter en ' +
    'nyckel. Oftast är nyckeln en klass och svaret en instans av den, men nyckeln kan också ' +
    'vara en <code>InjectionToken</code> och svaret ett värde, en funktion eller en annan klass. ' +
    'Lektionen går igenom de fyra sätten att skriva en provider, tokens för allt som inte är ' +
    'klasser och var providers kan ligga.',
  objectives: [
    'Skapa en InjectionToken för konfiguration och värden som inte är klasser',
    'Välja mellan useClass, useValue, useFactory och useExisting',
    'Samla flera värden under en token med multi',
    'Välja var en provider ska ligga: appen, en route eller en komponent',
    'Skriva en provideX()-funktion för en egen funktion',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'InjectionToken',
      description:
        'Ett gränssnitt eller en sträng finns inte kvar när koden körs och kan därför inte vara ' +
        'en nyckel. En <code>InjectionToken</code> är ett objekt som fungerar som nyckel för ' +
        'vilken typ som helst. Med en <code>factory</code> blir den tillgänglig i roten utan ' +
        'någon provider.',
      files: [
        {
          name: 'tokens.ts',
          language: 'typescript',
          code: `export interface ShopConfig {
  readonly apiUrl: string;
  readonly currency: 'SEK' | 'EUR';
  readonly freeShippingFrom: number;
}

export const SHOP_CONFIG = new InjectionToken<ShopConfig>('shop.config', {
  factory: () => ({ apiUrl: '/api', currency: 'SEK', freeShippingFrom: 300 }),
});

export const NOW = new InjectionToken<() => Date>('now', {
  factory: () => () => new Date(),
});

export const LOCAL_STORAGE = new InjectionToken<Storage>('localStorage', {
  factory: () => inject(DOCUMENT).defaultView!.localStorage,
});`,
        },
        {
          name: 'shipping.ts',
          language: 'typescript',
          code: `@Service()
export class Shipping {
  private readonly config = inject(SHOP_CONFIG);
  private readonly now = inject(NOW);

  isFree(total: number): boolean {
    return total >= this.config.freeShippingFrom;
  }

  isWeekend(): boolean {
    const day = this.now().getDay();
    return day === 0 || day === 6;
  }
}`,
        },
      ],
      notes: [
        {
          file: 'tokens.ts',
          lines: '7',
          text:
            'Typen anges som typargument. Strängen är bara en beskrivning i felmeddelanden; ' +
            'Angular känner igen token på objektet.',
        },
        {
          file: 'tokens.ts',
          lines: '8',
          text:
            'Med <code>factory</code> har token ett standardvärde i roten. Det kan ersättas med ' +
            'en provider, till exempel i ett test.',
        },
        {
          file: 'tokens.ts',
          lines: '11-13',
          text:
            'En funktion som token gör det lätt att styra tiden i tester, utan att ändra ' +
            '<dfn title="tjänst">tjänsten</dfn>.',
        },
        {
          file: 'tokens.ts',
          lines: '16',
          text:
            'Factoryn körs i en <dfn>injektionskontext</dfn> och kan använda ' +
            '<code>inject()</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'De fyra sätten att skriva en provider',
      description:
        'En provider är ett objekt med <code>provide</code> (nyckeln) och ett av ' +
        '<code>useClass</code>, <code>useValue</code>, <code>useFactory</code> eller ' +
        '<code>useExisting</code>. Att bara skriva klassen, <code>[Logger]</code>, är kortform ' +
        'för <code>{ provide: Logger, useClass: Logger }</code>.',
      files: [
        {
          name: 'app.config.ts',
          language: 'typescript',
          code: `export const appConfig: ApplicationConfig = {
  providers: [
    { provide: Logger, useClass: ConsoleLogger },
    { provide: SHOP_CONFIG, useValue: { apiUrl: 'https://api.butik.se', currency: 'SEK', freeShippingFrom: 499 } },
    {
      provide: PaymentGateway,
      useFactory: () => {
        const config = inject(SHOP_CONFIG);
        return config.currency === 'EUR' ? new EuroGateway() : new SwishGateway();
      },
    },
    ConsoleLogger,
    { provide: AuditLogger, useExisting: ConsoleLogger },
  ],
};`,
        },
      ],
      notes: [
        {
          lines: '3',
          text:
            '<code>useClass</code>: den som injicerar <code>Logger</code> får en ' +
            '<code>ConsoleLogger</code>.',
        },
        {
          lines: '4',
          text:
            '<code>useValue</code>: ett färdigt värde. Det ersätter token-factoryns ' +
            'standardvärde.',
        },
        {
          lines: '5-11',
          text:
            '<code>useFactory</code>: en funktion räknar fram värdet och kan använda ' +
            '<code>inject()</code>.',
        },
        {
          lines: '12-13',
          text:
            '<code>useExisting</code>: ett alias. <code>AuditLogger</code> och ' +
            '<code>ConsoleLogger</code> ger <em>samma</em> instans. Med <code>useClass</code> ' +
            'hade det blivit två.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Flera värden under en token: multi',
      description:
        'Med <code>multi: true</code> lägger varje provider till ett värde, och den som ' +
        'injicerar token får en array. Så fungerar till exempel HTTP-interceptors och ' +
        'valideringsregler som flera delar av appen bidrar till.',
      files: [
        {
          name: 'search-sources.ts',
          language: 'typescript',
          code: `export interface SearchSource {
  readonly name: string;
  search(term: string): Promise<SearchHit[]>;
}

export const SEARCH_SOURCES = new InjectionToken<readonly SearchSource[]>('search.sources');

// I app.config.ts
providers: [
  { provide: SEARCH_SOURCES, useClass: ProductSearch, multi: true },
  { provide: SEARCH_SOURCES, useClass: HelpArticleSearch, multi: true },
];

// I sökkomponenten
private readonly sources = inject(SEARCH_SOURCES); // [ProductSearch, HelpArticleSearch]`,
        },
      ],
      notes: [
        {
          lines: '10-11',
          text: 'Varje rad lägger till en källa. Ingen av dem behöver känna till de andra.',
        },
        {
          lines: '15',
          text: 'Resultatet är en array, i den ordning providers registrerades.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Var en provider kan ligga',
      paragraphs: [
        '<strong>Automatiskt i roten</strong>, med <code>@Service()</code>, ' +
          "<code>providedIn: 'root'</code> eller en token med <code>factory</code>. Förstahandsvalet: " +
          'en instans, och koden tas bort ur bygget om ingen använder den.',
        '<strong>I appens konfiguration</strong>, <code>providers</code> i ' +
          '<code>app.config.ts</code>. För sådant som behöver konfigureras eller ha en ' +
          'sidoeffekt vid start, som <code>provideRouter(routes)</code> och ' +
          '<code>provideHttpClient(withInterceptors([...]))</code>. Det som står här finns ' +
          'alltid med i bygget. Sedan Angular 21 går <code>HttpClient</code> att injicera utan ' +
          '<code>provideHttpClient()</code>; funktionen behövs när du vill lägga till ' +
          'funktioner som interceptorer.',
        '<strong>På en route</strong>, <code>providers</code> i route-objektet. Gäller för ' +
          'routens komponenter, guards och resolvers, och laddas med en lat route.',
        '<strong>På en komponent eller ett direktiv</strong>. Varje instans av komponenten får ' +
          'en egen instans av tjänsten, som delas med barnen. Se nästa lektion.',
      ],
    },
    {
      kind: 'code',
      title: 'En egen provideX()-funktion',
      description:
        'Angulars egna bibliotek konfigureras med funktioner som <code>provideRouter()</code>. ' +
        'Samma mönster passar egna funktioner: användaren anropar en funktion och slipper känna ' +
        'till tokens och providers.',
      files: [
        {
          name: 'provide-feature-flags.ts',
          language: 'typescript',
          code: `export interface FeatureFlags {
  readonly [flag: string]: boolean;
}

const FEATURE_FLAGS = new InjectionToken<FeatureFlags>('feature.flags', {
  factory: () => ({}),
});

export function provideFeatureFlags(flags: FeatureFlags): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: FEATURE_FLAGS, useValue: flags },
    provideAppInitializer(() => {
      console.info('Aktiva flaggor:', Object.keys(flags).filter((f) => flags[f]));
    }),
  ]);
}

export function injectFeatureFlag(flag: string): boolean {
  return inject(FEATURE_FLAGS)[flag] ?? false;
}

// app.config.ts: providers: [provideFeatureFlags({ newCheckout: true })]`,
        },
      ],
      notes: [
        {
          lines: '5',
          text: 'Token exporteras inte. Allt går via funktionerna.',
        },
        {
          lines: '9-10',
          text:
            '<code>makeEnvironmentProviders</code> gör att funktionen bara kan användas i appens ' +
            'eller en routes providers, inte i en komponent.',
        },
        {
          lines: '12',
          text: '<code>provideAppInitializer</code> kör kod när appen startar.',
        },
        {
          lines: '18-20',
          text: 'En inject-funktion ger ett enkelt API för den som läser flaggan.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Använda ett gränssnitt som nyckel',
      description:
        'TypeScripts gränssnitt försvinner vid kompileringen, så det finns inget att slå upp. ' +
        'Skapa en <code>InjectionToken</code> med gränssnittet som typ.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `interface PaymentGateway {
  charge(amount: number): Promise<void>;
}

providers: [{ provide: PaymentGateway, useClass: SwishGateway }];`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `interface PaymentGateway {
  charge(amount: number): Promise<void>;
}

export const PAYMENT_GATEWAY = new InjectionToken<PaymentGateway>('payment.gateway');

providers: [{ provide: PAYMENT_GATEWAY, useClass: SwishGateway }];`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Två tokens med samma beskrivning',
      description:
        "Tokens jämförs som objekt. Två <code>new InjectionToken('api.url')</code> är två " +
        'olika nycklar, och den ena hittar inte den andras provider. Skapa token en gång och ' +
        'importera den.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `// app.config.ts
providers: [{ provide: new InjectionToken<string>('api.url'), useValue: '/api' }];

// api.ts
const url = inject(new InjectionToken<string>('api.url')); // NullInjectorError`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `// tokens.ts
export const API_URL = new InjectionToken<string>('api.url');

// app.config.ts
providers: [{ provide: API_URL, useValue: '/api' }];

// api.ts
const url = inject(API_URL);`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'useClass när du menade useExisting',
      description:
        'Med <code>useClass</code> skapas en ny instans för den nya nyckeln. Har klassen ' +
        'tillstånd ser de två nycklarna olika data.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `providers: [
  NotificationStore,
  { provide: MESSAGE_SINK, useClass: NotificationStore }, // en andra instans
];`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `providers: [
  NotificationStore,
  { provide: MESSAGE_SINK, useExisting: NotificationStore }, // samma instans
];`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma multi',
      description:
        'Utan <code>multi: true</code> skriver varje provider över den förra, och bara den sista ' +
        'gäller. Blandar du med och utan <code>multi</code> för samma token blir det ett fel.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `providers: [
  { provide: SEARCH_SOURCES, useClass: ProductSearch },
  { provide: SEARCH_SOURCES, useClass: HelpArticleSearch }, // ersätter ProductSearch
];`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `providers: [
  { provide: SEARCH_SOURCES, useClass: ProductSearch, multi: true },
  { provide: SEARCH_SOURCES, useClass: HelpArticleSearch, multi: true },
];`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd en <code>InjectionToken</code> för konfiguration, funktioner och ' +
        'webbläsar-API:er',
      'Ge tokens en <code>factory</code> när det finns ett rimligt standardvärde',
      'Lägg tjänster automatiskt i roten, och i appens <code>providers</code> bara det som ' +
        'behöver konfigureras',
      'Exportera en <code>provideX()</code>-funktion i stället för tokens när du bygger något ' +
        'återanvändbart',
    ],
    dont: [
      'Använd gränssnitt eller strängar som nycklar',
      'Skapa samma token på flera ställen',
      'Använd <code>useClass</code> för ett alias: det ger en ny instans',
      'Läs <code>window</code> eller <code>localStorage</code> direkt i tjänster: gå via en ' +
        'token så att de går att byta i tester',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'alias-och-multi',
      title: 'Ett alias och en lista',
      instructions:
        'Listan med providers läggs i en riktig injektor varje gång du ändrar den, och tabellen ' +
        'visar vad <code>inject()</code> ger. Numret efter <code>ConsoleLogger</code> visar vilken ' +
        'instans det är. Få <code>inject(AuditLogger)</code> att ge samma instans som ' +
        '<code>inject(ConsoleLogger)</code>, och <code>inject(SEARCH_SOURCES)</code> att ge båda ' +
        'sökkällorna. Prova också vad som händer när bara den ena har <code>multi: true</code>.',
      component: () => import('./providers-labb/provider-lab').then((m) => m.ProviderLab),
      hints: [
        'Tre av de fyra sätten skapar en ny <code>ConsoleLogger</code>. Vilket pekar på den som ' +
          'redan finns?',
        'Utan <code>multi</code> vinner den sista providern för en token.',
      ],
      solution: [
        {
          name: 'app.config.ts',
          language: 'typescript',
          code: `providers: [
  ConsoleLogger,
  { provide: AuditLogger, useExisting: ConsoleLogger },
  { provide: SEARCH_SOURCES, useClass: ProductSearch, multi: true },
  { provide: SEARCH_SOURCES, useClass: HelpArticleSearch, multi: true },
]
// inject(AuditLogger) === inject(ConsoleLogger)
// inject(SEARCH_SOURCES): [ProductSearch, HelpArticleSearch]`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'interface',
        type: 'single',
        prompt: 'Varför kan ett TypeScript-gränssnitt inte användas som nyckel i en provider?',
        options: [
          { id: 'a', text: 'Det finns inte kvar när koden körs' },
          { id: 'b', text: 'Gränssnitt kan inte ha metoder' },
          { id: 'c', text: 'Angular kräver att nyckeln är en sträng' },
        ],
        correct: ['a'],
        explanation:
          'Gränssnitt är bara typer och försvinner vid kompileringen. En ' +
          '<code>InjectionToken</code> är ett riktigt objekt.',
      },
      {
        id: 'use-existing',
        type: 'single',
        prompt: 'Hur många instanser av <code>ConsoleLogger</code> skapas?',
        code: `providers: [
  ConsoleLogger,
  { provide: Logger, useExisting: ConsoleLogger },
]
// Någon injicerar både ConsoleLogger och Logger.`,
        options: [
          { id: 'a', text: 'En' },
          { id: 'b', text: 'Två' },
          { id: 'c', text: 'Ingen, useExisting skapar inget' },
        ],
        correct: ['a'],
        explanation:
          '<code>useExisting</code> är ett alias: båda nycklarna ger samma instans. Med ' +
          '<code>useClass</code> hade det blivit två.',
      },
      {
        id: 'multi',
        type: 'single',
        prompt: 'Vad ger <code>inject(VALIDATORS)</code>?',
        code: `providers: [
  { provide: VALIDATORS, useValue: required, multi: true },
  { provide: VALIDATORS, useValue: email, multi: true },
]`,
        options: [
          { id: 'a', text: '<code>[required, email]</code>' },
          { id: 'b', text: '<code>email</code>' },
          { id: 'c', text: '<code>required</code>' },
        ],
        correct: ['a'],
        explanation: 'Med <code>multi: true</code> samlas alla värden i en array.',
      },
      {
        id: 'factory-token',
        type: 'single',
        prompt:
          'En <code>InjectionToken</code> har en <code>factory</code> men ingen provider någonstans. ' +
          'Vad händer när den injiceras?',
        options: [
          { id: 'a', text: 'Factoryn körs och värdet delas i hela appen' },
          { id: 'b', text: '<code>NullInjectorError</code>' },
          { id: 'c', text: 'Värdet blir <code>undefined</code>' },
        ],
        correct: ['a'],
        explanation:
          'En token med <code>factory</code> finns i roten som standard. En provider kan ' +
          'ersätta värdet där den ligger.',
      },
      {
        id: 'var',
        type: 'single',
        prompt:
          'Appen ska ha en interceptor för alla HTTP-anrop. Var lägger du ' +
          '<code>provideHttpClient(withInterceptors([authInterceptor]))</code>?',
        options: [
          { id: 'a', text: 'I <code>providers</code> i <code>app.config.ts</code>' },
          { id: 'b', text: 'I varje komponent som gör HTTP-anrop' },
          { id: 'c', text: 'Ingenstans, interceptorn registreras automatiskt' },
        ],
        correct: ['a'],
        explanation:
          '<code>provideX()</code>-funktioner med konfiguration hör hemma i appens ' +
          'konfiguration, eller på en route om de bara gäller där.',
      },
    ],
  },
  summary: [
    'En provider kopplar en nyckel till ett sätt att skapa värdet: <code>useClass</code>, ' +
      '<code>useValue</code>, <code>useFactory</code> eller <code>useExisting</code>.',
    '<code>InjectionToken</code> är nyckeln för allt som inte är en klass; med ' +
      '<code>factory</code> finns den i roten utan provider.',
    '<code>useExisting</code> är ett alias, <code>useClass</code> en ny instans.',
    '<code>multi: true</code> samlar flera värden under samma token.',
    'Providers kan ligga i roten, i appens konfiguration, på en route eller på en komponent.',
  ],
  readMore: [
    {
      title: 'Defining dependency providers',
      url: 'https://angular.dev/guide/di/defining-dependency-providers',
      source: 'guide',
      description: 'InjectionToken, de fyra provider-typerna, multi och var providers ligger.',
    },
    {
      title: 'Debugging and troubleshooting DI',
      url: 'https://angular.dev/guide/di/debugging-and-troubleshooting-di',
      source: 'guide',
      description: 'Vanliga fel som NullInjectorError och NG0203.',
    },
    {
      title: 'InjectionToken',
      url: 'https://angular.dev/api/core/InjectionToken',
      source: 'api',
    },
    {
      title: 'makeEnvironmentProviders',
      url: 'https://angular.dev/api/core/makeEnvironmentProviders',
      source: 'api',
    },
  ],
};
