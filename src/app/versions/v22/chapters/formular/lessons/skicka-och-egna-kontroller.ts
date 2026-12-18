import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om formulär: inskickning, serverfel, egna kontroller och reactive forms. */
export const lesson: Lesson = {
  id: 'skicka-och-egna-kontroller',
  title: 'Skicka in, serverfel och egna kontroller',
  intro:
    'Ett formulär är inte klart förrän datan har skickats och servern har svarat. Signal Forms ' +
    'har en färdig gång för det: alla interaktiva fält markeras som <code>touched</code>, ' +
    'valideringen kontrolleras, din funktion körs och fel från servern hamnar vid rätt fält. ' +
    'Lektionen visar också hur du gör en egen kontroll som fungerar med ' +
    '<code>[formField]</code> och hur Signal Forms och reactive forms kan blandas.',
  objectives: [
    'Skicka in ett formulär med FormRoot och en submission-funktion',
    'Visa att inskickning pågår och hindra dubbla inskickningar',
    'Lägga fel från servern på rätt fält',
    'Skriva en egen kontroll med FormValueControl',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Vad submit() gör',
      paragraphs: [
        'Inskickningen går i fyra steg. Först markeras alla interaktiva fält som ' +
          '<code>touched</code>, så att felen syns. Dolda, inaktiverade och skrivskyddade fält ' +
          'hoppas över. Finns det fel stannar det där. Annars körs ' +
          'din <code>action</code> med formuläret, och <code>submitting()</code> är sant så ' +
          'länge den håller på. Returnerar den fel läggs de på fälten de pekar ut.',
        'Direktivet <code>FormRoot</code> kopplar ihop det med ett ' +
          '<code>&lt;form&gt;</code>-element. Det sätter <code>novalidate</code>, stoppar ' +
          'webbläsarens egen inskickning och anropar <code>submit()</code> när användaren ' +
          'skickar formuläret.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: skapa konto',
      files: [
        {
          name: 'skapa-konto.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-skapa-konto',
  imports: [FormField, FormRoot],
  templateUrl: './skapa-konto.html',
})
export class SkapaKonto {
  private readonly api = inject(KontoApi);
  private readonly router = inject(Router);
  protected readonly modell = signal({ anvandarnamn: '', epost: '' });

  protected readonly konto = form(
    this.modell,
    (s) => {
      required(s.anvandarnamn);
      required(s.epost);
      email(s.epost);
    },
    {
      submission: {
        action: async (konto) => {
          const svar = await this.api.skapa(konto().value());
          if (svar.ok) {
            await this.router.navigate(['/konto', svar.id]);
            return;
          }
          return svar.fel.map((fel) => ({
            kind: 'server',
            message: fel.text,
            fieldTree: fel.falt === 'epost' ? konto.epost : konto.anvandarnamn,
          }));
        },
        onInvalid: (konto) => konto().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );
}`,
        },
        {
          name: 'skapa-konto.html',
          language: 'html',
          code: `<form [formRoot]="konto">
  <label>
    Användarnamn
    <input [formField]="konto.anvandarnamn" />
  </label>
  <label>
    E-post
    <input type="email" [formField]="konto.epost" />
  </label>
  <button type="submit" [disabled]="konto().submitting()">
    {{ konto().submitting() ? 'Skapar konto…' : 'Skapa konto' }}
  </button>
</form>`,
        },
      ],
      notes: [
        {
          lines: '3',
          text: '<code>FormRoot</code> importeras precis som <code>FormField</code>.',
        },
        {
          lines: '20-21',
          text:
            '<code>action</code> körs bara när inga regler har fallerat. Den får formulärets ' +
            'fältträd, och värdet läser du som vanligt.',
        },
        {
          lines: '22-25',
          text:
            'Lyckas det returnerar du ingenting. Sidoeffekter som navigering lägger du här, där ' +
            'svaret finns.',
        },
        {
          lines: '26-30',
          text:
            'Fel från servern returneras. <code>fieldTree</code> avgör vilket fält felet hamnar ' +
            'på. Utan det hamnar felet på hela formuläret.',
        },
        {
          lines: '32',
          text:
            '<code>onInvalid</code> körs när valideringen stoppade inskickningen. Här flyttas ' +
            'fokus till det första felet.',
        },
        {
          file: 'skapa-konto.html',
          lines: '1',
          text:
            '<code>[formRoot]</code> på <code>&lt;form&gt;</code> gör att Enter och knappar med ' +
            '<code>type="submit"</code> startar inskickningen.',
        },
        {
          file: 'skapa-konto.html',
          lines: '10-12',
          text:
            '<code>submitting()</code> är sant medan <code>action</code> körs. Ett nytt försök ' +
            'under tiden ger ändå <code>false</code> utan att köra något.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Serverfel och väntande regler',
      paragraphs: [
        'Fel från <code>action</code> visas i fältets <code>errors()</code> tillsammans med ' +
          'valideringsfelen. Skillnaden är att de försvinner när användaren ändrar fältet och ' +
          'inte kommer tillbaka förrän formuläret skickas igen.',
        'Som standard får inskickningen gå vidare medan asynkrona regler fortfarande väntar, så ' +
          "länge inga regler har fallerat. Med <code>ignoreValidators: 'none'</code> måste " +
          "allt vara klart först. Med <code>'all'</code> skickas formuläret oavsett " +
          'validering, vilket passar för att spara utkast.',
        'Du kan också anropa <code>submit(formulär, action)</code> själv, till exempel för ett ' +
          'steg i en guide. Den returnerar <code>true</code> om allt gick bra.',
      ],
    },
    {
      kind: 'explanation',
      title: 'Egna kontroller',
      paragraphs: [
        'En komponent blir en kontroll genom att implementera <code>FormValueControl</code> ' +
          'med en <code>value</code>-signal skapad med <code>model()</code>. För av/på-kontroller ' +
          'finns <code>FormCheckboxControl</code> med <code>checked</code> i stället. Mer behövs ' +
          'inte: <code>[formField]</code> binder sedan värdet åt båda hållen.',
        'Vill kontrollen veta mer om fältet lägger du till inputs med samma namn som i ' +
          'fältets tillstånd: <code>disabled</code>, <code>invalid</code>, <code>errors</code>, ' +
          '<code>required</code> och så vidare. <code>[formField]</code> fyller i dem. För att ' +
          'fältet ska bli <code>touched</code> skickar kontrollen ut <code>touch</code>. Att ' +
          'fältet blir <code>dirty</code> sköter <code>[formField]</code> ' +
          'själv när kontrollen skriver till <code>value</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: betyg med stjärnor',
      files: [
        {
          name: 'betyg.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-betyg',
  template: \`
    <div role="group" aria-label="Betyg" [class.ogiltig]="invalid()" (focusout)="touch.emit()">
      @for (n of [1, 2, 3, 4, 5]; track n) {
        <button
          type="button"
          [attr.aria-pressed]="n === value()"
          [attr.aria-label]="n + ' av 5'"
          [disabled]="disabled()"
          (click)="value.set(n)"
        >
          {{ value() >= n ? '★' : '☆' }}
        </button>
      }
    </div>
  \`,
})
export class Betyg implements FormValueControl<number> {
  readonly value = model(0);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touch = output<void>();
}`,
        },
        {
          name: 'recension.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-recension',
  imports: [FormField, Betyg],
  template: \`
    <app-betyg [formField]="recension.betyg" />
    <textarea [formField]="recension.text"></textarea>
  \`,
})
export class Recension {
  protected readonly modell = signal({ betyg: 0, text: '' });
  protected readonly recension = form(this.modell, (s) => {
    min(s.betyg, 1, { message: 'Välj ett betyg' });
    maxLength(s.text, 500);
  });
}`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            '<code>focusout</code> bubblar upp från knapparna, så fältet blir ' +
            '<code>touched</code> när fokus lämnar en av dem.',
        },
        {
          lines: '8',
          text:
            'Vanliga knappar med <code>aria-pressed</code> visar vilket betyg som är valt. ' +
            'De nås med Tab, och gruppen får ett namn med <code>aria-label</code>.',
        },
        {
          lines: '11',
          text:
            'Att skriva till <code>value</code> är allt som behövs för att uppdatera fältet och ' +
            'modellen.',
        },
        {
          lines: '19',
          text:
            'Interfacet kontrollerar att komponenten har rätt form. Det är <code>value</code> ' +
            'som gör den till en kontroll.',
        },
        {
          lines: '21-23',
          text:
            'Valfria delar. <code>[formField]</code> sätter <code>disabled</code> och ' +
            '<code>invalid</code> och lyssnar på <code>touch</code>.',
        },
        {
          file: 'recension.ts',
          lines: '5',
          text: 'Den egna kontrollen binds på samma sätt som ett vanligt element.',
        },
        {
          file: 'recension.ts',
          lines: '12',
          text:
            '<code>required()</code> räknar <code>0</code> som ett värde, så ett minsta betyg ' +
            'uttrycks med <code>min()</code>.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Reactive forms i samma app',
      text:
        'Du behöver inte skriva om allt på en gång. Med <code>compatForm</code> från ' +
        '<code>@angular/forms/signals/compat</code> kan en befintlig <code>FormControl</code> ' +
        'ligga i en Signal Forms-modell, och <code>SignalFormControl</code> går åt andra hållet. ' +
        'Signal Forms sätter inga klasser som <code>ng-invalid</code>, men ' +
        '<code>provideSignalFormsConfig({ classes: NG_STATUS_CLASSES })</code> slår på dem om ' +
        'befintlig CSS bygger på dem. <code>provideSignalFormsConfig</code> importeras från ' +
        '<code>@angular/forms/signals</code> och <code>NG_STATUS_CLASSES</code> från ' +
        '<code>@angular/forms/signals/compat</code>. Nästa lektion, Från reactive forms till ' +
        'Signal Forms, går igenom migreringen i detalj.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Kasta fel i stället för att returnera dem',
      description:
        'Ett kastat fel gör att <code>submit()</code> avvisas, och användaren ser inget vid ' +
        'fälten. Returnera felen så visas de där de hör hemma.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `action: async (konto) => {
  const svar = await this.api.skapa(konto().value());
  if (!svar.ok) throw new Error('Användarnamnet är upptaget');
},`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `action: async (konto) => {
  const svar = await this.api.skapa(konto().value());
  if (svar.ok) return;
  return { kind: 'upptaget', message: 'Användarnamnet är upptaget', fieldTree: konto.anvandarnamn };
},`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Skicka utan submit()',
      description:
        'En egen kontroll av <code>valid()</code> markerar inga fält, så användaren ser inte ' +
        'varför inget händer. Den stoppar inte heller dubbla klick.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `async spara(): Promise<void> {
  if (this.konto().valid()) await this.api.skapa(this.modell());
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `async spara(): Promise<void> {
  await submit(this.konto, async (konto) => {
    await this.api.skapa(konto().value());
  });
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'En kontroll som aldrig blir touched',
      description:
        'Utan <code>touch</code> blir fältet bara <code>touched</code> vid inskickning. Felen ' +
        'som visas med <code>touched() && invalid()</code> dyker då upp först när användaren ' +
        'försöker skicka.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export class Betyg implements FormValueControl<number> {
  readonly value = model(0);
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export class Betyg implements FormValueControl<number> {
  readonly value = model(0);
  readonly touch = output<void>(); // skickas när fokus lämnar kontrollen
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Skicka formulär med <code>[formRoot]</code> och <code>submission.action</code>.',
      'Returnera serverfel med <code>fieldTree</code> så att de hamnar vid rätt fält.',
      'Lägg sidoeffekter som navigering i <code>action</code>.',
      'Visa <code>submitting()</code> och flytta fokus till första felet i ' +
        '<code>onInvalid</code>.',
      'Skriv egna kontroller med <code>model()</code> och skicka <code>touch</code>.',
    ],
    dont: [
      'Kontrollera <code>valid()</code> själv i stället för att använda <code>submit()</code>.',
      'Kasta fel från <code>action</code> för saker användaren ska rätta.',
      'Skriva en <code>ControlValueAccessor</code> för nya kontroller i Signal Forms.',
      'Skriva om fungerande reactive forms i ett svep. Blanda med <code>compatForm</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'egen-kontroll',
      title: 'Koppla in en egen kontroll',
      instructions:
        'Betygskontrollen implementerar <code>FormValueControl&lt;number&gt;</code> och är ' +
        'bunden med <code>[formField]</code>. Kryssrutorna styr vad kontrollen använder: ' +
        '<code>value</code> krävs alltid, de andra kan du slå på en i taget. Tabellen visar ' +
        'fältets tillstånd. Lämna först kontrollen med Tab utan <code>touch</code> och se vad ' +
        'som händer med <code>touched()</code>. Koppla sedan in <code>touch</code>, ' +
        '<code>invalid</code> och <code>disabled</code> så att fältet blir <code>touched</code>, ' +
        'kontrollen visar felet själv och spärras när betyget är låst.',
      component: () =>
        import('./egen-kontroll-labb/custom-control-lab').then((m) => m.CustomControlLab),
      hints: [
        'Klicka på en stjärna: fältet blir <code>dirty</code> redan med bara <code>value</code>.',
        '<code>touched()</code> ändras bara när kontrollen skickar <code>touch</code>. Flytta ' +
          'fokus till en stjärna och tryck Tab för att lämna kontrollen.',
        '<code>[formField]</code> fyller i <code>disabled</code> och <code>invalid</code>, men ' +
          'det syns bara om kontrollen använder dem i sin mall.',
      ],
      solution: [
        {
          name: 'betyg.ts',
          language: 'typescript',
          code: `export class Betyg implements FormValueControl<number> {
  readonly value = model(0); // krävs: [formField] binder värdet åt båda hållen
  readonly disabled = input(false); // fylls i av [formField], används för [disabled] på knapparna
  readonly invalid = input(false); // fylls i av [formField], används för klassen ogiltig
  readonly touch = output<void>(); // skickas när fokus lämnar kontrollen
}`,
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
        prompt: 'Användaren skickar ett formulär där ett obligatoriskt fält är tomt. Vad händer?',
        options: [
          {
            id: 'a',
            text: 'Alla interaktiva fält markeras som touched, action körs inte och submit() ger false',
          },
          { id: 'b', text: 'action körs och får felet som argument' },
          { id: 'c', text: 'Webbläsaren visar sin egen felbubbla' },
        ],
        correct: ['a'],
        explanation:
          'Inskickningen stannar vid valideringen. Att fälten blir touched gör att felen syns.',
      },
      {
        id: 'serverfel',
        type: 'single',
        prompt: 'Hur hamnar ett fel från servern vid e-postfältet?',
        options: [
          {
            id: 'a',
            text: 'action returnerar ett fel med <code>fieldTree: konto.epost</code>',
          },
          { id: 'b', text: 'action kastar ett fel med fältets namn' },
          { id: 'c', text: 'Man lägger till en <code>validate()</code> efteråt' },
        ],
        correct: ['a'],
        explanation:
          'Returnerade fel läggs på fältet de pekar ut, eller på formuläret om de inte pekar ' +
          'ut något.',
      },
      {
        id: 'forsvinner',
        type: 'single',
        prompt: 'När försvinner ett fel som kom från servern?',
        options: [
          { id: 'a', text: 'När användaren ändrar fältet' },
          { id: 'b', text: 'När fältet blir touched' },
          { id: 'c', text: 'Först när formuläret skickas igen' },
        ],
        correct: ['a'],
        explanation:
          'Serverfel är engångssvar. De försvinner vid ändring och kommer inte tillbaka förrän ' +
          'nästa inskickning.',
      },
      {
        id: 'kontroll',
        type: 'single',
        prompt:
          'Vad behöver en ny kontroll för ett textvärde minst, utan ' +
          '<code>ControlValueAccessor</code>, för att fungera med <code>[formField]</code>?',
        options: [
          { id: 'a', text: 'En <code>value</code> skapad med <code>model()</code>' },
          { id: 'b', text: 'En <code>checked</code> skapad med <code>model()</code>' },
          { id: 'c', text: 'Inputs för både value, errors och touched' },
        ],
        correct: ['a'],
        explanation:
          'En <code>FormValueControl</code> behöver bara <code>value</code>, allt annat är ' +
          'valfritt. <code>checked</code> hör till <code>FormCheckboxControl</code> för ' +
          'av/på-värden. Befintliga komponenter med <code>ControlValueAccessor</code> fungerar ' +
          'också med <code>[formField]</code>.',
      },
      {
        id: 'dubbelklick',
        type: 'single',
        prompt: 'Användaren klickar på Skicka igen medan action fortfarande körs. Vad händer?',
        options: [
          { id: 'a', text: 'Det andra försöket ger false direkt utan att köra action' },
          { id: 'b', text: 'action körs en gång till parallellt' },
          { id: 'c', text: 'Den första inskickningen avbryts' },
        ],
        correct: ['a'],
        explanation:
          'Bara en inskickning åt gången. Att låsa knappen med <code>submitting()</code> gör ' +
          'det tydligt för användaren.',
      },
    ],
  },
  summary: [
    '<code>submit()</code> markerar fälten, stoppar vid fel, kör <code>action</code> och lägger ' +
      'returnerade fel på fälten.',
    '<code>[formRoot]</code> kopplar inskickningen till ett <code>&lt;form&gt;</code> och sätter ' +
      '<code>novalidate</code>.',
    'Serverfel returneras med <code>fieldTree</code> och försvinner när användaren ändrar ' +
      'fältet.',
    'En egen kontroll behöver bara <code>value = model()</code>. Valfria inputs och ' +
      '<code>touch</code> kopplar den till resten av tillståndet.',
    'Signal Forms och reactive forms kan blandas med <code>compatForm</code> och ' +
      '<code>SignalFormControl</code>.',
  ],
  readMore: [
    {
      title: 'Form submission',
      url: 'https://angular.dev/guide/forms/signals/form-submission',
      source: 'guide',
      description: 'submit(), FormRoot, serverfel, onInvalid och ignoreValidators.',
    },
    {
      title: 'Custom controls',
      url: 'https://angular.dev/guide/forms/signals/custom-controls',
      source: 'guide',
    },
    {
      title: 'Migrating existing forms to Signal Forms',
      url: 'https://angular.dev/guide/forms/signals/migration',
      source: 'guide',
      description: 'compatForm, SignalFormControl och statusklasser.',
    },
  ],
};
