import { Lesson } from '../../../../../core/models/lesson.model';

/**
 * Sjunde lektionen om formulär: formulärmodell kontra domänmodell, statisk struktur, metadata,
 * osparade ändringar och tester av scheman och komponenter.
 */
export const lesson: Lesson = {
  id: 'designa-och-testa',
  title: 'Designa och testa formulär',
  intro:
    'Eftersom formuläret byggs av modellen avgör modellens form hur lätt formuläret blir att ' +
    'skriva, och eftersom reglerna ligger i schemat går det mesta att testa utan att rendera ' +
    'något. Lektionen samlar det som gör formulär hållbara i en större app: en egen ' +
    'formulärmodell, statisk struktur, metadata, skydd mot osparade ändringar och tester.',
  objectives: [
    'Skilja formulärmodell från domänmodell och översätta mellan dem',
    'Välja statisk struktur med hidden() framför modeller som byter form',
    'Lägga egen metadata på fält och läsa den i mallen',
    'Varna för osparade ändringar med dirty() och en guard',
    'Testa scheman isolerat och formulär genom DOM:en',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Formulärmodell och domänmodell',
      paragraphs: [
        'Domänmodellen är datan som appen och servern arbetar med. Formulärmodellen är datan ' +
          'som användaren matar in, i den form kontrollerna vill ha den. De är ofta olika: ' +
          'ett datum och en tid i två fält blir en <code>Date</code>, ett ' +
          '<code>&lt;select&gt;</code> ger text, och ett tomt nummerfält är <code>null</code>.',
        'Skriv därför en egen typ för formuläret och två små funktioner som översätter åt båda ' +
          'hållen. Data in i formuläret går via <code>linkedSignal</code>, och data ut ' +
          'översätts när formuläret skickas.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: redigera en bokning',
      files: [
        {
          name: 'bokning-form.ts',
          language: 'typescript',
          code: `// Domänmodellen, som servern skickar och tar emot
export interface Bokning {
  gast: string;
  start: Date;
  antal: number;
}

// Formulärmodellen, som kontrollerna vill ha den
interface BokningForm {
  gast: string;
  datum: Date | null;
  tid: string;
  antal: number | null;
}

const TOM: BokningForm = { gast: '', datum: null, tid: '18:00', antal: 2 };

function tillFormular(b: Bokning): BokningForm {
  const tid = b.start.toTimeString().slice(0, 5);
  return { gast: b.gast, datum: b.start, tid, antal: b.antal };
}

function tillBokning(f: BokningForm): Bokning {
  const [h, m] = f.tid.split(':').map(Number);
  const start = new Date(f.datum!);
  start.setHours(h, m, 0, 0);
  return { gast: f.gast, start, antal: f.antal! };
}

@Component({ selector: 'app-bokning-form', imports: [FormField, FormRoot], templateUrl: '...' })
export class BokningFormular {
  readonly bokning = input<Bokning>();
  readonly sparad = output<Bokning>();

  private readonly modell = linkedSignal(() => {
    const b = this.bokning();
    return b ? tillFormular(b) : TOM;
  });

  protected readonly form = form(this.modell, bokningSchema, {
    submission: {
      action: async (f) => this.sparad.emit(tillBokning(f().value())),
    },
  });
}`,
        },
      ],
      notes: [
        {
          lines: '9-14',
          text:
            'Formulärmodellen följer kontrollerna: datum och tid i varsitt fält, ' +
            '<code>null</code> för tomt datum och tomt antal.',
        },
        {
          lines: '18-28',
          text:
            'Översättningen är vanliga funktioner, lätta att testa för sig. ' +
            '<code>!</code> går bra i <code>tillBokning</code> eftersom den bara anropas när ' +
            'schemat har godkänt formuläret.',
        },
        {
          lines: '36-39',
          text:
            '<code>linkedSignal</code> gör en skrivbar modell av inputen. Kommer en ny bokning ' +
            'börjar formuläret om med den.',
        },
        {
          lines: '41',
          text:
            'Schemat ligger i en egen konstant, <code>bokningSchema</code>, skapad med ' +
            '<code>schema()</code>. Då kan testerna använda samma regler.',
        },
        {
          lines: '43',
          text: 'Data ut översätts till domänmodellen först när formuläret skickas.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Statisk struktur i stället för modeller som byter form',
      description:
        'Det är frestande att modellera ett val som en union, där modellen byter form med ' +
        'valet. Men fälten för det andra valet försvinner då ur trädet, och det användaren ' +
        'skrivit där går förlorat. Ha med alla delar och dölj dem som inte gäller.',
      files: [
        {
          name: 'betalning.ts',
          language: 'typescript',
          code: `interface BetalningForm {
  metod: 'kort' | 'faktura';
  kort: { nummer: string; giltigTill: string };
  faktura: { orgnr: string; referens: string };
}

const betalningSchema = schema<BetalningForm>((s) => {
  hidden(s.kort, { when: ({ valueOf }) => valueOf(s.metod) !== 'kort' });
  hidden(s.faktura, { when: ({ valueOf }) => valueOf(s.metod) !== 'faktura' });
  required(s.kort.nummer);
  required(s.faktura.orgnr);
});`,
        },
      ],
      notes: [
        {
          lines: '3-4',
          text:
            'Båda delarna finns alltid. Byter användaren metod och sedan tillbaka finns det ' +
            'hen skrev kvar.',
        },
        {
          lines: '8-11',
          text:
            'Den dolda delen valideras inte, så <code>required</code> kan stå utan villkor. ' +
            'Vid inskickning skickar du bara med den del som gäller.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Metadata: information som följer fältet',
      description:
        '<code>required()</code>, <code>min()</code> och <code>maxLength()</code> lägger redan ' +
        'metadata på fälten, och det är så Material vet att etiketten ska ha en asterisk. Du ' +
        'kan lägga till egen metadata, till exempel en enhet eller en hjälptext som beror på ' +
        'värdet, och läsa den i mallen eller i en egen kontroll.',
      files: [
        {
          name: 'metadata.ts',
          language: 'typescript',
          code: `export const ENHET = createMetadataKey<string>();
export const HJALP = createMetadataKey<string>();

const fraktSchema = schema<Frakt>((s) => {
  metadata(s.vikt, ENHET, () => 'kg');
  metadata(s.vikt, HJALP, ({ value }) =>
    (value() ?? 0) > 20 ? 'Över 20 kg skickas som pall' : 'Skickas som paket',
  );
  required(s.vikt);
  max(s.vikt, 1000);
});`,
        },
        {
          name: 'vikt.html',
          language: 'html',
          code: `@let vikt = frakt.vikt();
<mat-form-field>
  <mat-label>Vikt</mat-label>
  <input matInput type="number" [formField]="frakt.vikt" />
  <span matTextSuffix>{{ vikt.metadata(ENHET)?.() }}</span>
  <mat-hint>{{ vikt.metadata(HJALP)?.() }} (max {{ vikt.max?.() }})</mat-hint>
</mat-form-field>`,
        },
      ],
      notes: [
        {
          lines: '1-2',
          text: 'Skapa varje nyckel en gång och exportera den. Två anrop ger två olika nycklar.',
        },
        {
          lines: '6-8',
          text: 'Metadata räknas om som allt annat i schemat, här när vikten ändras.',
        },
        {
          file: 'vikt.html',
          lines: '5',
          text:
            '<code>metadata(nyckel)</code> ger en signal, eller <code>undefined</code> om ' +
            'ingen regel satt nyckeln. Därav <code>?.()</code>.',
        },
        {
          file: 'vikt.html',
          lines: '6',
          text: 'Inbyggd metadata, som <code>max</code>, läses på samma sätt.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Varna för osparade ändringar',
      description:
        '<code>dirty()</code> på formulärets rot är sant så fort användaren har ändrat något. ' +
        'Det räcker för en guard som frågar innan användaren lämnar sidan.',
      files: [
        {
          name: 'osparat.guard.ts',
          language: 'typescript',
          code: `export interface HarOsparat {
  harOsparat(): boolean;
}

export const osparatGuard: CanDeactivateFn<HarOsparat> = (komponent) =>
  !komponent.harOsparat() || confirm('Du har osparade ändringar. Lämna ändå?');`,
        },
        {
          name: 'profil.ts',
          language: 'typescript',
          code: `export class ProfilSida implements HarOsparat {
  protected readonly profil = form(this.modell, profilSchema, {
    submission: {
      action: async (p) => {
        const sparad = await this.api.spara(p().value());
        p().reset(sparad);
      },
    },
  });

  harOsparat(): boolean {
    return this.profil().dirty() && !this.profil().submitting();
  }
}`,
        },
      ],
      notes: [
        {
          lines: '5-6',
          text:
            'En vanlig <code>CanDeactivateFn</code> från routing-kapitlet. Den vet inget om ' +
            'formulär, bara om metoden.',
        },
        {
          file: 'profil.ts',
          lines: '6',
          text:
            '<code>reset(sparad)</code> efter sparningen gör formuläret orört igen, så guarden ' +
            'släpper igenom användaren.',
        },
        {
          file: 'profil.ts',
          lines: '12',
          text: 'Medan formuläret skickas är det inte osparat, bara på väg.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Testa formulär',
      paragraphs: [
        'Det mesta i ett formulär är regler, och regler bor i schemat. De testar du ' +
          '<strong>isolerat</strong>: skapa en modell, bygg formuläret med samma schema som ' +
          'komponenten, ändra värden och kontrollera <code>errors()</code>, ' +
          '<code>valid()</code>, <code>disabled()</code> eller <code>required()</code>. Inget ' +
          'renderas, och testerna är snabba.',
        '<code>form()</code> behöver en injection context. I ett test ger du den ' +
          '<code>{ injector: TestBed.inject(Injector) }</code> som tredje argument, eller kör ' +
          'koden i <code>TestBed.runInInjectionContext()</code>.',
        'Det som går över gränsen till DOM:en testar du med en <strong>komponent</strong>: att ' +
          'värden visas i elementen, att inmatning når modellen, egna kontroller och ' +
          'fokus. Där använder du <code>TestBed.createComponent()</code>, skickar ' +
          '<code>input</code>-händelser och väntar med <code>whenStable()</code>. För ' +
          'Material-kontroller fungerar harnesses som vanligt.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: testa schemat och komponenten',
      files: [
        {
          name: 'bokning-schema.spec.ts',
          language: 'typescript',
          code: `describe('bokningSchema', () => {
  function skapa(start: Partial<BokningForm> = {}) {
    const modell = signal<BokningForm>({ ...TOM, ...start });
    const f = form(modell, bokningSchema, { injector: TestBed.inject(Injector) });
    return { modell, f };
  }

  it('kräver gäst och datum', () => {
    const { f } = skapa();
    expect(f.gast().errors()).toEqual([expect.objectContaining({ kind: 'required' })]);
    expect(f.datum().invalid()).toBe(true);
  });

  it('tillåter högst åtta gäster', () => {
    const { f } = skapa({ gast: 'Ada', datum: new Date(2027, 0, 15) });
    f.antal().value.set(9);
    expect(f.antal().getError('max')?.message).toBe('Högst 8 gäster');
    f.antal().value.set(8);
    expect(f().valid()).toBe(true);
  });
});`,
        },
        {
          name: 'bokning-form.spec.ts',
          language: 'typescript',
          code: `describe('BokningFormular', () => {
  it('visar bokningen och skickar en uppdaterad bokning', async () => {
    const fixture = TestBed.createComponent(BokningFormular);
    fixture.componentRef.setInput('bokning', {
      gast: 'Ada',
      start: new Date(2027, 0, 15, 19, 30),
      antal: 2,
    });
    const sparade: Bokning[] = [];
    fixture.componentInstance.sparad.subscribe((b) => sparade.push(b));
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    const antal = el.querySelector<HTMLInputElement>('input[type="number"]')!;
    expect(antal.value).toBe('2');

    antal.value = '4';
    antal.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(sparade[0].antal).toBe(4);
    expect(sparade[0].start.getHours()).toBe(19);
  });
});`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            'Samma schema som komponenten använder, och en injector från TestBed. Utan den ' +
            'kastar <code>form()</code> felet NG0203.',
        },
        {
          lines: '10',
          text:
            '<code>errors()</code> visar vilken regel som slog till, vilket säger mer än ' +
            '<code>valid()</code> när ett fält har flera regler.',
        },
        {
          lines: '16',
          text:
            'Ändra ett värde direkt i fältet och kontrollera resultatet. Reglerna körs om ' +
            'synkront.',
        },
        {
          file: 'bokning-form.spec.ts',
          lines: '15',
          text:
            'Välj elementet med en selektor som säger vilket fält det är. ' +
            '<code>name</code> genereras av Signal Forms och är inte stabil. Material-kontroller ' +
            'testar du hellre med harnesses.',
        },
        {
          file: 'bokning-form.spec.ts',
          lines: '18-21',
          text:
            'Komponenttestet täcker det isolerade test inte når: bindningen åt båda hållen, ' +
            'inskickningen och översättningen tillbaka till en <code>Bokning</code>.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Använda domänmodellen rakt av i formuläret',
      description:
        'Valfria fält, <code>Date</code> där kontrollerna vill ha text och nästlade objekt som ' +
        'kan vara <code>null</code> ger fält som saknas eller kontroller som inte förstår ' +
        'värdet. Översätt vid gränsen.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `// Bokning har start: Date och kommentar?: string
protected readonly modell = linkedSignal(() => this.bokning());
protected readonly form = form(this.modell);
// Inget fält för tid, och form.kommentar saknas om bokningen inte har någon`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly modell = linkedSignal(() => {
  const b = this.bokning();
  return b ? tillFormular(b) : TOM;
});
protected readonly form = form(this.modell, bokningSchema);`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'En union som byter form med valet',
      description:
        'När metoden byts ersätts hela objektet, och det användaren skrev för den andra ' +
        'metoden är borta om hen byter tillbaka.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `type Betalning =
  | { metod: 'kort'; nummer: string; giltigTill: string }
  | { metod: 'faktura'; orgnr: string; referens: string };`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `interface BetalningForm {
  metod: 'kort' | 'faktura';
  kort: { nummer: string; giltigTill: string };
  faktura: { orgnr: string; referens: string };
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma reset() efter sparning',
      description:
        'Formuläret är fortfarande dirty efter en lyckad sparning, så guarden frågar om ' +
        'osparade ändringar som redan är sparade.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `action: async (p) => {
  await this.api.spara(p().value());
},`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `action: async (p) => {
  const sparad = await this.api.spara(p().value());
  p().reset(sparad);
},`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Testa regler genom att rendera komponenten',
      description:
        'Det fungerar, men testet blir långsamt och skört, och ett fel säger inte vilken ' +
        'regel som slog till. Testa reglerna isolerat och spara komponenttesterna till DOM:en.',
      files: [
        {
          name: 'fel.spec.ts',
          language: 'typescript',
          code: `it('tillåter högst åtta gäster', async () => {
  const fixture = TestBed.createComponent(BokningFormular);
  await fixture.whenStable();
  const antal = fixture.nativeElement.querySelector('input[type="number"]');
  antal.value = '9';
  antal.dispatchEvent(new Event('input'));
  await fixture.whenStable();
  expect(fixture.nativeElement.textContent).toContain('Högst 8');
});`,
        },
        {
          name: 'ratt.spec.ts',
          language: 'typescript',
          code: `it('tillåter högst åtta gäster', () => {
  const { f } = skapa({ antal: 9 });
  expect(f.antal().getError('max')?.message).toBe('Högst 8 gäster');
});`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Skriv en egen formulärmodell och översätt till och från domänmodellen vid gränsen.',
      'Håll modellens struktur statisk och dölj delar med <code>hidden()</code>.',
      'Lägg schemat i en konstant med <code>schema()</code> så att tester kan använda det.',
      'Anropa <code>reset(sparad)</code> efter en lyckad sparning.',
      'Testa regler isolerat med en injector, och bindningar och inskickning med en komponent.',
    ],
    dont: [
      'Binda domänmodellen direkt när den har valfria fält eller andra typer än kontrollerna.',
      'Modellera val som unioner som byter form.',
      'Hålla en egen <code>Map</code> med information per fält vid sidan av formuläret. ' +
        'Använd metadata.',
      'Anropa <code>form()</code> i ett test utan injection context.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'vilket-test',
      title: 'Isolerat test eller komponenttest?',
      instructions:
        'Välj för varje beteende om det testas bäst isolerat, med <code>form()</code> och en ' +
        'injector, eller med en renderad komponent.',
      component: () => import('./testval-labb/test-choice-lab').then((m) => m.TestChoiceLab),
      hints: [
        'Allt som bara beror på schemat går att testa isolerat.',
        'Behövs ett element, en händelse eller fokus krävs en komponent.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'modeller',
        type: 'single',
        prompt:
          'Servern skickar <code>start: Date</code>, men formuläret har ett datumfält och ett ' +
          'tidsfält. Var översätts datan?',
        options: [
          { id: 'a', text: 'In via linkedSignal, ut när formuläret skickas' },
          { id: 'b', text: 'I ett effect som skriver till modellen vid varje ändring' },
          { id: 'c', text: 'I mallen, med pipes på varje fält' },
        ],
        correct: ['a'],
        explanation:
          'Formulärmodellen följer kontrollerna. Översättningen sker vid gränserna, med två ' +
          'vanliga funktioner.',
      },
      {
        id: 'union',
        type: 'single',
        prompt: 'Varför är en union som byter form ett dåligt val för en formulärmodell?',
        options: [
          {
            id: 'a',
            text: 'Fälten för det andra valet försvinner, och det användaren skrev går förlorat',
          },
          { id: 'b', text: 'TypeScript kan inte typa unioner' },
          { id: 'c', text: 'Signal Forms kastar fel för unioner' },
        ],
        correct: ['a'],
        explanation:
          'Fältträdet följer modellen. Har modellen alla delar och döljer dem som inte gäller ' +
          'finns datan kvar.',
      },
      {
        id: 'metadata',
        type: 'single',
        prompt: 'Vad ger <code>falt().metadata(ENHET)</code> om ingen regel har satt nyckeln?',
        options: [
          { id: 'a', text: '<code>undefined</code>' },
          { id: 'b', text: 'En signal med värdet <code>undefined</code>' },
          { id: 'c', text: 'Det kastar ett fel' },
        ],
        correct: ['a'],
        explanation:
          'Därför läses den med <code>?.()</code>, eller efter en kontroll med ' +
          '<code>hasMetadata()</code>.',
      },
      {
        id: 'injector',
        type: 'single',
        prompt: 'Ett test anropar <code>form(modell, schema)</code> direkt. Vad händer?',
        options: [
          { id: 'a', text: 'Det kastar NG0203, form() behöver en injection context' },
          { id: 'b', text: 'Det fungerar, form() behöver inget från Angular' },
          { id: 'c', text: 'Formuläret skapas men reglerna körs aldrig' },
        ],
        correct: ['a'],
        explanation:
          'Ge den <code>{ injector: TestBed.inject(Injector) }</code> eller kör i ' +
          '<code>TestBed.runInInjectionContext()</code>.',
      },
      {
        id: 'dirty-guard',
        type: 'single',
        prompt:
          'Guarden använder <code>profil().dirty()</code>. Användaren sparar och lämnar sidan. ' +
          'Vad krävs för att guarden inte ska fråga?',
        options: [
          { id: 'a', text: 'Att action anropar reset() med det sparade värdet' },
          { id: 'b', text: 'Inget, submit() nollställer dirty' },
          { id: 'c', text: 'Att modellen sätts om med set()' },
        ],
        correct: ['a'],
        explanation:
          'Varken <code>submit()</code> eller <code>set()</code> ändrar <code>dirty</code>. ' +
          '<code>reset()</code> gör det.',
      },
    ],
  },
  summary: [
    'Formulärmodellen följer kontrollerna. Översätt till och från domänmodellen vid gränserna.',
    'Statisk struktur med <code>hidden()</code> bevarar det användaren skrivit när ett val ' +
      'byts.',
    'Metadata lägger information på fält. <code>required()</code> och <code>max()</code> ' +
      'använder samma mekanism.',
    '<code>dirty()</code> på roten räcker för en guard, om formuläret återställs efter ' +
      'sparning.',
    'Testa schemat isolerat med en injector, och bindningar och inskickning med en komponent.',
  ],
  readMore: [
    {
      title: 'Designing your form model',
      url: 'https://angular.dev/guide/forms/signals/model-design',
      source: 'guide',
      description: 'Formulärmodell, domänmodell och statisk struktur.',
    },
    {
      title: 'Field metadata',
      url: 'https://angular.dev/guide/forms/signals/field-metadata',
      source: 'guide',
      description: 'Inbyggd och egen metadata, reducers och managed metadata.',
    },
    {
      title: 'Testing Signal Forms',
      url: 'https://angular.dev/guide/forms/signals/testing',
      source: 'guide',
      description: 'Isolerade tester och komponenttester.',
    },
  ],
};
