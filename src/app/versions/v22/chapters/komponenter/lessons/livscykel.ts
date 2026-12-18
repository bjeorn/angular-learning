import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om komponenter: livscykel, render-callbacks och värdelementet. */
export const lesson: Lesson = {
  id: 'livscykel',
  title: 'Livscykel och värdelement',
  intro:
    'Med signaler behövs <dfn title="livscykelmetod">livscykelmetoderna</dfn> mer sällan: ' +
    '<code>computed()</code> ersätter det ' +
    'mesta i <code>ngOnChanges</code>, och <code>DestroyRef</code> kan ersätta ' +
    '<code>ngOnDestroy</code>. Lektionen visar i vilken ordning stegen körs, vilka du ' +
    'fortfarande behöver, hur du arbetar säkert med DOM:en efter renderingen och hur en ' +
    'komponent binder till sitt eget element.',
  objectives: [
    'Beskriva i vilken ordning livscykelmetoderna körs',
    'Välja konstruktor, computed(), DestroyRef eller en livscykelmetod för en uppgift',
    'Arbeta med DOM:en i afterNextRender() och afterEveryRender() med faser',
    'Binda till värdelementet med host i stället för @HostBinding och @HostListener',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Livscykeln i korthet',
      paragraphs: [
        'När en komponent skapas körs först <strong>konstruktorn</strong>, innan inputs är ' +
          'satta. Under den första omgången <dfn>ändringsdetektering</dfn> körs ' +
          '<code>ngOnChanges</code> (om det finns ' +
          'inputs), <code>ngOnInit</code>, <code>ngDoCheck</code>, ' +
          '<code>ngAfterContentInit</code> och <code>ngAfterViewInit</code>, med sina ' +
          '<code>…Checked</code>-varianter. När hela sidan är renderad körs ' +
          '<code>afterNextRender</code> och <code>afterEveryRender</code>.',
        'Vid senare uppdateringar körs bara det som hör till ändringen: ' +
          '<code>ngOnChanges</code> om en input fick ett nytt värde, och ' +
          '<code>ngDoCheck</code> och <code>…Checked</code> varje gång komponenten kontrolleras. ' +
          'När komponenten tas bort körs <code>ngOnDestroy</code> och ' +
          '<code>DestroyRef</code>-callbacks.',
        '<code>ngDoCheck</code>, <code>ngAfterContentChecked</code> och ' +
          '<code>ngAfterViewChecked</code> körs väldigt ofta. Undvik dem: allt du gör där kostar ' +
          'vid varje kontroll, och ändrar du tillstånd startar du en ny.',
      ],
    },
    {
      kind: 'code',
      title: 'Samma sak med och utan livscykelmetoder',
      description:
        'En komponent som visar en klocka, räknar fram en rubrik ur en input och städar upp efter ' +
        'sig.',
      files: [
        {
          name: 'nu.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-clock',
  template: \`<p>{{ heading() }}: {{ now() | date: 'HH:mm:ss' }}</p>\`,
  imports: [DatePipe],
})
export class Clock {
  readonly city = input.required<string>();

  protected readonly heading = computed(() => \`Klockan i \${this.city()}\`);
  protected readonly now = signal(new Date());

  constructor() {
    const id = setInterval(() => this.now.set(new Date()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}`,
        },
        {
          name: 'forr.ts',
          language: 'typescript',
          code: `@Component({ /* ... */ })
export class Clock implements OnChanges, OnInit, OnDestroy {
  @Input({ required: true }) city!: string;

  heading = '';
  now = new Date();
  private id?: ReturnType<typeof setInterval>;

  ngOnChanges(): void {
    this.heading = \`Klockan i \${this.city}\`;
  }

  ngOnInit(): void {
    this.id = setInterval(() => (this.now = new Date()), 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.id);
  }
}`,
        },
      ],
      notes: [
        {
          file: 'nu.ts',
          lines: '9',
          text: 'Det som <code>ngOnChanges</code> räknade fram är nu en <code>computed</code>.',
        },
        {
          file: 'nu.ts',
          lines: '13-14',
          text:
            'Uppstart och städning står bredvid varandra. <code>DestroyRef</code> kan också ' +
            'skickas till en hjälpfunktion som själv städar upp efter sig.',
        },
        {
          file: 'forr.ts',
          lines: '14',
          text:
            'Ett vanligt fält uppdateras inte på skärmen i en <dfn>zonlös</dfn> app med ' +
            '<code>OnPush</code>. I ' +
            'versionen ovan är <code>now</code> en signal.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'När behövs ngOnInit fortfarande?',
      text:
        'När du en gång behöver läsa inputs utan att det blir reaktivt, till exempel för att ' +
        'starta något med deras första värden. Fält, <code>computed</code>, ' +
        '<code>effect</code> och <code>afterNextRender</code> kan skapas redan i konstruktorn ' +
        'eller i fältinitierare.',
    },
    {
      kind: 'code',
      title: 'DOM-arbete efter renderingen',
      description:
        '<code>afterNextRender</code> körs en gång när hela sidan har renderats, ' +
        '<code>afterEveryRender</code> efter varje rendering. Dela upp arbetet i faser: alla ' +
        'skrivningar körs före alla läsningar, så webbläsaren slipper räkna om layouten flera ' +
        'gånger.',
      files: [
        {
          name: 'tooltip.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-tooltip',
  template: \`<span class="bubble">{{ text() }}</span>\`,
})
export class Tooltip {
  readonly text = input.required<string>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterEveryRender({
      earlyRead: () => {
        const rect = this.host.nativeElement.getBoundingClientRect();
        return rect.right > window.innerWidth;
      },
      write: (overflows) => {
        this.host.nativeElement.classList.toggle('flip', overflows);
      },
    });
  }
}`,
        },
      ],
      notes: [
        {
          lines: '10',
          text:
            'Render-callbacks gäller hela appen, inte en viss komponent, och körs inte vid ' +
            'server-side rendering. De skapas i en <dfn>injektionskontext</dfn>, som ' +
            'konstruktorn.',
        },
        {
          lines: '11-14',
          text:
            '<code>earlyRead</code> är till för läsningar som en skrivning behöver. Värdet som ' +
            'returneras skickas vidare till nästa fas.',
        },
        {
          lines: '15-17',
          text:
            'Faserna körs i ordningen <code>earlyRead</code>, <code>write</code>, ' +
            '<code>mixedReadWrite</code> (standard) och <code>read</code>. Rena läsningar efter ' +
            'skrivningarna hör hemma i <code>read</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Binda till värdelementet',
      description:
        'Komponentens eget element, <code>&lt;app-toggle&gt;</code>, kallas ' +
        '<dfn>värdelement</dfn>. ' +
        'Bindningar och lyssnare på det skrivs i <code>host</code> i dekoratorn. Angular ' +
        'rekommenderar det framför <code>@HostBinding</code> och <code>@HostListener</code>, ' +
        'som bara finns kvar för äldre kod. I <code>host</code> kan du också lyssna globalt, ' +
        'som menyn som stängs med Escape.',
      files: [
        {
          name: 'toggle.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-toggle',
  template: \`<span class="thumb"></span>\`,
  host: {
    role: 'switch',
    class: 'toggle',
    '[attr.aria-label]': 'label()',
    '[attr.aria-checked]': 'checked()',
    '[attr.aria-disabled]': 'disabled()',
    '[class.checked]': 'checked()',
    '[tabIndex]': 'disabled() ? -1 : 0',
    '(click)': 'toggle()',
    '(keydown.space)': 'toggle(); $event.preventDefault()',
  },
})
export class Toggle {
  readonly label = input.required<string>();
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });

  protected toggle(): void {
    if (!this.disabled()) this.checked.update((c) => !c);
  }
}`,
        },
        {
          name: 'menu.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-menu',
  templateUrl: './menu.html',
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class Menu {
  readonly open = signal(false);

  protected close(): void {
    if (this.open()) this.open.set(false);
  }
}`,
        },
      ],
      notes: [
        {
          lines: '5-6',
          text: 'Statiska attribut och klasser sätts direkt på elementet.',
        },
        {
          lines: '7-11',
          text:
            'Bindningar fungerar som i mallen: attribut, klasser, stilar och egenskaper. ' +
            '<code>aria-label</code> ger reglaget ett namn och <code>aria-disabled</code> ' +
            'berättar att det är avstängt.',
        },
        {
          lines: '12-13',
          text: 'Lyssnare på värdelementet, med <code>$event</code> och tangentfilter.',
        },
        {
          file: 'menu.ts',
          lines: '5',
          text:
            '<code>document:</code>, <code>window:</code> och <code>body:</code> lyssnar ' +
            'globalt, alltså var fokus än är. Därför gör <code>close()</code> ingenting när ' +
            'menyn redan är stängd. Lyssnaren tas bort när komponenten förstörs.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'När mallen och host binder samma sak',
      text:
        'För klasser och stilar vinner bindningar i mallen där komponenten används, sedan ' +
        'statiska värden där, sedan direktivens host-bindningar, komponentens host-bindningar ' +
        'och sist statiska host-värden. <code>undefined</code> lämnar över till nästa nivå, ' +
        '<code>null</code> tar bort klassen eller stilen.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Mäta DOM:en i ngOnInit',
      description:
        '<code>ngOnInit</code> körs innan komponentens mall är renderad. Storlekar är ' +
        'opålitliga eftersom mallen inte är färdigrenderad, och element kan saknas. Mät i ' +
        '<code>afterNextRender</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `ngOnInit(): void {
  const width = this.host.nativeElement.getBoundingClientRect().width; // opålitligt
  this.columns.set(Math.floor(width / 200));
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `constructor() {
  afterNextRender({
    read: () => {
      const width = this.host.nativeElement.getBoundingClientRect().width;
      this.columns.set(Math.floor(width / 200));
    },
  });
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma att städa upp',
      description:
        'Timrar, globala lyssnare och prenumerationer lever kvar när komponenten tas bort, och ' +
        'fortsätter att köra mot en komponent som inte finns. Registrera städningen direkt där ' +
        'du startar något.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `constructor() {
  window.addEventListener('resize', () => this.measure());
  setInterval(() => this.poll(), 5000);
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `// host: { '(window:resize)': 'measure()' } i dekoratorn

constructor() {
  const id = setInterval(() => this.poll(), 5000);
  inject(DestroyRef).onDestroy(() => clearInterval(id));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Använda @HostBinding och @HostListener i ny kod',
      description:
        'Dekoratorerna fungerar, men <code>host</code> samlar allt på ett ställe och är det ' +
        'Angular rekommenderar.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export class Toggle {
  @HostBinding('class.checked') get isChecked() {
    return this.checked();
  }

  @HostListener('click')
  toggle(): void { /* ... */ }
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `@Component({
  /* ... */
  host: {
    '[class.checked]': 'checked()',
    '(click)': 'toggle()',
  },
})
export class Toggle { /* ... */ }`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Ändra tillstånd i ngAfterViewChecked',
      text:
        'En metod som körs efter varje kontroll och skriver till tillstånd som mallen läser ' +
        'startar en ny kontroll, som kör metoden igen. Med vanliga fält får du ' +
        '<code>ExpressionChangedAfterItHasBeenChecked</code>, med signaler en loop som Angular ' +
        'till slut avbryter. Det är därför laborationen nedan inte loggar de stegen.',
    },
  ],
  bestPractice: {
    do: [
      'Härled från inputs med <code>computed()</code> i stället för <code>ngOnChanges</code>',
      'Registrera städning med <code>inject(DestroyRef).onDestroy()</code> där du startar något',
      'Arbeta med DOM:en i <code>afterNextRender</code> eller <code>afterEveryRender</code>, med ' +
        'faserna <code>write</code> och <code>read</code>',
      'Binda till värdelementet med <code>host</code> i dekoratorn',
      'Implementera interfacen (<code>OnInit</code> osv.) när du använder livscykelmetoder',
    ],
    dont: [
      'Mät eller ändra DOM:en i konstruktorn eller <code>ngOnInit</code>',
      'Använd <code>ngDoCheck</code> eller <code>…Checked</code> om det finns något annat sätt',
      'Använd <code>@HostBinding</code> och <code>@HostListener</code> i ny kod',
      'Lägg till globala lyssnare med <code>addEventListener</code> utan att ta bort dem',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'hela-livet',
      title: 'Följ ett barns hela liv',
      instructions:
        'Barnet loggar sina livscykelsteg. Visa barnet, ändra dess input och ta bort det. Läs ' +
        'loggen: vilka steg körs bara en gång, och vilka körs vid ändringen?',
      component: () => import('./livscykel-labb/lifecycle-lab').then((m) => m.LifecycleLab),
      hints: [
        'Rensa loggen efter att barnet visats, så ser du tydligt vad en ändring av en input ger.',
        'Steg som körs vid varje kontroll loggas inte här; se varningen ovan.',
      ],
      solution: [
        {
          name: 'losning.txt',
          language: 'bash',
          code: `# Visa barnet:   constructor, ngOnChanges (första värdet), ngOnInit,
#                ngAfterContentInit, ngAfterViewInit, afterNextRender
# Ändra input:   ngOnChanges (Äpple → Banan). Inget av Init-stegen körs igen.
# Ta bort:       ngOnDestroy`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'ordning',
        type: 'single',
        prompt: 'I vilken ordning körs de här när en komponent med inputs skapas?',
        options: [
          {
            id: 'a',
            text: 'constructor, ngOnChanges, ngOnInit, ngAfterViewInit, afterNextRender',
          },
          {
            id: 'b',
            text: 'constructor, ngOnInit, ngOnChanges, afterNextRender, ngAfterViewInit',
          },
          {
            id: 'c',
            text: 'ngOnInit, constructor, ngAfterViewInit, ngOnChanges, afterNextRender',
          },
        ],
        correct: ['a'],
        explanation:
          'Den första <code>ngOnChanges</code> körs före <code>ngOnInit</code>. ' +
          '<code>afterNextRender</code> körs sist, när hela sidan är renderad.',
      },
      {
        id: 'andring',
        type: 'single',
        prompt: 'En input får ett nytt värde. Vilken av metoderna körs?',
        options: [
          { id: 'a', text: '<code>ngOnChanges</code>' },
          { id: 'b', text: '<code>ngOnInit</code>' },
          { id: 'c', text: '<code>ngAfterViewInit</code>' },
        ],
        correct: ['a'],
        explanation:
          '<code>…Init</code>-metoderna körs en gång. Vid ändringar körs ' +
          '<code>ngOnChanges</code>, och <code>ngDoCheck</code> och <code>…Checked</code> vid ' +
          'varje kontroll.',
      },
      {
        id: 'mata',
        type: 'single',
        prompt: 'Var mäter du bäst ett elements storlek efter att komponenten har renderats?',
        options: [
          { id: 'a', text: 'I <code>afterNextRender</code> med fasen <code>read</code>' },
          { id: 'b', text: 'I <code>ngOnInit</code>' },
          { id: 'c', text: 'I konstruktorn' },
        ],
        correct: ['a'],
        explanation:
          'Render-callbacks körs när DOM:en är uppdaterad. <code>read</code> körs efter alla ' +
          '<code>write</code>, så layouten räknas bara om en gång.',
      },
      {
        id: 'stada',
        type: 'multiple',
        prompt: 'Vilka sätt städar upp en timer när komponenten tas bort?',
        options: [
          {
            id: 'a',
            text: '<code>inject(DestroyRef).onDestroy(() =&gt; clearInterval(id))</code>',
          },
          { id: 'b', text: '<code>clearInterval</code> i <code>ngOnDestroy</code>' },
          { id: 'c', text: 'Ingenting, Angular stoppar timrar automatiskt' },
          { id: 'd', text: '<code>clearInterval</code> i <code>ngAfterViewChecked</code>' },
        ],
        correct: ['a', 'b'],
        explanation:
          'Både <code>DestroyRef</code> och <code>ngOnDestroy</code> körs när komponenten ' +
          'förstörs. Angular vet inget om timrar du startar själv.',
      },
      {
        id: 'host',
        type: 'single',
        prompt: 'Hur lägger en komponent till klassen <code>active</code> på sitt eget element?',
        options: [
          { id: 'a', text: "<code>host: { '[class.active]': 'isActive()' }</code>" },
          { id: 'b', text: '<code>&lt;:host [class.active]="isActive()"&gt;</code> i mallen' },
          { id: 'c', text: 'Med <code>document.querySelector</code> i konstruktorn' },
        ],
        correct: ['a'],
        explanation:
          '<code>host</code> i dekoratorn binder till värdelementet. ' +
          '<code>@HostBinding</code> fungerar också men rekommenderas inte i ny kod.',
      },
    ],
  },
  summary: [
    'Konstruktorn körs innan inputs är satta; <code>ngOnChanges</code> körs före ' +
      '<code>ngOnInit</code>, och <code>afterNextRender</code> sist.',
    'Med signaler ersätter <code>computed()</code> det mesta i <code>ngOnChanges</code>, och ' +
      '<code>DestroyRef</code> kan ersätta <code>ngOnDestroy</code>.',
    'DOM-arbete hör hemma i <code>afterNextRender</code> och <code>afterEveryRender</code>, ' +
      'uppdelat i <code>write</code> och <code>read</code>.',
    'Undvik <code>ngDoCheck</code> och <code>…Checked</code>: de körs vid varje kontroll.',
    'Bind till värdelementet med <code>host</code> i dekoratorn.',
  ],
  readMore: [
    {
      title: 'Component Lifecycle',
      url: 'https://angular.dev/guide/components/lifecycle',
      source: 'guide',
      description: 'Alla steg, ordningen och render-callbacks med faser.',
    },
    {
      title: 'Component host elements',
      url: 'https://angular.dev/guide/components/host-elements',
      source: 'guide',
      description: 'host-bindningar, globala lyssnare och vad som vinner vid krockar.',
    },
    {
      title: 'Using DOM APIs',
      url: 'https://angular.dev/guide/components/dom-apis',
      source: 'guide',
    },
    {
      title: 'afterEveryRender',
      url: 'https://angular.dev/api/core/afterEveryRender',
      source: 'api',
    },
    {
      title: 'DestroyRef',
      url: 'https://angular.dev/api/core/DestroyRef',
      source: 'api',
    },
  ],
};
