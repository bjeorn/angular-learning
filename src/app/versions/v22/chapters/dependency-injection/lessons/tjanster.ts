import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om dependency injection: @Service, inject() och injektionskontext. */
export const lesson: Lesson = {
  id: 'tjanster',
  title: '@Service, inject() och injektionskontext',
  intro:
    'Angular 22 har en ny dekorator för <dfn title="tjänst">tjänster</dfn>: ' +
    '<strong><code>@Service()</code></strong>, en ' +
    "kortform för <code>@Injectable({ providedIn: 'root' })</code> som bara använder " +
    '<code>inject()</code>. Lektionen visar hur du skriver och hämtar tjänster i dag, var ' +
    '<code>inject()</code> fungerar och hur du laddar en tung tjänst först när den behövs med ' +
    '<code>injectAsync()</code>.',
  objectives: [
    'Skriva en tjänst med @Service() och välja när @Injectable() behövs',
    'Hämta beroenden med inject() och förklara vad en injektionskontext är',
    'Byta implementation med factory och skapa en tjänst utan automatisk provider',
    'Ladda en tjänst lat med injectAsync()',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Förr och nu',
      description:
        'Samma tjänst tre gånger. Alla tre ger en enda instans för hela appen, som skapas först ' +
        'när någon injicerar den och tas bort ur bygget om ingen gör det.',
      files: [
        {
          name: 'nu.ts',
          language: 'typescript',
          code: `import { computed, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Service()
export class CartStore {
  private readonly http = inject(HttpClient);
  private readonly items = signal<CartItem[]>([]);

  readonly count = computed(() => this.items().length);

  add(item: CartItem): void {
    this.items.update((list) => [...list, item]);
  }
}`,
        },
        {
          name: 'injectable.ts',
          language: 'typescript',
          code: `@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly http = inject(HttpClient);
  // ...
}`,
        },
        {
          name: 'forr.ts',
          language: 'typescript',
          code: `@Injectable({ providedIn: 'root' })
export class CartStore {
  constructor(private http: HttpClient) {}
  // ...
}`,
        },
      ],
      notes: [
        {
          file: 'nu.ts',
          lines: '4',
          text:
            '<code>@Service()</code> kom i Angular 22. Tjänsten blir automatiskt tillgänglig i ' +
            'rot-injektorn, utan <code>providedIn</code>.',
        },
        {
          file: 'nu.ts',
          lines: '6',
          text:
            '<dfn title="beroende">Beroenden</dfn> hämtas med <code>inject()</code> i fält. ' +
            '<code>@Service</code> stöder inte ' +
            'injektion via konstruktorn.',
        },
        {
          file: 'forr.ts',
          lines: '3',
          text:
            'Konstruktorinjektion fungerar fortfarande med <code>@Injectable</code>, men ' +
            '<code>inject()</code> är det som rekommenderas.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: '@Service eller @Injectable?',
      paragraphs: [
        'Ta <code>@Service()</code> för nya tjänster som ska vara en enda instans i hela appen ' +
          'och som hämtar sina beroenden med <code>inject()</code>. Det är det vanligaste fallet.',
        'Behåll <code>@Injectable()</code> när du behöver konstruktorinjektion, ' +
          '<code>useClass</code>, <code>useValue</code>, <code>useExisting</code> eller ' +
          '<code>useFactory</code> i dekoratorn, eller en annan <dfn>räckvidd</dfn> än roten, ' +
          "till exempel <code>providedIn: 'platform'</code>. En klass med bara <code>@Injectable()</code> " +
          'utan <code>providedIn</code> måste läggas i en <code>providers</code>-lista för att ' +
          'kunna injiceras.',
      ],
    },
    {
      kind: 'code',
      title: 'Byta implementation och välja provider själv',
      description:
        '<code>factory</code> styr hur instansen skapas och körs i en ' +
        '<dfn>injektionskontext</dfn>, så den kan använda <code>inject()</code>. Med <code>autoProvided: false</code> läggs tjänsten ' +
        'inte i roten, och du lägger den själv där den ska finnas.',
      files: [
        {
          name: 'analytics.ts',
          language: 'typescript',
          code: `export const ANALYTICS_ENABLED = new InjectionToken<boolean>('analytics.enabled', {
  factory: () => false,
});

@Service({
  factory: () => (inject(ANALYTICS_ENABLED) ? new RemoteAnalytics() : new Analytics()),
})
export class Analytics {
  track(event: string): void {
    // Gör ingenting som standard.
  }
}

class RemoteAnalytics extends Analytics {
  override track(event: string): void {
    // Skicka till analystjänsten.
  }
}`,
        },
        {
          name: 'wizard-state.ts',
          language: 'typescript',
          code: `@Service({ autoProvided: false })
export class WizardState {
  readonly step = signal(1);
}

@Component({
  selector: 'app-wizard',
  providers: [WizardState],
  template: \`<app-wizard-step /><app-wizard-nav />\`,
})
export class Wizard {}`,
        },
      ],
      notes: [
        {
          file: 'analytics.ts',
          lines: '5-7',
          text:
            'Factoryn väljer klass utifrån en token. Den ersätter <code>useClass</code>, ' +
            '<code>useValue</code>, <code>useExisting</code> och <code>useFactory</code> från ' +
            '<code>@Injectable</code>.',
        },
        {
          file: 'wizard-state.ts',
          lines: '1',
          text: 'Ingen automatisk provider: tjänsten finns bara där den läggs i <code>providers</code>.',
        },
        {
          file: 'wizard-state.ts',
          lines: '8',
          text:
            'Varje <code>&lt;app-wizard&gt;</code> får en egen <code>WizardState</code> som delas ' +
            'av dess barn. Mer om det i lektionen om injektorhierarkin.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Injektionskontext: var inject() fungerar',
      paragraphs: [
        '<code>inject()</code> behöver veta vilken <dfn>injektor</dfn> som gäller just nu. Det vet ' +
          'den bara i en injektionskontext: i fältinitierare och konstruktorn i en klass som ' +
          'Angular skapar (komponenter, direktiv, pipes, tjänster), i factory-funktioner för ' +
          'providers och tokens, och i funktioner som Angular kör i en sådan kontext, till ' +
          'exempel guards och resolvers i routern.',
        'I en metod, en <dfn>livscykelmetod</dfn> som <code>ngOnInit</code>, en ' +
          '<code>setTimeout</code> eller efter en <code>await</code> finns ingen ' +
          'injektionskontext. Där ger ' +
          '<code>inject()</code> felet <code>NG0203</code>. Hämta beroendet i ett fält i stället, ' +
          'eller spara en <code>Injector</code> och använd <code>runInInjectionContext()</code>.',
        'Samma regel gäller funktioner som bygger på <code>inject()</code>. ' +
          '<code>effect()</code> och <code>afterNextRender()</code> behöver en injektionskontext ' +
          'om du inte skickar med <code>{ injector }</code> som andra argument, och ' +
          '<code>takeUntilDestroyed()</code> behöver det om du inte skickar en ' +
          '<code>DestroyRef</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Egna inject-funktioner',
      description:
        'Eftersom <code>inject()</code> fungerar i vilken funktion som helst som anropas i en ' +
        'injektionskontext kan du samla återkommande logik i en funktion. ' +
        '<code>assertInInjectionContext</code> ger ett tydligt fel om den anropas på fel ställe.',
      files: [
        {
          name: 'inject-page-title.ts',
          language: 'typescript',
          code: `export function injectPageTitle(prefix: string): WritableSignal<string> {
  assertInInjectionContext(injectPageTitle);
  const title = inject(Title);
  const value = signal(prefix);

  effect(() => title.setTitle(\`\${value()} · Butiken\`));
  return value;
}

@Component({ /* ... */ })
export class ProductPage {
  protected readonly pageTitle = injectPageTitle('Produkt');

  protected show(product: Product): void {
    this.pageTitle.set(product.name);
  }
}`,
        },
      ],
      notes: [
        {
          lines: '2',
          text: 'Anropas funktionen i en metod får man ett fel som pekar ut den.',
        },
        {
          lines: '3, 6',
          text:
            'Både <code>inject()</code> och <code>effect()</code> fungerar, eftersom funktionen ' +
            'körs från en fältinitierare.',
        },
        {
          lines: '12',
          text: 'Ett fält i komponenten initieras i en injektionskontext.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ladda en tjänst först när den behövs',
      description:
        'Med <code>injectAsync()</code> (nytt i Angular 22) lägger bundlern tjänsten i en egen ' +
        'JavaScript-fil som hämtas första gången du frågar efter den. Tjänsten måste ha en ' +
        'automatisk ' +
        "provider, med <code>@Service()</code> eller <code>providedIn: 'root'</code>.",
      files: [
        {
          name: 'report.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-report',
  template: \`<button type="button" (click)="export()">Exportera till Excel</button>\`,
})
export class Report {
  private readonly exporter = injectAsync(
    () => import('./excel-exporter').then((m) => m.ExcelExporter),
    { prefetch: onIdle },
  );
  readonly rows = input.required<string[][]>();

  protected async export(): Promise<void> {
    const exporter = await this.exporter();
    exporter.download(this.rows());
  }
}`,
        },
      ],
      notes: [
        {
          lines: '6-9',
          text:
            '<code>injectAsync</code> anropas i ett fält och returnerar en funktion. Utan ' +
            '<code>prefetch</code> görs importen första gången funktionen anropas.',
        },
        {
          lines: '8',
          text:
            'Med <code>prefetch: onIdle</code> görs importen redan när webbläsaren är ledig, ' +
            'så filen ofta finns när användaren klickar.',
        },
        {
          lines: '13',
          text:
            'Första anropet väntar på filen, om den inte redan är hämtad, och skapar tjänsten. ' +
            'Senare anrop får samma instans.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Anropa inject() i en metod',
      description:
        'En metod körs inte i en injektionskontext, så <code>inject()</code> ger ' +
        '<code>NG0203</code>. Hämta beroendet i ett fält.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export class Checkout {
  protected pay(): void {
    const payments = inject(PaymentService);
    payments.charge(this.total());
  }
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export class Checkout {
  private readonly payments = inject(PaymentService);

  protected pay(): void {
    this.payments.charge(this.total());
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Konstruktorinjektion i en @Service',
      description:
        '<code>@Service</code> stöder bara <code>inject()</code>. Har klassen parametrar i ' +
        'konstruktorn, även ärvda från en basklass, stoppar kompilatorn bygget med felet ' +
        '<code>NG2028</code>: <em>@Service class cannot use constructor dependency injection</em>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `@Service()
export class OrderService {
  constructor(private http: HttpClient) {}
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `@Service()
export class OrderService {
  private readonly http = inject(HttpClient);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Lägga en rot-tjänst i en komponents providers',
      description:
        'En tjänst som redan finns i roten och läggs i en komponents <code>providers</code> får ' +
        'en ny instans för den komponenten och dess barn. Varukorgen töms då varje gång ' +
        'komponenten skapas, och resten av appen ser en annan korg.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-product-list',
  providers: [CartStore], // ny CartStore här
})
export class ProductList {
  private readonly cart = inject(CartStore);
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-product-list',
})
export class ProductList {
  private readonly cart = inject(CartStore); // appens CartStore
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma dekoratorn',
      description:
        'En klass utan <code>@Service</code> eller <code>@Injectable</code> och utan provider ger ' +
        '<code>NullInjectorError: No provider for …</code> när den injiceras.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export class PriceFormatter {
  format(value: number): string {
    return \`\${value} kr\`;
  }
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `@Service()
export class PriceFormatter {
  format(value: number): string {
    return \`\${value} kr\`;
  }
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Skriv nya tjänster med <code>@Service()</code> och hämta beroenden med ' +
        '<code>inject()</code>',
      'Hämta beroenden i fält, en gång, och gör dem <code>private readonly</code>',
      'Lägg återkommande inject-logik i egna funktioner med ' +
        '<code>assertInInjectionContext</code>',
      'Ladda tjänster som drar in stora bibliotek med <code>injectAsync()</code>',
    ],
    dont: [
      'Anropa <code>inject()</code> i metoder, livscykelmetoder eller funktioner som körs senare',
      'Lägg en rot-tjänst i en komponents <code>providers</code> om du inte vill ha en egen ' +
        'instans',
      'Använd konstruktorinjektion i ny kod',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'valj-tjanst',
      title: 'Välj rätt sorts tjänst',
      instructions:
        'Fyra situationer, fyra sätt att göra en tjänst tillgänglig. Välj det som passar bäst i ' +
        'varje situation. Du får veta direkt vad ditt val leder till. Få alla fyra rätt.',
      component: () => import('./tjanster-labb/service-choice-lab').then((m) => m.ServiceChoiceLab),
      hints: [
        'Ska alla dela samma instans, eller ska varje vy ha en egen?',
        'Vilket val gör att koden inte laddas förrän någon behöver den?',
        '<code>@Service</code> stöder bara <code>inject()</code>.',
      ],
      solution: [
        {
          name: 'losning.ts',
          language: 'typescript',
          code: `// 1. Varukorgen: en instans i roten.
@Service()
export class CartStore {}

// 2. Utkastet: en instans per redigeringsvy.
@Service({ autoProvided: false })
export class Draft {}
@Component({ selector: 'app-editor', providers: [Draft] })
export class Editor {}

// 3. Exportören: laddas först när den behövs.
private readonly exporter = injectAsync(() =>
  import('./excel-exporter').then((m) => m.ExcelExporter),
);

// 4. Den äldre tjänsten: konstruktorinjektion kräver @Injectable.
@Injectable({ providedIn: 'root' })
export class LegacyApi {
  constructor(private http: HttpClient) {}
}`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'service-ar',
        type: 'single',
        prompt: 'Vad motsvarar <code>@Service()</code>?',
        options: [
          { id: 'a', text: "<code>@Injectable({ providedIn: 'root' })</code>, med bara inject()" },
          { id: 'b', text: '<code>@Injectable()</code> utan provider' },
          { id: 'c', text: 'En ny instans för varje komponent som injicerar den' },
        ],
        correct: ['a'],
        explanation:
          '<code>@Service()</code> ger en instans i roten, som skapas när den behövs. Den stöder ' +
          'bara <code>inject()</code>, inte konstruktorinjektion.',
      },
      {
        id: 'kontext',
        type: 'multiple',
        prompt: 'Var fungerar <code>inject()</code>?',
        options: [
          { id: 'a', text: 'I en fältinitierare i en komponent' },
          { id: 'b', text: 'I en komponents konstruktor' },
          { id: 'c', text: 'I <code>ngOnInit</code>' },
          { id: 'd', text: 'I en <code>factory</code> för en <code>InjectionToken</code>' },
          { id: 'e', text: 'I en klickhanterare' },
        ],
        correct: ['a', 'b', 'd'],
        explanation:
          'Fältinitierare, konstruktorer och factory-funktioner körs i en injektionskontext. ' +
          'Livscykelmetoder och händelsehanterare gör det inte.',
      },
      {
        id: 'injectable-behovs',
        type: 'single',
        prompt: 'När behöver du fortfarande <code>@Injectable()</code>?',
        options: [
          { id: 'a', text: 'När tjänsten injicerar beroenden via konstruktorn' },
          { id: 'b', text: 'När tjänsten ska vara en enda instans i hela appen' },
          { id: 'c', text: 'När tjänsten använder signaler' },
        ],
        correct: ['a'],
        explanation:
          '<code>@Service</code> stöder bara <code>inject()</code>. Det behövs också för ' +
          '<code>useClass</code> m.fl. och andra räckvidder än roten.',
      },
      {
        id: 'providers-rot',
        type: 'single',
        prompt:
          '<code>CartStore</code> har <code>@Service()</code>. En komponent har ' +
          '<code>providers: [CartStore]</code>. Vad får komponenten?',
        options: [
          { id: 'a', text: 'En egen instans, som delas med dess barn' },
          { id: 'b', text: 'Appens gemensamma instans' },
          { id: 'c', text: 'Ett fel om att tjänsten finns på två ställen' },
        ],
        correct: ['a'],
        explanation:
          'Närmaste provider vinner. Komponentens provider skapar en ny instans för komponenten ' +
          'och allt under den.',
      },
      {
        id: 'inject-async',
        type: 'single',
        prompt: 'När hämtas koden för tjänsten här?',
        code: `private readonly exporter = injectAsync(
  () => import('./excel-exporter').then((m) => m.ExcelExporter),
);`,
        options: [
          { id: 'a', text: 'Första gången <code>this.exporter()</code> anropas' },
          { id: 'b', text: 'När komponenten skapas' },
          { id: 'c', text: 'När appen startar' },
        ],
        correct: ['a'],
        explanation:
          'Utan <code>prefetch</code> görs importen först när funktionen anropas. Med ' +
          '<code>prefetch: onIdle</code> hämtas den när webbläsaren är ledig.',
      },
    ],
  },
  summary: [
    '<code>@Service()</code> (Angular 22) är en rot-tjänst som använder <code>inject()</code>. ' +
      'Behåll <code>@Injectable()</code> för konstruktorinjektion och avancerade providers.',
    '<code>inject()</code> fungerar bara i en injektionskontext: fält, konstruktor och ' +
      'factory-funktioner.',
    '<code>factory</code> byter implementation; <code>autoProvided: false</code> låter dig ' +
      'välja var tjänsten finns.',
    'Egna <code>injectX()</code>-funktioner samlar återkommande logik.',
    '<code>injectAsync()</code> laddar en tjänst och dess bibliotek först när den behövs.',
  ],
  readMore: [
    {
      title: 'Creating and using services',
      url: 'https://angular.dev/guide/di/creating-and-using-services',
      source: 'guide',
      description: '@Service, @Injectable, factory och autoProvided.',
    },
    {
      title: 'Injection context',
      url: 'https://angular.dev/guide/di/dependency-injection-context',
      source: 'guide',
      description: 'Var inject() fungerar och runInInjectionContext.',
    },
    {
      title: 'Lazy loading services',
      url: 'https://angular.dev/guide/di/lazy-loading-services',
      source: 'guide',
      description: 'injectAsync och prefetch.',
    },
    {
      title: 'inject',
      url: 'https://angular.dev/api/core/inject',
      source: 'api',
    },
  ],
};
