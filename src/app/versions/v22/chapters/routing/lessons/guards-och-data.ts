import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om routing: guards, resolvers, route-resources och felgränser. */
export const lesson: Lesson = {
  id: 'guards-och-data',
  title: 'Guards, resolvers och route-resources',
  intro:
    'Innan en ny sida visas kan routern fråga om användaren får gå dit, om hen får lämna sidan ' +
    'hen är på och vilken data sidan behöver. Lektionen går igenom guards som funktioner, ' +
    'resolvers och de nya route-resources i Angular 22, som hämtar data parallellt och låter ' +
    'sidan visas innan allt har kommit.',
  objectives: [
    'Välja rätt sorts guard: canMatch, canActivate, canActivateChild eller canDeactivate',
    'Omdirigera från en guard med UrlTree eller RedirectCommand',
    'Hämta data före navigeringen med en resolver och ta emot den som input',
    'Hämta data parallellt med route-resources och låta delar ladda i bakgrunden med nonBlocking',
  ],
  walkthrough: [
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Guards är inte säkerhet',
      text:
        'All kod i webbläsaren kan ändras av användaren. En guard styr vad som visas, men ' +
        'servern måste alltid kontrollera behörigheten själv.',
    },
    {
      kind: 'explanation',
      title: 'Fyra sorters guards',
      paragraphs: [
        '<strong>canMatch</strong> körs medan routern letar efter en matchande route. Svarar ' +
          'den <code>false</code> prövas nästa route i listan, och en ' +
          '<code>loadChildren</code> bakom den laddas aldrig ner.',
        '<strong>canActivate</strong> och <strong>canActivateChild</strong> körs när routen ' +
          'har matchat. <code>canActivateChild</code> sitter på en förälder och körs för varje ' +
          'barn under den. <strong>canDeactivate</strong> körs på sidan man lämnar och får ' +
          'komponenten som argument.',
        'En guard kan svara <code>true</code>, <code>false</code>, en <code>UrlTree</code> ' +
          'eller ett <code>RedirectCommand</code>, direkt eller som Promise eller Observable. ' +
          'De två sista avbryter navigeringen och startar en ny dit de pekar.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: inloggning, admin och osparade ändringar',
      files: [
        {
          name: 'guards.ts',
          language: 'typescript',
          code: `export const inloggadGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  if (auth.inloggad()) return true;
  return router.createUrlTree(['/logga-in'], { queryParams: { tillbaka: state.url } });
};

export const adminGuard: CanMatchFn = () => inject(Auth).arAdmin();

export const osparatGuard: CanDeactivateFn<{ harOsparat(): boolean }> = (component) =>
  !component.harOsparat() || confirm('Du har osparade ändringar. Vill du lämna sidan?');`,
        },
        {
          name: 'app.routes.ts',
          language: 'typescript',
          code: `export const routes: Routes = [
  { path: 'admin', canMatch: [adminGuard], loadChildren: () => import('./admin/admin.routes') },
  { path: 'admin', component: IngenBehorighet },
  { path: 'konto', canActivate: [inloggadGuard], loadChildren: () => import('./konto/konto.routes') },
  {
    path: 'produkter/:id/redigera',
    loadComponent: () => import('./produkter/redigera'),
    canDeactivate: [osparatGuard],
  },
];`,
        },
      ],
      notes: [
        {
          lines: '1',
          text:
            'Guards är vanliga funktioner. De körs i en <dfn>injektionskontext</dfn>, så ' +
            '<code>inject()</code> fungerar direkt.',
        },
        {
          lines: '5',
          text:
            'Returnera en <code>UrlTree</code> för att skicka användaren vidare. ' +
            '<code>state.url</code> är dit hen var på väg, så inloggningen kan skicka tillbaka.',
        },
        {
          lines: '8',
          text:
            'En signal eller ett vanligt värde räcker när svaret finns direkt. Returnera ett ' +
            'Promise eller en Observable när det måste hämtas.',
        },
        {
          lines: '10-11',
          text:
            'Typparametern beskriver bara vad guarden behöver av komponenten, så den fungerar ' +
            'för alla sidor med <code>harOsparat()</code>.',
        },
        {
          file: 'app.routes.ts',
          lines: '2-3',
          text:
            'Är användaren inte admin går routern vidare till nästa <code>admin</code>-route. ' +
            'Adminkoden laddas aldrig ner.',
        },
        {
          file: 'app.routes.ts',
          lines: '4',
          text:
            '<code>canActivate</code> körs först när routen har matchat, och för att matcha ' +
            'hämtar routern <code>loadChildren</code>. Kontokoden laddas alltså ner även för den ' +
            'som inte är inloggad. Det gör inget här, men se Vanliga misstag.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: omdirigera med RedirectCommand',
      description:
        'Ett <code>RedirectCommand</code> pekar på en <code>UrlTree</code> precis som när du ' +
        'returnerar en, men tar också navigeringsinställningar som andra argument.',
      files: [
        {
          name: 'guards.ts',
          language: 'typescript',
          code: `export const inloggadGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  if (inject(Auth).inloggad()) return true;
  return new RedirectCommand(router.parseUrl('/logga-in'), {
    skipLocationChange: true,
    state: { tillbaka: state.url },
  });
};`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            '<code>router.parseUrl()</code> gör om texten till en <code>UrlTree</code>, som ' +
            '<code>RedirectCommand</code> tar som första argument.',
        },
        {
          lines: '5-6',
          text:
            'Med <code>skipLocationChange</code> visas inloggningen men adressfältet behåller ' +
            'URL:en användaren försökte nå. <code>state</code> följer med navigeringen.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Flera guards i samma lista',
      text:
        'Guards i en lista startar i ordning men väntar inte på varandra. Navigeringen ' +
        'fortsätter bara om alla svarar <code>true</code>. Annars gäller svaret från den första ' +
        'i listan som inte gjorde det, även om en senare blev klar tidigare. En guard får alltså ' +
        'inte räkna med att en tidigare guard redan har laddat något.',
    },
    {
      kind: 'explanation',
      title: 'Resolvers',
      paragraphs: [
        'En resolver hämtar data innan routen aktiveras. Komponenten får datan direkt och ' +
          'behöver ingen laddningsvy. Priset är att användaren väntar på den gamla sidan medan ' +
          'datan hämtas.',
        'Resolvers i nästlade routes körs en nivå i taget, från förälder till barn. Tar ' +
          'föräldern 200 ms och barnet 300 ms väntar användaren 500 ms, även om barnet inte ' +
          'behöver förälderns data.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: hämta produkten före navigeringen',
      files: [
        {
          name: 'produkt.resolver.ts',
          language: 'typescript',
          code: `export const produktResolver: ResolveFn<Produkt> = (route) =>
  inject(Katalog).hamta(route.paramMap.get('id')!);`,
        },
        {
          name: 'app.routes.ts',
          language: 'typescript',
          code: `{
  path: 'produkter/:id',
  loadComponent: () => import('./produkter/produktsida'),
  resolve: { produkt: produktResolver },
}`,
        },
        {
          name: 'produktsida.ts',
          language: 'typescript',
          code: `export default class Produktsida {
  readonly produkt = input.required<Produkt>();
}`,
        },
      ],
      notes: [
        {
          lines: '2',
          text:
            'Resolvern får routens snapshot för den nya URL:en och returnerar ett värde, ett ' +
            'Promise eller en Observable.',
        },
        {
          file: 'app.routes.ts',
          lines: '4',
          text: 'Nyckeln <code>produkt</code> blir namnet på inputen.',
        },
        {
          file: 'produktsida.ts',
          lines: '2',
          text:
            'Med <code>withComponentInputBinding()</code> kommer den hämtade datan som input. ' +
            'Den finns alltid när komponenten visas.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Route-resources',
      paragraphs: [
        'En <code>resource()</code> hämtar data asynkront och visar resultatet som signaler. ' +
          'Du ger den <code>params</code>, en funktion som läser de signaler hämtningen beror ' +
          'på, och <code>loader</code>, som gör själva hämtningen. Ändras ' +
          '<code>params</code> hämtas datan om. Resultatet läser du med <code>value()</code>, ' +
          'och <code>hasValue()</code> och <code>isLoading()</code> berättar om det finns ett ' +
          'värde och om en hämtning pågår. Kapitlet "HTTP och data" går igenom ' +
          '<code>resource()</code> på djupet.',
        'Route-resources kom i Angular 22.2 och är i developer preview. I stället för ' +
          '<code>resolve</code> ger du routen en funktion <code>resources</code> som ' +
          'returnerar <code>resource()</code>-objekt. Funktionen får routens parametrar som ' +
          'signaler och körs i en injektionskontext.',
        'Alla nivåer startar samtidigt, så navigeringen tar bara så lång tid som den ' +
          'långsammaste. Som standard väntar routern på varje resource och binder dess värde ' +
          'till inputen. Lindar du en resource i <code>nonBlocking()</code> visas sidan direkt, ' +
          'och inputen får hela <code>Resource</code>-objektet så att komponenten kan visa att ' +
          'den laddar.',
        'Läser en resource en signal i appen, till exempel ett filter, hämtas datan om när ' +
          'signalen ändras, utan någon navigering. <code>reload()</code> gör samma sak på ' +
          'begäran.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: produkten direkt, recensionerna i bakgrunden',
      files: [
        {
          name: 'app.config.ts',
          language: 'typescript',
          code: `provideRouter(routes, withComponentInputBinding(), withRouterResources())`,
        },
        {
          name: 'app.routes.ts',
          language: 'typescript',
          code: `{
  path: 'produkter/:id',
  loadComponent: () => import('./produkter/produktsida'),
  resources: (ctx) => {
    const katalog = inject(Katalog);
    return {
      produkt: resource({
        params: () => ctx.params()['id'],
        loader: ({ params: id, abortSignal }) => katalog.hamta(id, abortSignal),
      }),
      recensioner: nonBlocking(
        resource({
          params: () => ctx.params()['id'],
          loader: ({ params: id, abortSignal }) => katalog.recensioner(id, abortSignal),
        }),
      ),
    };
  },
}`,
        },
        {
          name: 'produktsida.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-produktsida',
  template: \`
    <h1>{{ produkt().namn }}</h1>
    @if (recensioner().isLoading()) {
      <app-skelett rader="3" />
    } @else if (recensioner().hasValue()) {
      @for (recension of recensioner().value(); track recension.id) {
        <app-recension [recension]="recension" />
      }
    } @else if (recensioner().error()) {
      <p>Recensionerna kunde inte hämtas.</p>
    }
  \`,
})
export default class Produktsida {
  readonly produkt = input.required<Produkt>();
  readonly recensioner = input.required<Resource<Recension[]>>();
}`,
        },
      ],
      notes: [
        {
          file: 'app.config.ts',
          lines: '1',
          text: 'Route-resources måste slås på med <code>withRouterResources()</code>.',
        },
        {
          file: 'app.routes.ts',
          lines: '5',
          text: 'Funktionen körs i en injektionskontext, så <code>inject()</code> fungerar.',
        },
        {
          file: 'app.routes.ts',
          lines: '8',
          text:
            'Läs exakt den parameter du behöver. <code>ctx.params()</code> är ett nytt objekt ' +
            'vid varje navigering, så att returnera hela objektet hämtar om datan varje gång.',
        },
        {
          file: 'app.routes.ts',
          lines: '9',
          text:
            'Skicka vidare <code>abortSignal</code>. Byter användaren sida innan svaret kommit ' +
            'avbryts anropet.',
        },
        {
          file: 'app.routes.ts',
          lines: '11-16',
          text: '<code>nonBlocking()</code>: routen väntar inte på recensionerna.',
        },
        {
          file: 'produktsida.ts',
          lines: '5-13',
          text:
            'En <code>nonBlocking</code>-resource kan fortfarande misslyckas. Visa laddning, ' +
            'värde och fel, annars blir sidan bara tom när hämtningen går fel.',
        },
        {
          file: 'produktsida.ts',
          lines: '17-18',
          text:
            'En blockerande resource ger värdet, <code>Produkt</code>. En ' +
            '<code>nonBlocking</code> ger <code>Resource&lt;Recension[]&gt;</code>.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Visa att något händer',
      text:
        '<code>Router.currentNavigation()</code> är en signal som inte är <code>null</code> ' +
        'medan en navigering pågår. Använd den för en laddningsrad när resolvers eller ' +
        'blockerande resources gör att användaren får vänta.',
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Felgränser för routes',
      text:
        'Angular 22.3 har <dfn title="felgräns">felgränser</dfn> för routes, i developer ' +
        'preview. Med ' +
        '<code>withErrorBoundaries()</code> i <code>provideRouter</code> kan en route få ett ' +
        '<code>errorComponent</code> som visas i stället för sidan om den kastar ett fel när ' +
        'den skapas eller renderas. Resten av appen fungerar som vanligt. Fel i guards och ' +
        'resolvers fångas inte där, de avbryter navigeringen.',
    },
  ],
  pitfalls: [
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Tro att canActivate hindrar nedladdningen',
      text:
        'Routern måste ladda en <code>loadChildren</code> för att se om något av barnen ' +
        'matchar, och det sker innan <code>canActivate</code> körs. Koden bakom routen laddas ' +
        'alltså ner även när guarden säger nej. <code>canMatch</code> körs under matchningen, ' +
        'innan något laddas, så med den laddas koden bara ner för den som får komma in.',
    },
    {
      kind: 'code',
      title: 'Returnera false och navigera själv',
      description:
        'Två navigeringar startar efter varandra, och routern vet inte att den första ska ' +
        'ersättas av den andra. Returnera en <code>UrlTree</code> eller ett ' +
        '<code>RedirectCommand</code> i stället.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export const inloggadGuard: CanActivateFn = () => {
  if (inject(Auth).inloggad()) return true;
  inject(Router).navigate(['/logga-in']);
  return false;
};`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export const inloggadGuard: CanActivateFn = () => {
  if (inject(Auth).inloggad()) return true;
  return inject(Router).parseUrl('/logga-in');
};`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'En Observable som aldrig ger något värde',
      description:
        'Routern väntar på första värdet. Avslutas en Observable utan att ha gett något, till ' +
        'exempel när en interceptor avbryter anropet, misslyckas navigeringen med ' +
        '<code>EmptyError</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export const arAdminGuard: CanActivateFn = () =>
  inject(Behorighet).hamtaRoller().pipe(map((roller) => roller.includes('admin')));`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export const arAdminGuard: CanActivateFn = () =>
  inject(Behorighet)
    .hamtaRoller()
    .pipe(
      map((roller) => roller.includes('admin')),
      defaultIfEmpty(false),
    );`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Läsa förälderns resources direkt',
      description:
        'Förälderns resources finns inte när barnets <code>resources</code>-funktion körs, ' +
        'eftersom alla nivåer startar samtidigt. Läs dem inuti <code>params</code>, där ' +
        '<code>chain()</code> väntar in föräldern. <code>ctx.resources()</code> kom i Angular ' +
        '22.3, en version efter route-resources, och är i developer preview.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `resources: (ctx) => {
  const { projekt } = ctx.resources(); // kastar ett fel
  return { /* ... */ };
},`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `resources: (ctx) => ({
  medlemmar: resource({
    params: ({ chain }) => chain(ctx.resources()['projekt'] as Resource<Projekt>).id,
    loader: ({ params: projektId }) => hamtaMedlemmar(projektId),
  }),
}),`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Skriv guards och resolvers som funktioner och hämta beroenden med <code>inject()</code>.',
      'Omdirigera med <code>UrlTree</code> eller <code>RedirectCommand</code>.',
      'Använd <code>canMatch</code> för att välja mellan routes och slippa ladda ner kod i ' +
        'onödan.',
      'Låt data som inte behövs direkt ladda i bakgrunden med <code>nonBlocking()</code>.',
      'Visa en laddningsindikator med <code>currentNavigation()</code> när användaren får vänta.',
    ],
    dont: [
      'Lita på guards som skydd. Servern ska alltid kontrollera behörigheten.',
      'Returnera <code>false</code> och navigera själv i en guard.',
      'Låta en guard bero på att en annan guard i samma lista har körts.',
      'Lägga långsamma resolvers i flera nivåer under varandra.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'vattenfall',
      title: 'Visa sidan inom 200 ms',
      instructions:
        'Tre nästlade routes hämtar data. Tidslinjen visar när varje nivå är klar och den ' +
        'streckade linjen när sidan visas. Välj sätt att hämta och markera nivåer som ' +
        '<code>nonBlocking</code> tills sidan visas efter högst 200 ms. Markera så få nivåer ' +
        'som möjligt: en <code>nonBlocking</code>-nivå kräver att komponenten själv visar ' +
        'laddning. Se också vilken typ komponentens input får.',
      component: () => import('./vattenfall-labb/waterfall-lab').then((m) => m.WaterfallLab),
      hints: [
        'Resolvers väntar på varandra. Resources startar samtidigt.',
        'Med resources väntar routern på den långsammaste blockerande nivån.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'can-match',
        type: 'single',
        prompt: 'Vad händer när en <code>canMatch</code>-guard svarar <code>false</code>?',
        options: [
          { id: 'a', text: 'Routern prövar nästa route i listan' },
          { id: 'b', text: 'Navigeringen avbryts' },
          { id: 'c', text: 'Routen laddas men visas inte' },
        ],
        correct: ['a'],
        explanation:
          'Det skiljer <code>canMatch</code> från de andra guards. Två routes med samma path ' +
          'kan på så sätt visa olika komponenter.',
      },
      {
        id: 'omdirigera',
        type: 'single',
        prompt: 'Hur skickar en guard användaren till inloggningen?',
        options: [
          {
            id: 'a',
            text: 'Returnerar en <code>UrlTree</code> eller ett <code>RedirectCommand</code>',
          },
          {
            id: 'b',
            text: 'Anropar <code>router.navigate()</code> och returnerar <code>false</code>',
          },
          { id: 'c', text: 'Kastar ett fel som fångas av <code>errorComponent</code>' },
        ],
        correct: ['a'],
        explanation:
          'Routern avbryter då navigeringen och startar en ny, i stället för att två ' +
          'navigeringar konkurrerar.',
      },
      {
        id: 'resolver-tid',
        type: 'single',
        prompt:
          'Förälderns resolver tar 200 ms och barnets 300 ms. Barnet behöver inte förälderns ' +
          'data. Hur länge väntar användaren?',
        options: [
          { id: 'a', text: '500 ms' },
          { id: 'b', text: '300 ms' },
          { id: 'c', text: '200 ms' },
        ],
        correct: ['a'],
        explanation: 'Resolvers körs en nivå i taget. Med route-resources hade det tagit 300 ms.',
      },
      {
        id: 'non-blocking-typ',
        type: 'single',
        prompt:
          'Routen har <code>recensioner: nonBlocking(resource(...))</code>. Vad får ' +
          'komponentens input <code>recensioner</code>?',
        options: [
          { id: 'a', text: 'Ett <code>Resource</code>-objekt med status och värde' },
          { id: 'b', text: 'Värdet, när det har laddats' },
          { id: 'c', text: '<code>undefined</code> tills värdet har laddats' },
        ],
        correct: ['a'],
        explanation:
          'Sidan visas innan datan finns, så komponenten får hela resursen och kan visa ' +
          'laddning och fel själv.',
      },
      {
        id: 'guards-parallellt',
        type: 'single',
        prompt:
          '<code>canActivate: [laddaAnvandare, arAdmin]</code>. <code>arAdmin</code> läser ' +
          'användaren som <code>laddaAnvandare</code> hämtar. Vad är problemet?',
        options: [
          { id: 'a', text: 'Guards väntar inte på varandra, så användaren kanske inte finns än' },
          { id: 'b', text: 'Inget, guards körs alltid en i taget' },
          { id: 'c', text: 'Bara den första guarden körs' },
        ],
        correct: ['a'],
        explanation:
          'Guards i samma lista startar utan att vänta på varandra. Lägg hämtningen i en tjänst ' +
          'som båda använder, eller gör en guard av de två.',
      },
    ],
  },
  summary: [
    '<code>canMatch</code> väljer bland routes, <code>canActivate</code> och ' +
      '<code>canActivateChild</code> släpper in, <code>canDeactivate</code> släpper ut.',
    'Omdirigera från guards med <code>UrlTree</code> eller <code>RedirectCommand</code>.',
    'Resolvers hämtar data före navigeringen, en nivå i taget.',
    'Route-resources hämtar parallellt, och <code>nonBlocking()</code> låter sidan visas medan ' +
      'datan laddar.',
    'Guards styr vad som visas. Behörighet kontrolleras alltid på servern.',
  ],
  readMore: [
    {
      title: 'Control route access with guards',
      url: 'https://angular.dev/guide/routing/route-guards',
      source: 'guide',
      description: 'De fyra sorternas guards, returtyper och ordning.',
    },
    {
      title: 'Data resolvers',
      url: 'https://angular.dev/guide/routing/data-resolvers',
      source: 'guide',
    },
    {
      title: 'Data fetching with resources',
      url: 'https://angular.dev/guide/routing/data-fetching-with-resources',
      source: 'guide',
      description: 'Route-resources, nonBlocking, chain() och reload().',
    },
    {
      title: 'Error boundaries in routing',
      url: 'https://angular.dev/guide/routing/error-boundaries',
      source: 'guide',
    },
  ],
};
