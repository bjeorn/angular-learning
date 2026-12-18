import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om dependency injection: injektorhierarkin och upplösningsregler. */
export const lesson: Lesson = {
  id: 'injektorhierarkin',
  title: 'Injektorhierarkin',
  intro:
    'Det finns inte en <dfn>injektor</dfn> i en Angular-app utan ett träd av dem. Var en ' +
    'provider ligger ' +
    'avgör vem som delar instans med vem. Lektionen visar hur Angular letar upp ett beroende, ' +
    'hur du ger varje del av sidan ett eget tillstånd, skillnaden mellan ' +
    '<code>providers</code> och <code>viewProviders</code> och hur du styr sökningen med ' +
    '<code>optional</code>, <code>self</code>, <code>skipSelf</code> och <code>host</code>.',
  objectives: [
    'Beskriva de två hierarkierna: elementinjektorer och miljöinjektorer',
    'Förutsäga vilken instans en komponent får utifrån var providers ligger',
    'Ge varje instans av en komponent ett eget tillstånd med providers',
    'Välja mellan providers och viewProviders',
    'Styra sökningen med optional, self, skipSelf och host',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Två hierarkier',
      paragraphs: [
        '<strong><dfn title="miljöinjektor">Miljöinjektorer</dfn></strong> hör till appen och ' +
          'routes. Rot-injektorn skapas av <code>bootstrapApplication</code> och innehåller allt med ' +
          "<code>@Service()</code>, <code>providedIn: 'root'</code> och appens " +
          '<code>providers</code>. Varje route med egna <code>providers</code>, lat eller inte, får ' +
          'en egen miljöinjektor under föräldrarouten, och det gör även en ' +
          '<code>loadChildren</code> som laddar en NgModule. Ovanför roten finns plattformsinjektorn och sist ' +
          '<code>NullInjector</code>, som alltid kastar ett fel.',
        '<strong><dfn title="elementinjektor">Elementinjektorer</dfn></strong> följer mallarna. ' +
          'Varje element kan ha en, men den är tom tills en komponent eller ett direktiv på elementet har ' +
          '<code>providers</code>.',
        'När en komponent frågar efter något letar Angular först uppåt bland ' +
          'elementinjektorerna, från komponentens eget element mot roten av mallarna. Hittas ' +
          'inget går sökningen över till miljöinjektorerna, från närmaste route till ' +
          'roten. Den första provider som hittas vinner.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: ett eget tillstånd per redigeringsvy',
      description:
        'En kundtjänstapp där flera ärenden kan vara öppna samtidigt. Varje ' +
        '<code>&lt;app-ticket-editor&gt;</code> har sin egen <code>TicketDraft</code>, som delas ' +
        'av alla komponenter i den vyn.',
      files: [
        {
          name: 'ticket-draft.ts',
          language: 'typescript',
          code: `@Service({ autoProvided: false })
export class TicketDraft {
  private readonly api = inject(TicketApi);
  readonly ticket = signal<Ticket | null>(null);
  readonly dirty = signal(false);

  load(id: string): void { /* ... */ }
  save(): Promise<void> { /* ... */ }
}`,
        },
        {
          name: 'ticket-editor.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-ticket-editor',
  providers: [TicketDraft],
  imports: [TicketHeader, TicketBody, SaveBar],
  template: \`
    <app-ticket-header />
    <app-ticket-body />
    <app-save-bar />
  \`,
})
export class TicketEditor {
  protected readonly draft = inject(TicketDraft);
}

@Component({ selector: 'app-save-bar', template: '...' })
export class SaveBar {
  protected readonly draft = inject(TicketDraft);
}`,
        },
      ],
      notes: [
        {
          file: 'ticket-draft.ts',
          lines: '1',
          text:
            'Ingen automatisk provider: en <code>TicketDraft</code> i roten vore fel, eftersom ' +
            'den bara ska finnas inuti en redigeringsvy.',
        },
        {
          file: 'ticket-draft.ts',
          lines: '3',
          text:
            '<code>TicketApi</code> finns i roten. Sökningen går genom elementinjektorerna och ' +
            'hittar den bland miljöinjektorerna.',
        },
        {
          file: 'ticket-editor.ts',
          lines: '3',
          text:
            'Varje <code>TicketEditor</code> skapar en egen <code>TicketDraft</code>. Den ' +
            'förstörs när vyn stängs.',
        },
        {
          file: 'ticket-editor.ts',
          lines: '17',
          text:
            '<code>SaveBar</code> har ingen provider och letar uppåt. Den hittar redigerarens ' +
            '<code>TicketDraft</code>, samma som huvudet och brödtexten ser.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'providers och viewProviders',
      paragraphs: [
        'Det som står i <code>providers</code> syns för komponentens egen mall och för innehåll ' +
          'som projiceras in med <code>&lt;ng-content&gt;</code>. Det som står i ' +
          '<code>viewProviders</code> syns bara i komponentens egen mall.',
        'Projicerat innehåll letar uppåt via elementet där det skrevs. Ett kort som projiceras ' +
          'in i en panel är ett barn till panelens element, och ser därför panelens ' +
          '<code>providers</code>, men inte dess <code>viewProviders</code>. Använd ' +
          '<code>viewProviders</code> när en komponent har interna tjänster som innehåll utifrån ' +
          'inte ska komma åt.',
      ],
    },
    {
      kind: 'code',
      title: 'Styra sökningen',
      description:
        '<code>inject()</code> tar ett andra argument som ändrar var sökningen börjar och slutar, ' +
        'och vad som händer när inget hittas.',
      files: [
        {
          name: 'modifiers.ts',
          language: 'typescript',
          code: `// Ger null i stället för ett fel om ingen provider finns.
private readonly analytics = inject(Analytics, { optional: true });

// Letar bara på det egna elementet.
private readonly control = inject(NgControl, { self: true, optional: true });

// Börjar leta hos föräldern: hitta närmaste meny ovanför den här menyn.
private readonly parentMenu = inject(Menu, { skipSelf: true, optional: true });

// Slutar leta vid värdkomponenten för den här mallen.
private readonly form = inject(FormGroupDirective, { host: true, optional: true });`,
        },
      ],
      notes: [
        {
          lines: '2',
          text:
            '<code>optional</code> passar för beroenden som inte alltid finns. Typen blir ' +
            '<code>Analytics | null</code>.',
        },
        {
          lines: '5',
          text:
            '<code>self</code> används i direktiv som bara ska samarbeta med något på samma ' +
            'element.',
        },
        {
          lines: '8',
          text:
            '<code>skipSelf</code> är vanligt i nästlade strukturer: en undermeny hittar sin ' +
            'förälder i stället för sig själv.',
        },
        {
          lines: '11',
          text:
            '<code>host</code> stoppar vid komponenten som äger mallen, så ett beroende längre ' +
            'upp hittas inte.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Kombinationer',
      text:
        '<code>self</code> går inte att kombinera med <code>skipSelf</code> eller ' +
        '<code>host</code>. <code>optional</code> kan kombineras med alla och är oftast klokt ' +
        'tillsammans med de andra, eftersom de begränsar sökningen.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Lägga tillstånd per vy i roten',
      description:
        'Ett formulärutkast i roten delas av alla vyer. Öppnar användaren två ärenden skriver ' +
        'de över varandras ändringar. Lägg tjänsten i vyns <code>providers</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `@Service()
export class TicketDraft { /* ... */ }

@Component({ selector: 'app-ticket-editor' })
export class TicketEditor {
  private readonly draft = inject(TicketDraft); // samma för alla redigerare
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `@Service({ autoProvided: false })
export class TicketDraft { /* ... */ }

@Component({ selector: 'app-ticket-editor', providers: [TicketDraft] })
export class TicketEditor {
  private readonly draft = inject(TicketDraft); // en per redigerare
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Injicera en tjänst från vyn i en tjänst i roten',
      description:
        'En tjänst i roten letar bara bland miljöinjektorerna. Den hittar aldrig något ' +
        'som ligger i en komponents <code>providers</code>, och får ' +
        '<code>NullInjectorError</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `@Service()
export class AutoSave {
  private readonly draft = inject(TicketDraft); // finns bara i komponenter
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `@Service({ autoProvided: false })
export class AutoSave {
  private readonly draft = inject(TicketDraft);
}

// providers: [TicketDraft, AutoSave] på TicketEditor`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Hitta sig själv i en nästlad struktur',
      description:
        'En meny som har sig själv i <code>providers</code> och injicerar <code>Menu</code> för ' +
        'att hitta sin förälder frågar efter sig själv medan den skapas, och får ett cirkulärt ' +
        'beroende (<code>NG0200</code>). Börja sökningen hos föräldern.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `@Component({ selector: 'app-menu', providers: [{ provide: Menu, useExisting: MenuComponent }] })
export class MenuComponent {
  private readonly parent = inject(Menu, { optional: true }); // sig själv
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `@Component({ selector: 'app-menu', providers: [{ provide: Menu, useExisting: MenuComponent }] })
export class MenuComponent {
  private readonly parent = inject(Menu, { skipSelf: true, optional: true });
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Lägg delat tillstånd för hela appen i roten och tillstånd per vy i vyns ' +
        '<code>providers</code>',
      'Använd <code>@Service({ autoProvided: false })</code> för tjänster som bara får finnas ' +
        'i en vy',
      'Använd <code>viewProviders</code> för interna tjänster som projicerat innehåll inte ska se',
      'Kombinera <code>self</code>, <code>skipSelf</code> och <code>host</code> med ' +
        '<code>optional</code>',
    ],
    dont: [
      'Lägg tillstånd per vy i roten',
      'Injicera komponenttjänster i rot-tjänster',
      'Lägg samma tjänst i <code>providers</code> på flera nivåer utan att mena det',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'tva-och-tva',
      title: 'Låt korten dela två och två',
      instructions:
        'Två paneler med två kort var injicerar <code>CounterStore</code>. Välj var ' +
        '<code>CounterStore</code> ska finnas i <code>providers</code> och klicka på ' +
        '<strong>+1</strong>. Numret visar vilken instans kortet fått. Få korten i samma panel att ' +
        'dela räknare, men panelerna att ha var sin.',
      component: () => import('./injektor-labb/injector-lab').then((m) => m.InjectorLab),
      hints: [
        'Kort som visar samma nummer delar instans.',
        'Närmaste provider vinner. Var ska den ligga för att korten i en panel ska hitta samma?',
        'Korten projiceras in i panelen. Ser projicerat innehåll panelens <code>providers</code>?',
      ],
      solution: [
        {
          name: 'losning.ts',
          language: 'typescript',
          code: `// Välj "Varje panel" och klicka +1 på ett kort.
// Panelen har providers: [CounterStore]. Korten projiceras in men är barn till panelens element,
// så de hittar panelens instans före laborationens.
@Component({
  selector: 'app-providing-panel',
  providers: [CounterStore],
  template: \`<ng-content />\`,
})
export class ProvidingPanel {}`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'narmast',
        type: 'single',
        prompt:
          '<code>Store</code> finns i roten och i <code>providers</code> på ' +
          '<code>&lt;app-page&gt;</code>. Vad får en komponent inuti sidan?',
        options: [
          { id: 'a', text: 'Sidans instans' },
          { id: 'b', text: 'Rotens instans' },
          { id: 'c', text: 'En egen ny instans' },
        ],
        correct: ['a'],
        explanation: 'Sökningen börjar närmast och går uppåt. Sidans provider hittas före roten.',
      },
      {
        id: 'per-instans',
        type: 'single',
        prompt:
          'Tre <code>&lt;app-editor&gt;</code> visas samtidigt. <code>Editor</code> har ' +
          '<code>providers: [Draft]</code> och varje redigerare injicerar <code>Draft</code>. ' +
          'Hur många <code>Draft</code> finns?',
        options: [
          { id: 'a', text: 'Tre, en per redigerare' },
          { id: 'b', text: 'En, som delas' },
          { id: 'c', text: 'Ingen förrän någon injicerar den i roten' },
        ],
        correct: ['a'],
        explanation:
          'Varje komponentinstans får en egen elementinjektor och därmed en egen instans.',
      },
      {
        id: 'view-providers',
        type: 'single',
        prompt:
          'En panel har <code>viewProviders: [Theme]</code>. Ser ett kort som projiceras in i ' +
          'panelen <code>Theme</code>?',
        options: [
          { id: 'a', text: 'Nej, viewProviders syns bara i panelens egen mall' },
          { id: 'b', text: 'Ja, allt inuti panelen ser den' },
          { id: 'c', text: 'Bara om kortet har <code>skipSelf</code>' },
        ],
        correct: ['a'],
        explanation:
          'Med <code>providers</code> hade kortet sett den. <code>viewProviders</code> döljer ' +
          'den för projicerat innehåll.',
      },
      {
        id: 'rot-komponent',
        type: 'single',
        prompt:
          'En tjänst med <code>@Service()</code> injicerar en tjänst som bara finns i en ' +
          'komponents <code>providers</code>. Vad händer?',
        options: [
          { id: 'a', text: '<code>NullInjectorError</code>' },
          { id: 'b', text: 'Den får komponentens instans' },
          { id: 'c', text: 'Den får en ny instans' },
        ],
        correct: ['a'],
        explanation:
          'En rot-tjänst skapas av rot-injektorn och letar bara bland miljöinjektorerna.',
      },
      {
        id: 'skip-self',
        type: 'single',
        prompt: 'Vad gör <code>inject(Menu, { skipSelf: true })</code>?',
        options: [
          { id: 'a', text: 'Börjar leta hos förälderns injektor' },
          { id: 'b', text: 'Letar bara på det egna elementet' },
          { id: 'c', text: 'Ger null om inget hittas' },
        ],
        correct: ['a'],
        explanation:
          '<code>skipSelf</code> hoppar över den egna injektorn. Det andra alternativet är ' +
          '<code>self</code>, det tredje <code>optional</code>.',
      },
    ],
  },
  summary: [
    'Elementinjektorer följer mallarna, miljöinjektorer appen och routes. Sökningen går ' +
      'först upp genom elementinjektorerna, sedan genom miljöinjektorerna.',
    'Närmaste provider vinner. En komponents <code>providers</code> ger en instans per ' +
      'komponentinstans, som delas med barnen.',
    'Projicerat innehåll ser komponentens <code>providers</code> men inte dess ' +
      '<code>viewProviders</code>.',
    'Rot-tjänster hittar inte något som bara finns i komponenter.',
    '<code>optional</code>, <code>self</code>, <code>skipSelf</code> och <code>host</code> styr ' +
      'var sökningen börjar och slutar.',
  ],
  readMore: [
    {
      title: 'Hierarchical injectors',
      url: 'https://angular.dev/guide/di/hierarchical-dependency-injection',
      source: 'guide',
      description: 'Hierarkierna, upplösningsreglerna, modifierarna och viewProviders.',
    },
    {
      title: 'DI in action',
      url: 'https://angular.dev/guide/di/di-in-action',
      source: 'guide',
    },
    {
      title: 'InjectOptions',
      url: 'https://angular.dev/api/core/InjectOptions',
      source: 'api',
    },
  ],
};
