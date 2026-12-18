import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om routing: routes, matchning, lat laddning, nästlade routes och navigering. */
export const lesson: Lesson = {
  id: 'routes-och-navigering',
  title: 'Routes, lat laddning och navigering',
  intro:
    'Routern avgör vilken komponent som visas för en URL. Du har säkert skrivit en ' +
    '<code>Routes</code>-lista förut. Här går vi igenom hur matchningen faktiskt går till, hur du ' +
    'delar upp appen med <dfn>lat laddning</dfn>, hur nästlade routes och ' +
    '<code>&lt;router-outlet&gt;</code> ' +
    'hänger ihop och hur du navigerar med länkar och kod, relativt och absolut.',
  objectives: [
    'Förutsäga vilken route som vinner för en URL utifrån ordningen i listan',
    'Ladda komponenter och hela delar av appen lat med loadComponent och loadChildren',
    'Bygga en layout med nästlade routes och en egen router-outlet',
    'Navigera relativt och absolut med routerLink och Router',
    'Markera aktiv länk på ett tillgängligt sätt med routerLinkActive och isActive()',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Första träffen vinner',
      paragraphs: [
        'Routern går igenom listan uppifrån och ner och stannar vid den första route vars ' +
          '<code>path</code> passar URL:en. Den letar inte efter den bästa träffen. ' +
          '<code>produkter/:id</code> passar <code>/produkter/ny</code> lika bra som ' +
          '<code>produkter/ny</code> gör, så den som står först vinner.',
        'Tumregeln är därför: statiska vägar före vägar med parametrar, och ' +
          '<code>**</code> sist. En parameter som <code>:id</code> matchar exakt ett segment, ' +
          'medan <code>**</code> matchar allt som är kvar.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en webbutiks routes',
      description:
        'Startsidan och produktlistan laddas direkt. Resten laddas först när användaren går dit.',
      files: [
        {
          name: 'app.routes.ts',
          language: 'typescript',
          code: `export const routes: Routes = [
  { path: '', component: Start, title: 'Start' },
  { path: 'produkter', component: Produktlista, title: 'Produkter' },
  {
    path: 'produkter/ny',
    loadComponent: () => import('./produkter/ny-produkt'),
    title: 'Ny produkt',
  },
  { path: 'produkter/:id', loadComponent: () => import('./produkter/produkt') },
  { path: 'konto', loadChildren: () => import('./konto/konto.routes') },
  { path: 'erbjudanden', redirectTo: '/produkter' },
  { path: '**', component: HittadesInte, title: 'Sidan finns inte' },
];`,
        },
        {
          name: 'ny-produkt.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-ny-produkt',
  templateUrl: './ny-produkt.html',
})
export default class NyProdukt {}`,
        },
        {
          name: 'app.config.ts',
          language: 'typescript',
          code: `export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes, withComponentInputBinding())],
};`,
        },
      ],
      notes: [
        {
          lines: '2-3',
          text:
            'Komponenter som anges med <code>component</code> hamnar i samma paket som ' +
            'route-listan. Bra för startsidan, som ändå behövs direkt.',
        },
        {
          lines: '4-8',
          text:
            '<code>produkter/ny</code> står före <code>produkter/:id</code>. I omvänd ordning ' +
            'skulle <code>ny</code> tolkas som ett id.',
        },
        {
          lines: '6',
          text:
            '<code>loadComponent</code> skapar ett eget JavaScript-paket som hämtas vid första ' +
            'besöket. Har filen en <code>default</code>-export räcker det att returnera ' +
            '<code>import()</code> direkt.',
        },
        {
          lines: '10',
          text:
            '<code>loadChildren</code> laddar en hel route-lista lat. Allt under ' +
            '<code>/konto</code> laddas först när användaren går dit.',
        },
        {
          lines: '11',
          text:
            'En <dfn>omdirigering</dfn> håller gamla länkar och bokmärken vid liv när en sida ' +
            'flyttar.',
        },
        {
          lines: '12',
          text: '<code>**</code> fångar allt som inte matchat. Den måste stå sist.',
        },
        {
          file: 'ny-produkt.ts',
          lines: '5',
          text: 'Med <code>export default</code> behövs ingen <code>.then(m => m.NyProdukt)</code>.',
        },
        {
          file: 'app.config.ts',
          lines: '2',
          text:
            '<code>withComponentInputBinding()</code> låter routern sätta inputs från ' +
            'URL:en. Det är ämnet för nästa lektion.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Sidtitlar',
      text:
        '<code>title</code> på en route sätter dokumentets titel när routen aktiveras. Titeln ' +
        'syns i fliken och historiken, och många <dfn>skärmläsare</dfn> läser ' +
        'upp den när den ändras, så ' +
        'ge varje sida en titel.',
    },
    {
      kind: 'explanation',
      title: 'Nästlade routes och router-outlet',
      paragraphs: [
        'En route med <code>children</code> visar sin egen komponent, och barnens komponent ' +
          'visas i en <code>&lt;router-outlet&gt;</code> inuti den. Det är så du bygger en ' +
          'layout som ligger kvar medan bara en del av sidan byts.',
        'När användaren går mellan två barn ligger föräldern kvar. Den skapas inte om, och ' +
          'dess <dfn>tillstånd</dfn> finns kvar.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: kontosidan med en egen meny',
      files: [
        {
          name: 'konto.routes.ts',
          language: 'typescript',
          code: `export default [
  {
    path: '',
    component: KontoLayout,
    children: [
      { path: '', redirectTo: 'profil', pathMatch: 'full' },
      { path: 'profil', component: Profil, title: 'Profil' },
      { path: 'ordrar', component: Ordrar, title: 'Ordrar' },
    ],
  },
] satisfies Routes;`,
        },
        {
          name: 'konto-layout.html',
          language: 'html',
          code: `<nav aria-label="Konto">
  <a routerLink="profil" routerLinkActive="aktiv" ariaCurrentWhenActive="page">Profil</a>
  <a routerLink="ordrar" routerLinkActive="aktiv" ariaCurrentWhenActive="page">Ordrar</a>
</nav>
<router-outlet />`,
        },
      ],
      notes: [
        {
          lines: '1',
          text:
            'En <code>default</code>-export gör att <code>loadChildren</code> kan returnera ' +
            '<code>import()</code> direkt, precis som för komponenter.',
        },
        {
          lines: '6',
          text:
            'En tom path med <code>redirectTo</code> måste ha <code>pathMatch</code>, annars ' +
            "stoppar Angular med ett konfigurationsfel. Med <code>'full'</code> gäller " +
            'omdirigeringen bara när inget mer följer efter <code>/konto</code>.',
        },
        {
          file: 'konto-layout.html',
          lines: '2-3',
          text:
            'Länkar utan inledande <code>/</code> är relativa till den route som visar ' +
            'komponenten, här <code>/konto</code>. <code>profil</code> blir alltså ' +
            '<code>/konto/profil</code>.',
        },
        {
          file: 'konto-layout.html',
          lines: '2',
          text:
            '<code>routerLinkActive</code> sätter klassen, men <code>aria-current</code> kommer ' +
            'bara med <code>ariaCurrentWhenActive</code>. Utan den märker en skärmläsare inte ' +
            'vilken sida som är aktiv.',
        },
        {
          file: 'konto-layout.html',
          lines: '5',
          text: 'Här visas <code>Profil</code> eller <code>Ordrar</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Navigera från kod',
      description:
        'Använd <code>routerLink</code> när användaren klickar på en länk. Navigera från kod när ' +
        'något annat ska hända först, till exempel att ett formulär sparas.',
      files: [
        {
          name: 'ordrar.ts',
          language: 'typescript',
          code: `export class Ordrar {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly retur = inject(ReturApi);

  protected readonly iKonto = isActive('/konto', this.router);

  async skapaRetur(orderId: string): Promise<void> {
    await this.retur.skapa(orderId);
    await this.router.navigate(['..', 'profil'], { relativeTo: this.route });
  }

  visaProdukt(id: string): void {
    this.router.navigate(['/produkter', id]);
  }

  sok(text: string): void {
    this.router.navigate(['/produkter'], { queryParams: { q: text } });
  }
}`,
        },
      ],
      notes: [
        {
          lines: '6',
          text:
            '<code>isActive()</code> ger en signal som är sann när URL:en är aktiv. Praktiskt när ' +
            'något annat än en länk ska markeras. Utan inställningar räcker det att URL:en ' +
            'börjar med <code>/konto</code>.',
        },
        {
          lines: '10',
          text:
            'Med <code>relativeTo</code> utgår vägen från den aktuella routen. ' +
            '<code>..</code> går upp en nivå i route-trädet, från <code>/konto/ordrar</code> till ' +
            '<code>/konto</code>.',
        },
        {
          lines: '14',
          text:
            'Ett inledande <code>/</code> gör vägen absolut. Parametrar läggs som egna element i ' +
            'listan, så routern kodar dem rätt.',
        },
        {
          lines: '18',
          text:
            '<dfn title="frågeparameter">Frågeparametrar</dfn> skickas med ' +
            '<code>queryParams</code> i stället för att byggas in i en sträng. Routern kodar värdet, så sökord med mellanslag eller <code>&amp;</code> ' +
            'blir rätt.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Parameter före statisk väg',
      description:
        'Routern väljer den första träffen. Här når ingen någonsin sidan för en ny produkt, ' +
        'eftersom <code>ny</code> blir ett id.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export const routes: Routes = [
  { path: 'produkter/:id', component: Produkt },
  { path: 'produkter/ny', component: NyProdukt }, // nås aldrig
];`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export const routes: Routes = [
  { path: 'produkter/ny', component: NyProdukt },
  { path: 'produkter/:id', component: Produkt },
];`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Inledande / tillsammans med relativeTo',
      description:
        'Börjar första elementet med <code>/</code> blir navigeringen absolut, och ' +
        '<code>relativeTo</code> ignoreras utan varning.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `// Går till /redigera, inte /produkter/42/redigera
this.router.navigate(['/redigera'], { relativeTo: this.route });`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `this.router.navigate(['redigera'], { relativeTo: this.route });`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Startlänken är alltid aktiv',
      description:
        '<code>routerLinkActive</code> räknar som standard en länk som aktiv när URL:en börjar ' +
        'med länkens väg. Alla URL:er börjar med <code>/</code>, så startlänken lyser jämt.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<a routerLink="/" routerLinkActive="aktiv">Start</a>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<a
  routerLink="/"
  routerLinkActive="aktiv"
  [routerLinkActiveOptions]="{ exact: true }"
  ariaCurrentWhenActive="page"
>
  Start
</a>`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'href i stället för routerLink',
      text:
        'En vanlig <code>&lt;a href="/konto"&gt;</code> laddar om hela sidan. Appen startar om ' +
        'och allt tillstånd som bara finns i minnet försvinner. Inom appen ska länkar alltid ha ' +
        '<code>routerLink</code>.',
    },
  ],
  bestPractice: {
    do: [
      'Ordna routes från mest till minst specifik och lägg <code>**</code> sist.',
      'Ladda allt lat utom de sidor som behövs direkt, gärna med <code>default</code>-export.',
      'Ge varje route en <code>title</code>.',
      'Sätt <code>ariaCurrentWhenActive="page"</code> tillsammans med ' +
        '<code>routerLinkActive</code>.',
      "Skicka parametrar som egna element: <code>['/produkter', id]</code>.",
    ],
    dont: [
      'Bygga URL:er genom att slå ihop strängar med användardata.',
      'Använda <code>href</code> för länkar inom appen.',
      'Ladda lat i många nivåer i varandra. Varje nivå blir en egen väntan.',
      'Kombinera ett inledande <code>/</code> med <code>relativeTo</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'ordning',
      title: 'Få rätt sida för varje URL',
      instructions:
        'Flytta routes upp och ner. Tabellen visar vilken komponent varje URL får, och när du ' +
        'väljer en URL ser du vilka routes routern prövade. Få alla fem URL:er att visa rätt sida.',
      component: () => import('./matchnings-labb/route-order-lab').then((m) => m.RouteOrderLab),
      hints: [
        'Välj <code>/produkter/ny</code> och se vilken route som vinner.',
        'Statiska vägar ska stå före vägar med parametrar.',
      ],
      solution: [
        {
          name: 'app.routes.ts',
          language: 'typescript',
          code: `export const routes: Routes = [
  { path: '', component: Start },
  { path: 'produkter/ny', component: NyProdukt },
  { path: 'produkter/:id', component: Produkt },
  { path: 'produkter', component: Produktlista },
  { path: '**', component: HittadesInte },
];`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'forsta-traffen',
        type: 'single',
        prompt: 'Vilken komponent visas för <code>/anvandare/ny</code>?',
        code: `const routes: Routes = [
  { path: 'anvandare/:id', component: Anvandare },
  { path: 'anvandare/ny', component: NyAnvandare },
  { path: '**', component: HittadesInte },
];`,
        options: [
          { id: 'a', text: '<code>Anvandare</code> med id <code>ny</code>' },
          { id: 'b', text: '<code>NyAnvandare</code>, eftersom den är mest specifik' },
          { id: 'c', text: '<code>HittadesInte</code>' },
        ],
        correct: ['a'],
        explanation:
          'Routern väljer den första route som passar, inte den mest specifika. Flytta ' +
          '<code>anvandare/ny</code> först.',
      },
      {
        id: 'default-export',
        type: 'single',
        prompt:
          "När räcker det att skriva <code>loadComponent: () =&gt; import('./profil')</code>?",
        options: [
          { id: 'a', text: 'När komponenten är <code>export default</code>' },
          { id: 'b', text: 'Alltid, routern hittar första komponenten i filen' },
          { id: 'c', text: 'Bara om filen heter samma som komponenten' },
        ],
        correct: ['a'],
        explanation:
          'Utan <code>default</code>-export måste du välja klassen själv: ' +
          '<code>.then(m =&gt; m.Profil)</code>.',
      },
      {
        id: 'relativ-lank',
        type: 'single',
        prompt:
          'En komponent visas för <code>/konto</code> och har länken ' +
          '<code>&lt;a routerLink="ordrar"&gt;</code>. Vart leder den?',
        options: [
          { id: 'a', text: '<code>/konto/ordrar</code>' },
          { id: 'b', text: '<code>/ordrar</code>' },
          { id: 'c', text: 'Till samma sida med <code>?ordrar</code>' },
        ],
        correct: ['a'],
        explanation: 'Utan inledande <code>/</code> är länken relativ till komponentens route.',
      },
      {
        id: 'aria-current',
        type: 'single',
        prompt: 'Vad krävs för att den aktiva länken ska få <code>aria-current="page"</code>?',
        options: [
          { id: 'a', text: '<code>ariaCurrentWhenActive="page"</code>' },
          { id: 'b', text: 'Inget, <code>routerLinkActive</code> sätter det automatiskt' },
          { id: 'c', text: '<code>[routerLinkActiveOptions]="{ exact: true }"</code>' },
        ],
        correct: ['a'],
        explanation:
          '<code>routerLinkActive</code> sätter bara klasser. Attributet kommer från ' +
          '<code>ariaCurrentWhenActive</code>.',
      },
      {
        id: 'barn-byte',
        type: 'single',
        prompt:
          'Användaren går från <code>/konto/profil</code> till <code>/konto/ordrar</code>. Vad ' +
          'händer med <code>KontoLayout</code>?',
        options: [
          {
            id: 'a',
            text: 'Den ligger kvar, bara barnet i dess <code>&lt;router-outlet&gt;</code> byts',
          },
          { id: 'b', text: 'Den förstörs och skapas om' },
          { id: 'c', text: 'Den laddas ner på nytt' },
        ],
        correct: ['a'],
        explanation:
          'Föräldern matchar fortfarande, så routern återanvänder den och byter bara innehållet ' +
          'i <code>&lt;router-outlet&gt;</code>.',
      },
    ],
  },
  summary: [
    'Routern väljer den första route som passar. Statiska vägar före parametrar, ' +
      '<code>**</code> sist.',
    '<code>loadComponent</code> och <code>loadChildren</code> delar upp appen i paket som ' +
      'hämtas vid behov.',
    'Barn visas i förälderns <code>&lt;router-outlet&gt;</code>, och föräldern ligger kvar när ' +
      'man byter mellan barnen.',
    'Länkar och <code>relativeTo</code> utan inledande <code>/</code> är relativa till den ' +
      'aktuella routen.',
    'Kombinera <code>routerLinkActive</code> med <code>ariaCurrentWhenActive</code>, och ' +
      'använd <code>isActive()</code> när du behöver en signal.',
  ],
  readMore: [
    {
      title: 'Define routes',
      url: 'https://angular.dev/guide/routing/define-routes',
      source: 'guide',
      description: 'Parametrar, jokertecken, matchningsordning, titlar och nästlade routes.',
    },
    {
      title: 'Route loading strategies',
      url: 'https://angular.dev/guide/routing/loading-strategies',
      source: 'guide',
      description: 'loadComponent, loadChildren och när lat laddning lönar sig.',
    },
    {
      title: 'Show routes with outlets',
      url: 'https://angular.dev/guide/routing/show-routes-with-outlets',
      source: 'guide',
    },
    {
      title: 'Navigate to routes',
      url: 'https://angular.dev/guide/routing/navigate-to-routes',
      source: 'guide',
      description: 'routerLink, Router.navigate, relativeTo och navigateByUrl.',
    },
    {
      title: 'RouterLinkActive',
      url: 'https://angular.dev/api/router/RouterLinkActive',
      source: 'api',
    },
  ],
};
