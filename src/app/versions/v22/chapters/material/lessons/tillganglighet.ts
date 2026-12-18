import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om Angular Material: tillgänglighet med Material, CDK och Angular Aria. */
export const lesson: Lesson = {
  id: 'tillganglighet',
  title: 'Tillgänglighet med Material och CDK',
  intro:
    'Material bygger på riktiga <code>&lt;button&gt;</code>- och <code>&lt;input&gt;</code>-' +
    'element, följer ARIA-mönstren och sköter fokus i dialoger och menyer. Men ' +
    '<dfn title="tillgängligt namn">tillgängliga namn</dfn> på knappar, besked om det som händer i bakgrunden och fokus efter en ändring är ditt ' +
    'ansvar. Lektionen visar vad Material gör åt dig, vad du gör själv och vilka verktyg ' +
    'CDK och Angular Aria har för resten.',
  objectives: [
    'Ge knappar, fält och dialoger tillgängliga namn',
    'Meddela ändringar som inte syns med LiveAnnouncer',
    'Styra fokus när ett element försvinner eller en panel öppnas',
    'Välja mellan Material, CDK och Angular Aria för egna komponenter',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Vad Material gör, och vad du gör',
      paragraphs: [
        'Material sköter roller och tangentbord: en <code>mat-select</code> är en combobox med en listbox som panel, en ' +
          'dialog fångar fokus och lämnar tillbaka det när den stängs, en snackbar läses upp ' +
          'via en <dfn>levande region</dfn> (<code>aria-live</code>) och <code>mat-label</code> kopplas till sitt ' +
          'fält.',
        'Det Material inte kan veta är vad saker betyder. En ikonknapp behöver ett namn, en ' +
          'lista som laddats om behöver ett besked och fokus behöver ett nytt mål när elementet ' +
          'som hade det tas bort. <code>mat-icon</code> är dessutom dold för <dfn>skärmläsare</dfn> som ' +
          'standard, så en knapp med bara en ikon har inget namn alls.',
      ],
    },
    {
      kind: 'code',
      title: 'Besked med LiveAnnouncer',
      description:
        'Ändringar som inte flyttar fokus märks inte av den som använder skärmläsare. ' +
        '<code>LiveAnnouncer</code> läser upp en text via en dold <code>aria-live</code>-region.',
      files: [
        {
          name: 'uppgifter.ts',
          language: 'typescript',
          code: `export class Uppgifter {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly http = inject(HttpClient);

  protected readonly lista = httpResource<Uppgift[]>(() => '/api/uppgifter', {
    defaultValue: [],
  });

  async rensaKlara(): Promise<void> {
    const klara = this.lista.value().filter((u) => u.klar);
    try {
      await firstValueFrom(this.http.delete('/api/uppgifter/klara'));
      this.lista.update((l) => l.filter((u) => !u.klar));
      this.announcer.announce(\`\${klara.length} klara uppgifter borttagna\`);
    } catch {
      this.announcer.announce('Kunde inte ta bort uppgifterna', 'assertive');
    }
  }
}`,
        },
      ],
      notes: [
        {
          lines: '2',
          text: '<code>LiveAnnouncer</code> kommer från <code>@angular/cdk/a11y</code>.',
        },
        {
          lines: '14',
          text: 'Raderna försvinner, men fokus står kvar på knappen. Beskedet berättar vad som hände.',
        },
        {
          lines: '16',
          text:
            '<code>assertive</code> avbryter det som läses upp. Använd det bara för fel och ' +
            'annat brådskande. Standarden är <code>polite</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Fokus när elementet försvinner',
      description:
        'En dialog lämnar tillbaka fokus till elementet som öppnade den. Öppnades den från en ' +
        'meny finns menyalternativet inte längre, och fokus hamnar på <code>body</code>. Då ' +
        'flyttar du det själv.',
      files: [
        {
          name: 'uppgift-rad.html',
          language: 'html',
          code: `<button #menyKnapp matIconButton [matMenuTriggerFor]="meny" aria-label="Fler val">
  <mat-icon>more_vert</mat-icon>
</button>
<mat-menu #meny="matMenu">
  <button mat-menu-item (click)="bytNamn()">Byt namn</button>
</mat-menu>`,
        },
        {
          name: 'uppgift-rad.ts',
          language: 'typescript',
          code: `export class UppgiftRad {
  private readonly dialog = inject(MatDialog);
  private readonly menyKnapp = viewChild.required('menyKnapp', { read: ElementRef });

  bytNamn(): void {
    this.dialog
      .open(BytNamn, { restoreFocus: false })
      .afterClosed()
      .subscribe(() => this.menyKnapp().nativeElement.focus());
  }
}`,
        },
      ],
      notes: [
        {
          file: 'uppgift-rad.ts',
          lines: '3',
          text:
            '<code>read: ElementRef</code> ger själva <code>&lt;button&gt;</code>-elementet, ' +
            'inte direktivet.',
        },
        {
          file: 'uppgift-rad.ts',
          lines: '7-9',
          text:
            'Stäng av den automatiska återställningen och flytta fokus till menyknappen, där ' +
            'användaren var.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Verktyg i CDK',
      description:
        'För egna komponenter har <code>@angular/cdk/a11y</code> det som Material använder ' +
        'internt.',
      files: [
        {
          name: 'panel.html',
          language: 'html',
          code: `<div class="panel" role="dialog" aria-labelledby="panel-rubrik"
     cdkTrapFocus cdkTrapFocusAutoCapture>
  <h2 id="panel-rubrik">Filter</h2>
  <input cdkFocusInitial aria-label="Sök" />
  <button matButton (click)="stang()">Klar</button>
</div>

<p>
  <mat-icon>warning</mat-icon>
  <span class="cdk-visually-hidden">Varning:</span>
  Lagret är snart slut.
</p>`,
        },
        {
          name: 'panel.scss',
          language: 'scss',
          code: `@use '@angular/cdk';

.panel {
  border: 1px solid transparent;

  @include cdk.high-contrast {
    border-color: CanvasText;
  }
}`,
        },
      ],
      notes: [
        {
          lines: '1-2',
          text:
            '<code>cdkTrapFocus</code> håller Tab inom panelen. <code>AutoCapture</code> flyttar ' +
            'fokus in när panelen visas och tillbaka när den tas bort.',
        },
        {
          lines: '4',
          text:
            '<code>cdkFocusInitial</code> väljer var fokus hamnar. Det kräver ' +
            '<code>cdkTrapFocusAutoCapture</code>.',
        },
        {
          lines: '8-10',
          text:
            'Ikonen är dold för skärmläsare, så betydelsen står i en text som bara är ' +
            'osynlig på skärmen. Klassen följer med Materials tema.',
        },
        {
          file: 'panel.scss',
          lines: '4-8',
          text:
            'I Windows läge för hög kontrast ritas inte bakgrunder och skuggor. En genomskinlig ' +
            'ram får färg där och håller ihop panelen.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Angular Aria för egna komponenter',
      text:
        '<code>@angular/aria</code> är direktiv utan utseende för vanliga ARIA-mönster: ' +
        'combobox, listbox, meny, flikar, träd, grid och verktygsrad. De sköter tangentbord, ' +
        'fokus och ARIA-attribut, och du står för HTML och CSS. Paketet är stabilt sedan ' +
        'Angular 22. Välj Material när utseendet passar och Angular Aria när du bygger ett eget ' +
        'designsystem.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Ta bort fokusramen',
      description:
        'Utan en synlig <dfn>fokusindikator</dfn> vet den som använder tangentbord inte var den är. Vill du bara ' +
        'slippa ramen vid musklick finns <code>:focus-visible</code>.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `button:focus {
  outline: none;
}`,
        },
        {
          name: 'ratt.scss',
          language: 'scss',
          code: `html {
  @include mat.strong-focus-indicators();
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Egen aria-live som skapas med innehållet',
      description:
        'En <code>aria-live</code>-region måste finnas i sidan innan texten ändras. Skapas den ' +
        'tillsammans med texten läser de flesta skärmläsare inget.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@if (sparat()) {
  <p aria-live="polite">Ändringarna är sparade</p>
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `this.announcer.announce('Ändringarna är sparade');`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Klickbar div i stället för knapp',
      description:
        'En <code>div</code> med <code>(click)</code> går inte att nå med Tab, aktiveras inte ' +
        'med Enter eller Mellanslag och har ingen roll.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<div class="kort" (click)="oppna(produkt)">{{ produkt.namn }}</div>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<button class="kort" type="button" (click)="oppna(produkt)">
  {{ produkt.namn }}
</button>`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Ge varje ikonknapp ett namn med <code>aria-label</code>.',
      'Meddela resultat som inte syns där fokus är, med <code>LiveAnnouncer</code>.',
      'Flytta fokus själv när elementet som hade det försvinner.',
      'Slå på <code>mat.strong-focus-indicators()</code> och testa med bara tangentbord.',
      'Använd <code>@angular/aria</code> eller CDK när du bygger egna interaktiva komponenter.',
    ],
    dont: [
      'Ta bort fokusramar utan att ersätta dem.',
      'Använda <code>assertive</code> för vanliga besked.',
      'Stänga av Escape i dialoger.',
      'Bygga knappar och menyer av <code>div</code>-element.',
      'Lita på <code>title</code> som enda namn: den syns inte vid tangentbord eller pekskärm.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'namnge-knappar',
      title: 'Namnge ikonknapparna',
      instructions:
        'Verktygsraden har tre ikonknappar. Välj hur varje knapp får sitt namn och se vad en ' +
        'skärmläsare skulle säga. Ge alla tre ett svenskt namn som fungerar för alla.',
      component: () => import('./namn-labb/accessible-name-lab').then((m) => m.AccessibleNameLab),
      hints: [
        'Prova att visa ikonerna för skärmläsare med reglaget. Vad blir namnet då?',
        '<code>title</code> ger ett namn, men bara den som håller muspekaren över ser det.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'ikonsynlig',
        type: 'single',
        prompt:
          'En varningsikon ska betyda något för skärmläsare. Vad gör ' +
          '<code>&lt;mat-icon aria-hidden="false" aria-label="Varning"&gt;warning&lt;/mat-icon&gt;</code>?',
        options: [
          {
            id: 'a',
            text: 'Ikonen blir synlig för skärmläsare som en bild med namnet "Varning"',
          },
          { id: 'b', text: 'Material skriver över attributet med <code>aria-hidden="true"</code>' },
          { id: 'c', text: 'Skärmläsaren läser ligaturen "warning"' },
        ],
        correct: ['a'],
        explanation:
          '<code>mat-icon</code> sätter <code>aria-hidden="true"</code> bara om attributet ' +
          'saknas, och har <code>role="img"</code>. Med <code>aria-hidden="false"</code> syns ' +
          'ikonen, och <code>aria-label</code> ger den ett namn i stället för ligaturen.',
      },
      {
        id: 'announcer',
        type: 'single',
        prompt: 'När behövs <code>LiveAnnouncer</code>?',
        options: [
          { id: 'a', text: 'När något ändras utan att fokus flyttas dit' },
          { id: 'b', text: 'När en dialog öppnas' },
          { id: 'c', text: 'För varje klick' },
        ],
        correct: ['a'],
        explanation:
          'En dialog flyttar fokus och läses upp av sig själv. Ett besked behövs när ' +
          'ändringen sker någon annanstans.',
      },
      {
        id: 'meny',
        type: 'single',
        prompt:
          'En dialog öppnas från ett menyalternativ. Var hamnar fokus när den stängs, om du inte ' +
          'gör något?',
        options: [
          { id: 'a', text: 'På menyknappen' },
          { id: 'b', text: 'På <code>body</code>, eftersom menyalternativet inte finns kvar' },
          { id: 'c', text: 'På första knappen på sidan' },
        ],
        correct: ['b'],
        explanation:
          'Dialogen försöker återställa fokus till elementet som öppnade den. Det är borta när ' +
          'menyn har stängts.',
      },
      {
        id: 'live',
        type: 'single',
        prompt:
          'Varför läses <code>@if (x) { &lt;p aria-live="polite"&gt;…&lt;/p&gt; }</code> ofta inte upp?',
        options: [
          { id: 'a', text: 'Regionen måste finnas innan texten ändras' },
          { id: 'b', text: '<code>polite</code> läses aldrig upp' },
          { id: 'c', text: 'Angular tar bort <code>aria-live</code>' },
        ],
        correct: ['a'],
        explanation:
          'Skärmläsare bevakar regioner som redan finns. <code>LiveAnnouncer</code> har en som ' +
          'alltid ligger kvar.',
      },
      {
        id: 'aria',
        type: 'single',
        prompt: 'Ni bygger ett eget designsystem med en egen combobox. Vad passar?',
        options: [
          { id: 'a', text: '<code>@angular/aria</code>, som sköter beteendet utan utseende' },
          { id: 'b', text: 'Skriva om <code>mat-autocomplete</code> med CSS' },
          { id: 'c', text: 'En <code>div</code> med egna tangentbordshändelser' },
        ],
        correct: ['a'],
        explanation: 'Angular Aria har tangentbord, fokus och ARIA färdigt. Du ger HTML och CSS.',
      },
    ],
  },
  summary: [
    'Material sköter roller, tangentbord och fokus i sina komponenter. Namn och besked är ' +
      'ditt ansvar.',
    '<code>mat-icon</code> är dold för skärmläsare, så ikonknappar behöver ' +
      '<code>aria-label</code>.',
    '<code>LiveAnnouncer</code> meddelar ändringar som sker där fokus inte är.',
    'Flytta fokus själv när elementet som hade det försvinner.',
    'CDK och <code>@angular/aria</code> ger samma beteenden till egna komponenter.',
  ],
  readMore: [
    {
      title: 'Accessibility in Angular',
      url: 'https://angular.dev/best-practices/a11y',
      source: 'guide',
    },
    {
      title: 'CDK Accessibility',
      url: 'https://material.angular.dev/cdk/a11y/overview',
      source: 'material',
      description: 'LiveAnnouncer, FocusTrap, FocusMonitor och stilverktyg.',
    },
    {
      title: 'Angular Aria',
      url: 'https://angular.dev/guide/aria/overview',
      source: 'guide',
    },
    {
      title: 'Icon: Accessibility',
      url: 'https://material.angular.dev/components/icon/overview#accessibility',
      source: 'material',
    },
  ],
};
