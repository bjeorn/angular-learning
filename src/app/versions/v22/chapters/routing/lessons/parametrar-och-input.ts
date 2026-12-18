import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om routing: läsa parametrar, frågeparametrar och data som inputs. */
export const lesson: Lesson = {
  id: 'parametrar-och-input',
  title: 'Parametrar som inputs',
  intro:
    'Med <code>withComponentInputBinding()</code> sätter routern parametrar, ' +
    '<dfn title="frågeparameter">frågeparametrar</dfn> och route-data direkt på komponentens ' +
    'inputs. Du slipper prenumerera på ' +
    '<code>ActivatedRoute</code>, och eftersom inputs är signaler hänger allt som räknas fram ' +
    'ur dem med när URL:en ändras. Lektionen visar hur <dfn title="bindning">bindningen</dfn> ' +
    'fungerar, vad som händer när ' +
    'samma komponent återanvänds och vad som ändrades i Angular 22.',
  objectives: [
    'Ta emot parametrar, frågeparametrar och data som inputs',
    'Förklara varför en routad komponent kan återanvändas och vad det betyder för koden',
    'Hantera frågeparametrar som saknas eller måste göras om till tal',
    'Läsa förälderns parametrar i ett barn med Angular 22:s standardinställning',
    'Ändra frågeparametrar utan att tappa de andra',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Så binder routern inputs',
      paragraphs: [
        'När <code>withComponentInputBinding()</code> finns i <code>provideRouter</code> letar ' +
          'routern efter inputs med samma namn som en nyckel i routens <dfn>tillstånd</dfn>. ' +
          'Det gäller bara komponenten som visas i <code>&lt;router-outlet&gt;</code>, inte komponenter ' +
          'längre ner i dess mall.',
        'Finns samma namn på flera ställen vinner det första i den här ordningen: ' +
          'route-resources, <code>data</code> och resolvers, parametrar i vägen, sist ' +
          'frågeparametrar. Med standardinställningen får en input som inte matchar något ' +
          '<code>undefined</code>, så att inget gammalt värde ligger kvar från förra URL:en.',
        'Angular 22 lade till inställningen ' +
          '<code>withComponentInputBinding({ unmatchedInputBehavior: ' +
          "'undefinedIfStale' })</code>. Då sätter routern bara <code>undefined</code> på en " +
          'input som tidigare har fått ett värde från routern medan komponenten visats. En input ' +
          'som routern aldrig har satt behåller sitt standardvärde. Standardvärdet för ' +
          "inställningen är <code>'alwaysUndefined'</code>.",
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: produktsidan',
      description:
        'URL:en <code>/produkter/42?flik=recensioner</code> ger <code>id</code> och ' +
        '<code>flik</code>. <code>sidtyp</code> kommer från routens <code>data</code>.',
      files: [
        {
          name: 'app.routes.ts',
          language: 'typescript',
          code: `{
  path: 'produkter/:id',
  loadComponent: () => import('./produkter/produkt'),
  data: { sidtyp: 'produkt' },
}`,
        },
        {
          name: 'produkt.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-produkt',
  imports: [RouterLink],
  templateUrl: './produkt.html',
})
export default class Produkt {
  readonly id = input.required<string>();
  readonly flik = input<'info' | 'recensioner'>();
  readonly sidtyp = input<string>();

  private readonly katalog = inject(Katalog);
  protected readonly produkt = computed(() => this.katalog.hitta(this.id()));
  protected readonly aktivFlik = computed(() => this.flik() ?? 'info');
  protected readonly nastaId = computed(() => Number(this.id()) + 1);
}`,
        },
        {
          name: 'produkt.html',
          language: 'html',
          code: `<h1>{{ produkt()?.namn }}</h1>

<nav aria-label="Flikar">
  <a [routerLink]="[]" [queryParams]="{ flik: 'info' }" queryParamsHandling="merge">Info</a>
  <a [routerLink]="[]" [queryParams]="{ flik: 'recensioner' }" queryParamsHandling="merge">
    Recensioner
  </a>
</nav>

<a [routerLink]="['/produkter', nastaId()]">Nästa produkt</a>`,
        },
      ],
      notes: [
        {
          file: 'produkt.ts',
          lines: '7',
          text:
            'Namnet matchar <code>:id</code> i vägen. Den finns alltid när routen matchar, så ' +
            '<code>input.required</code> passar.',
        },
        {
          file: 'produkt.ts',
          lines: '8',
          text:
            'En frågeparameter kan saknas. Då sätter routern <code>undefined</code>, så typen ' +
            'måste tillåta det.',
        },
        {
          file: 'produkt.ts',
          lines: '12-14',
          text:
            'Allt som beror på URL:en räknas fram med <code>computed</code>. Då stämmer det även ' +
            'när komponenten återanvänds för en ny produkt.',
        },
        {
          file: 'produkt.html',
          lines: '4-7',
          text:
            '<code>[routerLink]="[]"</code> pekar på den aktuella sidan. Med ' +
            '<code>queryParamsHandling="merge"</code> behålls andra frågeparametrar, som ' +
            '<code>?sortering</code>.',
        },
        {
          file: 'produkt.html',
          lines: '10',
          text:
            'Länken leder till samma route med ett annat id. Komponenten ligger kvar och får ' +
            'bara ett nytt värde på <code>id</code>.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Samma komponent, nya inputs',
      paragraphs: [
        'Går användaren från <code>/produkter/42</code> till <code>/produkter/43</code> matchar ' +
          'samma route. Routern behåller då komponenten och uppdaterar bara dess inputs. ' +
          'Konstruktorn och <code>ngOnInit</code> körs inte igen.',
        'Kod som läser en parameter en enda gång visar därför fel produkt efter bytet. Läs ' +
          'parametrar som signaler och räkna fram resten med <code>computed</code>, ' +
          '<code>linkedSignal</code> eller en <code>resource</code> som har parametern i ' +
          '<code>params</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Frågeparametrar som tal',
      description:
        'Allt i URL:en är text. En <code>transform</code> gör om värdet och ger ett standardvärde ' +
        'när parametern saknas.',
      files: [
        {
          name: 'produktlista.ts',
          language: 'typescript',
          code: `function sidnummer(value: string | undefined): number {
  const sida = Number(value);
  return Number.isInteger(sida) && sida > 0 ? sida : 1;
}

export default class Produktlista {
  readonly sida = input(1, { transform: sidnummer });
  readonly q = input<string>();

  private readonly router = inject(Router);

  protected gaTillSida(sida: number): void {
    this.router.navigate([], { queryParams: { sida }, queryParamsHandling: 'merge' });
  }
}`,
        },
      ],
      notes: [
        {
          lines: '1-4',
          text:
            'Transformen tar emot det routern skickar, en sträng eller <code>undefined</code>, ' +
            'och ger alltid ett giltigt sidnummer.',
        },
        {
          lines: '7',
          text:
            'Inputens värde är <code>number</code>. Standardvärdet gäller bara tills routern ' +
            'sätter något, och med standardinställningen sätter routern alltid något, därför ' +
            'behövs transformen.',
        },
        {
          lines: '13',
          text:
            "Tomma kommandon och <code>'merge'</code> byter sida men behåller sökordet " +
            '<code>q</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Förälderns parametrar i barnet',
      description:
        'Sedan Angular 22 ärver ett barn alla parametrar och all data från sina föräldrar. ' +
        'Tidigare ärvde barnet bara om det självt hade tom path, eller om föräldern saknade ' +
        'komponent (ingen <code>component</code> eller <code>loadComponent</code>).',
      files: [
        {
          name: 'projekt.routes.ts',
          language: 'typescript',
          code: `export default [
  {
    path: ':projektId',
    component: ProjektLayout,
    children: [{ path: 'uppgifter/:uppgiftId', component: Uppgift }],
  },
] satisfies Routes;`,
        },
        {
          name: 'uppgift.ts',
          language: 'typescript',
          code: `export class Uppgift {
  readonly projektId = input.required<string>();
  readonly uppgiftId = input.required<string>();
}`,
        },
      ],
      notes: [
        {
          file: 'uppgift.ts',
          lines: '2',
          text:
            '<code>projektId</code> hör till föräldern men binds ändå, eftersom ' +
            "<code>paramsInheritanceStrategy</code> nu är <code>'always'</code> som standard.",
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Uppgraderar du från en äldre version?',
      text:
        'Barnets <code>params</code> och <code>data</code> innehåller nu även förälderns. Har ' +
        'barnet en input med samma namn som en parameter hos en förälder får den alltså ett ' +
        'värde där den förut fick <code>undefined</code>. Vill du ha det gamla beteendet ' +
        'sätter du <code>withRouterConfig({ paramsInheritanceStrategy: ' +
        "'emptyOnly' })</code>.",
    },
    {
      kind: 'code',
      title: 'Längre ner i trädet',
      description:
        'Bara den routade komponenten får inputs. Skicka värdet vidare som input, eller injicera ' +
        '<code>ActivatedRoute</code> och gör om dess observables till signaler.',
      files: [
        {
          name: 'filterpanel.ts',
          language: 'typescript',
          code: `export class Filterpanel {
  private readonly route = inject(ActivatedRoute);
  private readonly query = toSignal(this.route.queryParamMap, { requireSync: true });

  protected readonly kategori = computed(() => this.query().get('kategori') ?? 'alla');
}`,
        },
      ],
      notes: [
        {
          lines: '2',
          text:
            '<code>ActivatedRoute</code> är routen för närmaste <code>&lt;router-outlet&gt;</code> ' +
            'ovanför komponenten.',
        },
        {
          lines: '3',
          text:
            '<code>queryParamMap</code> har alltid ett aktuellt värde, så ' +
            '<code>requireSync</code> fungerar och signalen saknar startvärdet ' +
            '<code>undefined</code>.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Läsa snapshot en gång',
      description:
        '<code>snapshot</code> är läget just när koden körs. När komponenten återanvänds för ' +
        'en ny produkt visar den fortfarande den gamla.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export default class Produkt {
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id')!;
  protected readonly produkt = inject(Katalog).hitta(this.id);
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export default class Produkt {
  readonly id = input.required<string>();
  private readonly katalog = inject(Katalog);
  protected readonly produkt = computed(() => this.katalog.hitta(this.id()));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Namnet matchar inte',
      description:
        'Routern binder på namn. Heter parametern <code>:produktId</code> men inputen ' +
        '<code>id</code> blir värdet <code>undefined</code>, utan felmeddelande.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `// { path: 'produkter/:produktId', ... }
export default class Produkt {
  readonly id = input<string>(); // alltid undefined
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `// { path: 'produkter/:produktId', ... }
export default class Produkt {
  readonly produktId = input.required<string>();
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Lita på standardvärdet',
      description:
        'Med standardinställningen sätter routern <code>undefined</code> när en frågeparameter ' +
        'saknas. Standardvärdet i <code>input()</code> skrivs då över, och typen ljuger.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly sortering = input('namn'); // blir undefined utan ?sortering`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly sortering = input('namn', {
  transform: (value: string | undefined) => value ?? 'namn',
});`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Slå på <code>withComponentInputBinding()</code> och ta emot routens tillstånd som inputs.',
      'Räkna fram allt som beror på URL:en med <code>computed</code>, ' +
        '<code>linkedSignal</code> eller <code>resource</code>.',
      'Låt typen för frågeparametrar innehålla <code>undefined</code>, eller använd en ' +
        '<code>transform</code>.',
      "Använd <code>queryParamsHandling: 'merge'</code> när en del av sidan ändrar en " +
        'frågeparameter.',
    ],
    dont: [
      'Läsa <code>snapshot</code> i konstruktorn för värden som kan ändras.',
      'Prenumerera på <code>ActivatedRoute</code> i den routade komponenten när en input räcker.',
      'Lita på standardvärdet i <code>input()</code> för frågeparametrar med ' +
        'standardinställningen för input-bindningen.',
      'Lägga tillstånd som ska kunna delas eller bokmärkas någon annanstans än i URL:en.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'vilka-inputs',
      title: 'Vilka värden får komponenten?',
      instructions:
        'Fem fall med en route-konfiguration och en URL. Förutsäg vilket värde routern sätter på ' +
        'varje input med <code>withComponentInputBinding()</code>. I det sista fallet navigerar ' +
        'användaren två gånger, och frågan gäller värdet efter den andra navigeringen.',
      component: () => import('./parametrar-labb/input-binding-lab').then((m) => m.InputBindingLab),
      hints: [
        'Vid samma namn: route-data går före parametrar i vägen, som går före frågeparametrar.',
        "Standardvärdet för <code>paramsInheritanceStrategy</code> är <code>'always'</code> sedan " +
          'Angular 22.',
        "Med <code>'undefinedIfStale'</code> spelar det roll om routern har satt inputen " +
          'tidigare medan komponenten visats.',
      ],
      solution: [
        {
          name: 'losning.txt',
          language: 'bash',
          code: `# 1. id = '42', flik = 'recensioner', sidtyp = 'produkt'
# 2. projektId = 'p7'
# 3. projektId = undefined ('emptyOnly' och föräldern har en komponent)
# 4. sortering = undefined ('alwaysUndefined' skriver över standardvärdet)
# 5. sortering = undefined (routern satte den förut), vy = 'lista' (aldrig satt)`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'ateranvand',
        type: 'single',
        prompt:
          'Användaren går från <code>/produkter/1</code> till <code>/produkter/2</code>. Vad ' +
          'händer med <code>Produkt</code>?',
        options: [
          { id: 'a', text: 'Den ligger kvar och får ett nytt värde på sin input' },
          { id: 'b', text: 'Den förstörs och skapas om, så konstruktorn körs igen' },
          { id: 'c', text: 'Inget, URL:en ändras men inte sidan' },
        ],
        correct: ['a'],
        explanation:
          'Samma route matchar, så routern återanvänder komponenten och uppdaterar bara ' +
          'inputs.',
      },
      {
        id: 'prioritet',
        type: 'single',
        prompt:
          'Routen är <code>produkter/:id</code> och URL:en <code>/produkter/7?id=9</code>. ' +
          'Vad får <code>id = input()</code>?',
        options: [
          { id: 'a', text: "<code>'7'</code>" },
          { id: 'b', text: "<code>'9'</code>" },
          { id: 'c', text: '<code>undefined</code>, eftersom namnet är dubbelt' },
        ],
        correct: ['a'],
        explanation: 'Parametrar i vägen går före frågeparametrar.',
      },
      {
        id: 'saknas',
        type: 'single',
        prompt:
          "Komponenten har <code>sortering = input('namn')</code> och URL:en saknar " +
          '<code>?sortering</code>. Vad är värdet med standardinställningen?',
        options: [
          { id: 'a', text: '<code>undefined</code>' },
          { id: 'b', text: "<code>'namn'</code>" },
          { id: 'c', text: 'En tom sträng' },
        ],
        correct: ['a'],
        explanation:
          'Med standardinställningen sätter routern <code>undefined</code> på inputs som inte ' +
          'matchar något, så att inget gammalt värde ligger kvar.',
      },
      {
        id: 'arv',
        type: 'single',
        prompt:
          "Föräldern har <code>path: ':projektId'</code> och barnet " +
          "<code>path: 'uppgifter/:uppgiftId'</code>. Får barnets komponent " +
          '<code>projektId</code> som input i Angular 22?',
        options: [
          { id: 'a', text: 'Ja, barn ärver förälderns parametrar som standard' },
          {
            id: 'b',
            text: 'Nej, barnet ärver bara om det självt har tom path eller föräldern saknar komponent',
          },
          { id: 'c', text: "Bara med <code>paramsInheritanceStrategy: 'emptyOnly'</code>" },
        ],
        correct: ['a'],
        explanation:
          "Standardvärdet ändrades till <code>'always'</code> i Angular 22. " +
          "<code>'emptyOnly'</code> är det gamla beteendet, där barnet bara ärvde om det självt " +
          'hade tom path eller om föräldern saknade komponent.',
      },
      {
        id: 'djupare',
        type: 'single',
        prompt:
          'En komponent inuti den routade komponentens mall har <code>id = input()</code>. ' +
          'Sätter routern den?',
        options: [
          { id: 'a', text: 'Nej, bara komponenten i router-outlet får inputs från routern' },
          { id: 'b', text: 'Ja, alla komponenter under routen får dem' },
          { id: 'c', text: 'Ja, om den har samma väljare som routen' },
        ],
        correct: ['a'],
        explanation:
          'Skicka värdet vidare som en vanlig input, eller injicera <code>ActivatedRoute</code>.',
      },
    ],
  },
  summary: [
    '<code>withComponentInputBinding()</code> binder parametrar, frågeparametrar, data och ' +
      'resources till inputs med samma namn.',
    'Ordningen vid krock: resources, data och resolvers, vägens parametrar, frågeparametrar.',
    'En input utan matchning får <code>undefined</code> med standardinställningen. Hantera det ' +
      'med typen eller en <code>transform</code>.',
    'En route som matchar igen återanvänder komponenten. Räkna fram allt ur inputs med signaler.',
    'I Angular 22 ärver barn förälderns parametrar som standard.',
  ],
  readMore: [
    {
      title: 'Read route state',
      url: 'https://angular.dev/guide/routing/read-route-state',
      source: 'guide',
      description: 'ActivatedRoute, snapshot, parametrar och frågeparametrar.',
    },
    {
      title: 'Common routing tasks',
      url: 'https://angular.dev/guide/routing/common-router-tasks',
      source: 'guide',
      description: 'Input-bindning, prioritetsordningen och inställningarna för den.',
    },
    {
      title: 'withComponentInputBinding',
      url: 'https://angular.dev/api/router/withComponentInputBinding',
      source: 'api',
    },
    {
      title: 'Input transforms',
      url: 'https://angular.dev/guide/components/inputs#input-transforms',
      source: 'guide',
    },
  ],
};
