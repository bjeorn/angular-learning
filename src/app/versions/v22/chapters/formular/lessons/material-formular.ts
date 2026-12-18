import { Lesson } from '../../../../../core/models/lesson.model';

/**
 * Sjätte lektionen om formulär: Signal Forms med Angular Material 22. mat-form-field, felvisning
 * med ErrorStateMatcher, datepicker och stepper.
 */
export const lesson: Lesson = {
  id: 'material-formular',
  title: 'Signal Forms med Angular Material',
  intro:
    'Material 22 stöder Signal Forms direkt. <code>matInput</code>, <code>mat-select</code>, ' +
    '<code>mat-checkbox</code>, datepickern och de andra kontrollerna binds med ' +
    '<code>[formField]</code>, och <code>mat-form-field</code> läser fältets tillstånd för ' +
    'att visa asterisk, felfärg och felmeddelanden. Lektionen visar hur delarna hänger ihop, ' +
    'hur du styr när felen syns och vad som skiljer sig från reactive forms.',
  objectives: [
    'Binda Material-kontroller med [formField] och visa fel med mat-error',
    'Förklara när mat-form-field visar fel och ändra det med en ErrorStateMatcher',
    'Använda datepickern med en Date-modell och hantera dess parse-fel',
    'Dela upp ett formulär i steg med mat-stepper och stepControl',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Kontrollerna läser fältets tillstånd',
      paragraphs: [
        'Du importerar <code>FormField</code> som vanligt, plus Material-modulerna. ' +
          '<code>[formField]</code> på en Material-kontroll gör samma sak som på ett vanligt ' +
          '<code>&lt;input&gt;</code>: värdet binds åt båda hållen, och reglerna i schemat styr ' +
          'kontrollen.',
        '<code>mat-form-field</code> hämtar resten själv. <code>required()</code> ger asterisk ' +
          'vid etiketten och <code>aria-required</code>. <code>disabled()</code> låser ' +
          'kontrollen. När fältet är i <strong>error state</strong> blir det rött, ' +
          '<code>&lt;mat-error&gt;</code> visas och <code>&lt;mat-hint&gt;</code> döljs.',
        'Fältet är i error state när det är <code>invalid()</code> och <code>touched()</code>. ' +
          'Därför behövs ingen <code>@if</code> runt <code>&lt;mat-error&gt;</code>: den visas ' +
          'bara när fältet är i error state. Eftersom <code>submit()</code> markerar alla fält ' +
          'som touched visas alla fel när användaren försöker skicka.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: kontaktformulär',
      files: [
        {
          name: 'kontakt.ts',
          language: 'typescript',
          code: `import { email, form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

interface Kontakt {
  namn: string;
  epost: string;
  amne: string;
  meddelande: string;
  villkor: boolean;
}

@Component({
  selector: 'app-kontakt',
  imports: [
    FormField,
    FormRoot,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './kontakt.html',
})
export class KontaktForm {
  private readonly api = inject(KontaktApi);

  protected readonly modell = signal<Kontakt>({
    namn: '',
    epost: '',
    amne: '',
    meddelande: '',
    villkor: false,
  });

  protected readonly kontakt = form(
    this.modell,
    (s) => {
      required(s.namn, { message: 'Ange ditt namn' });
      required(s.epost, { message: 'Ange din e-post' });
      email(s.epost, { message: 'Ange en giltig e-post' });
      required(s.amne, { message: 'Välj ett ämne' });
      maxLength(s.meddelande, 500, { message: 'Högst 500 tecken' });
      required(s.villkor, { message: 'Du behöver godkänna villkoren' });
    },
    {
      submission: {
        action: async (kontakt) => {
          await this.api.skicka(kontakt().value());
        },
      },
    },
  );
}`,
        },
        {
          name: 'kontakt.html',
          language: 'html',
          code: `<form [formRoot]="kontakt">
  <mat-form-field>
    <mat-label>Namn</mat-label>
    <input matInput [formField]="kontakt.namn" autocomplete="name" />
    <mat-error>{{ kontakt.namn().errors()[0]?.message }}</mat-error>
  </mat-form-field>

  <mat-form-field>
    <mat-label>E-post</mat-label>
    <input matInput type="email" [formField]="kontakt.epost" autocomplete="email" />
    <mat-hint>Vi svarar inom två arbetsdagar</mat-hint>
    @for (fel of kontakt.epost().errors(); track fel.kind) {
      <mat-error>{{ fel.message }}</mat-error>
    }
  </mat-form-field>

  <mat-form-field>
    <mat-label>Ämne</mat-label>
    <mat-select [formField]="kontakt.amne">
      <mat-option value="support">Support</mat-option>
      <mat-option value="faktura">Faktura</mat-option>
      <mat-option value="ovrigt">Övrigt</mat-option>
    </mat-select>
    <mat-error>{{ kontakt.amne().errors()[0]?.message }}</mat-error>
  </mat-form-field>

  <mat-form-field>
    <mat-label>Meddelande</mat-label>
    <textarea matInput [formField]="kontakt.meddelande"></textarea>
    <mat-hint align="end">{{ modell().meddelande.length }} / 500</mat-hint>
    <mat-error>{{ kontakt.meddelande().errors()[0]?.message }}</mat-error>
  </mat-form-field>

  <mat-checkbox [formField]="kontakt.villkor">Jag godkänner villkoren</mat-checkbox>
  @let villkor = kontakt.villkor();
  @if (villkor.touched() && villkor.invalid()) {
    <p class="fel" role="alert">{{ villkor.errors()[0].message }}</p>
  }

  <button matButton="filled" type="submit">Skicka</button>
</form>`,
        },
      ],
      notes: [
        {
          lines: '1-6',
          text:
            '<code>FormField</code> kommer från Angular, resten från Material. Inget extra ' +
            'paket eller direktiv behövs för att de ska fungera ihop.',
        },
        {
          lines: '50',
          text:
            '<code>required()</code> på en boolean betyder att rutan måste vara ikryssad, som ' +
            'för en vanlig checkbox.',
        },
        {
          file: 'kontakt.html',
          lines: '4',
          text: 'Etiketten får en asterisk av sig själv eftersom fältet har <code>required()</code>.',
        },
        {
          file: 'kontakt.html',
          lines: '5',
          text:
            '<code>&lt;mat-error&gt;</code> visas bara i error state, alltså efter att fältet ' +
            'lämnats eller formuläret skickats. <code>?.</code> skyddar när det inte finns något ' +
            'fel.',
        },
        {
          file: 'kontakt.html',
          lines: '11-14',
          text:
            'Hinten döljs när felet visas. Vill du visa alla fel samtidigt går det bra med ' +
            'flera <code>&lt;mat-error&gt;</code>.',
        },
        {
          file: 'kontakt.html',
          lines: '33-37',
          text:
            'Checkboxar, radioknappar och slide toggles ligger inte i en ' +
            '<code>mat-form-field</code>, så felet visas med en egen <code>@if</code>.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Ändra när felen visas',
      paragraphs: [
        'Vad som räknas som error state bestäms av en <code>ErrorStateMatcher</code>. För ' +
          'Signal Forms frågar Material dess metod <code>isSignalErrorState(field)</code>, som ' +
          'får fältet och svarar sant eller falskt. Standardversionen svarar ' +
          '<code>invalid() &amp;&amp; touched()</code>.',
        'Material har också <code>ShowOnDirtyErrorStateMatcher</code>, som visar felet så fort ' +
          'användaren har ändrat fältet. Den kan anges för hela appen som provider, eller för ' +
          'ett enskilt fält med <code>[errorStateMatcher]</code>. En egen matcher måste ' +
          'fortfarande ha <code>isErrorState()</code> för reactive forms, men den kan returnera ' +
          '<code>false</code> om appen bara använder Signal Forms.',
        'Se upp med <code>ShowOnDirtyErrorStateMatcher</code> och Signal Forms: den tittar bara ' +
          'på <code>dirty()</code>. <code>submit()</code> gör fälten touched men inte dirty, så ' +
          'fält som användaren aldrig rört visar inget fel när formuläret skickas. Vill du ' +
          'visa fel tidigt och ändå se dem vid inskickning behöver du en egen matcher som ' +
          'tittar på båda.',
      ],
    },
    {
      kind: 'code',
      title: 'En egen ErrorStateMatcher',
      files: [
        {
          name: 'direkt-fel.ts',
          language: 'typescript',
          code: `import { Field } from '@angular/forms/signals';
import { ErrorStateMatcher } from '@angular/material/core';

/** Visar felet så fort fältet har ändrats eller lämnats. */
export class DirektFel implements ErrorStateMatcher {
  isErrorState(): boolean {
    return false;
  }

  isSignalErrorState(field: Field<unknown> | null): boolean {
    if (!field) return false;
    const state = field();
    return state.invalid() && (state.dirty() || state.touched());
  }
}`,
        },
        {
          name: 'app.config.ts',
          language: 'typescript',
          code: `import { ErrorStateMatcher, ShowOnDirtyErrorStateMatcher } from '@angular/material/core';

export const appConfig: ApplicationConfig = {
  providers: [{ provide: ErrorStateMatcher, useClass: ShowOnDirtyErrorStateMatcher }],
};`,
        },
        {
          name: 'losenord.html',
          language: 'html',
          code: `<mat-form-field>
  <mat-label>Nytt lösenord</mat-label>
  <input matInput type="password" [formField]="konto.losenord" [errorStateMatcher]="direktFel" />
  @for (fel of konto.losenord().errors(); track fel.kind) {
    <mat-error>{{ fel.message }}</mat-error>
  }
</mat-form-field>`,
        },
      ],
      notes: [
        {
          lines: '6-8',
          text: 'Används bara av reactive forms. Material kräver att metoden finns.',
        },
        {
          lines: '10',
          text:
            '<code>field</code> är fältträdet. Anropa det för att läsa tillståndet, precis som ' +
            'i en komponent.',
        },
        {
          file: 'app.config.ts',
          lines: '4',
          text:
            'Gäller alla Material-kontroller i appen som inte har en egen ' +
            '<code>[errorStateMatcher]</code>.',
        },
        {
          file: 'losenord.html',
          lines: '3',
          text:
            'Bara det här fältet visar fel medan användaren skriver, till exempel för ' +
            'lösenordsregler.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Datepicker med Date i modellen',
      description:
        'Datepickern arbetar med <code>Date</code> (eller den typ din <code>DateAdapter</code> ' +
        'använder). Ett tomt datum är <code>null</code>. Skriver användaren något som inte går ' +
        'att tolka får fältet felet <code>matDatepickerParse</code>, som saknar ' +
        '<code>message</code>.',
      files: [
        {
          name: 'bokning.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-bokning',
  imports: [FormField, MatFormFieldModule, MatInputModule, MatDatepickerModule],
  providers: [provideNativeDateAdapter()],
  template: \`
    <mat-form-field>
      <mat-label>Ankomst</mat-label>
      <input matInput [matDatepicker]="ankomst" [formField]="bokning.ankomst" />
      <mat-datepicker-toggle matIconSuffix [for]="ankomst" />
      <mat-datepicker #ankomst />
      <mat-error>{{ felText(bokning.ankomst().errors()[0]) }}</mat-error>
    </mat-form-field>
  \`,
})
export class Bokning {
  protected readonly idag = new Date();
  protected readonly modell = signal<{ ankomst: Date | null }>({ ankomst: null });

  protected readonly bokning = form(this.modell, (s) => {
    required(s.ankomst, { message: 'Välj ett datum' });
    minDate(s.ankomst, () => this.idag, { message: 'Datumet har redan passerat' });
  });

  protected felText(fel: ValidationError | undefined): string {
    if (!fel) return '';
    if (fel.kind === 'matDatepickerParse') return 'Skriv ett giltigt datum';
    return fel.message ?? '';
  }
}`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            'Datepickern behöver en <code>DateAdapter</code>. Här den inbyggda för ' +
            '<code>Date</code>, men du kan välja en annan i appens providers.',
        },
        {
          lines: '17',
          text: 'Ett tomt datum är <code>null</code>, aldrig <code>undefined</code>.',
        },
        {
          lines: '21',
          text:
            '<code>minDate()</code> jämför datum. Värdet kan vara en funktion så att gränsen ' +
            'följer en signal.',
        },
        {
          lines: '24-28',
          text:
            'Parse-felet kommer från datepickern, inte från schemat, så det har inget ' +
            'meddelande. Ge det en text själv.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Formulär i steg med mat-stepper',
      description:
        'Ett formulär kan delas upp i steg utan att delas upp i flera formulär. Varje steg får ' +
        'en del av fältträdet som <code>stepControl</code>, och med <code>linear</code> går det ' +
        'inte att gå vidare förrän den delen är giltig.',
      files: [
        {
          name: 'registrering.html',
          language: 'html',
          code: `<mat-stepper linear>
  <mat-step [stepControl]="reg.konto" label="Konto">
    <app-konto-falt [konto]="reg.konto" />
    <button matButton="filled" matStepperNext>Nästa</button>
  </mat-step>

  <mat-step [stepControl]="reg.adress" label="Adress">
    <app-adress-falt [adress]="reg.adress" />
    <button matButton matStepperPrevious>Tillbaka</button>
    <button matButton="filled" matStepperNext>Nästa</button>
  </mat-step>

  <mat-step label="Bekräfta">
    <app-sammanfattning [data]="modell()" />
    <button matButton="filled" (click)="skicka()">Skapa konto</button>
  </mat-step>
</mat-stepper>`,
        },
      ],
      notes: [
        {
          lines: '2',
          text:
            '<code>reg.konto</code> är en del av samma formulär. Steget är giltigt när allt i ' +
            'den delen är giltigt.',
        },
        {
          lines: '3',
          text:
            'Varje steg är en egen komponent som tar emot sitt <code>FieldTree</code>, som i ' +
            'förra lektionen.',
        },
        {
          lines: '15',
          text:
            '<code>skicka()</code> anropar <code>submit(this.reg, ...)</code>. Hela modellen ' +
            'finns redan samlad.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Binda disabled eller required på kontrollen',
      description:
        'Med <code>[formField]</code> är det schemat som styr. Kompilatorn stoppar ' +
        '<code>[disabled]</code>, <code>required</code> och liknande bredvid ' +
        '<code>[formField]</code> med felet NG8022. Lägg villkoret i schemat i stället.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<mat-select [formField]="order.frakt" [disabled]="hamtas()" required>`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly order = form(this.modell, (s) => {
  required(s.frakt);
  disabled(s.frakt, { when: () => this.hamtas() });
});`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Visa message för datepickerns parse-fel',
      description:
        'Felet <code>matDatepickerParse</code> har inget <code>message</code>, så felrutan ' +
        'blir tom just när användaren behöver hjälp.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<mat-error>{{ bokning.ankomst().errors()[0]?.message }}</mat-error>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<mat-error>{{ felText(bokning.ankomst().errors()[0]) }}</mat-error>`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Lägga touched-villkoret runt mat-error',
      description:
        'Det fungerar, men villkoret finns redan i <code>mat-form-field</code>, och de två kan ' +
        'glida isär om ni byter <code>ErrorStateMatcher</code>. Låt Material avgöra.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@if (kontakt.namn().touched() && kontakt.namn().invalid()) {
  <mat-error>{{ kontakt.namn().errors()[0].message }}</mat-error>
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<mat-error>{{ kontakt.namn().errors()[0]?.message }}</mat-error>`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Använda ShowOnDirtyErrorStateMatcher och räkna med fel vid inskickning',
      description:
        'Med reactive forms visar den fel även när formuläret skickats. För Signal Forms ' +
        'tittar den bara på <code>dirty()</code>, och tomma fält som aldrig ändrats är inte ' +
        'dirty efter <code>submit()</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `providers: [{ provide: ErrorStateMatcher, useClass: ShowOnDirtyErrorStateMatcher }]`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `// DirektFel visar fel när fältet är dirty ELLER touched
providers: [{ provide: ErrorStateMatcher, useClass: DirektFel }]`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Glömma FormField i imports',
      text:
        'Material-modulerna räcker inte. Utan <code>FormField</code> i komponentens ' +
        "<code>imports</code> stoppar kompilatorn med \"Can't bind to 'formField'\".",
    },
  ],
  bestPractice: {
    do: [
      'Bind Material-kontroller med <code>[formField]</code> och låt schemat styra required och ' +
        'disabled.',
      'Lägg <code>&lt;mat-error&gt;</code> direkt i <code>mat-form-field</code> och låt error ' +
        'state avgöra när det visas.',
      'Byt <code>ErrorStateMatcher</code> globalt eller per fält när felen ska synas tidigare.',
      'Ge datepickerns parse-fel en egen text.',
      'Dela upp långa formulär med <code>mat-stepper</code> och en del av fältträdet per steg.',
    ],
    dont: [
      'Binda <code>[disabled]</code> eller <code>required</code> bredvid <code>[formField]</code>.',
      'Skapa ett formulär per steg i en stepper och slå ihop dem i slutet.',
      'Använda <code>undefined</code> som tomt datum.',
      'Glömma att visa fel för checkboxar och radioknappar, som inte har någon ' +
        '<code>mat-form-field</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'felvisning',
      title: 'Styr när felen syns',
      instructions:
        'Formuläret använder Material med Signal Forms. Växla mellan standardmatchern, ' +
        '<code>ShowOnDirtyErrorStateMatcher</code> och en egen matcher, och se när felen dyker ' +
        'upp. Prova också att skicka med varje matcher. Klara alla tre målen.',
      component: () => import('./felvisnings-labb/error-state-lab').then((m) => m.ErrorStateLab),
      hints: [
        'Med standardmatchern: klicka i ett fält och lämna det.',
        'Med dirty-matchern: skriv en bokstav i e-posten utan att lämna fältet.',
        'Med den egna matchern: tryck på Skicka med tomma fält.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'error-state',
        type: 'single',
        prompt: 'När visar <code>mat-form-field</code> ett fel för ett Signal Forms-fält?',
        options: [
          { id: 'a', text: 'När fältet är invalid() och touched()' },
          { id: 'b', text: 'Så fort fältet är invalid()' },
          { id: 'c', text: 'När fältet är invalid() och dirty()' },
        ],
        correct: ['a'],
        explanation:
          'Standardmatchern svarar <code>invalid() &amp;&amp; touched()</code>. ' +
          '<code>ShowOnDirtyErrorStateMatcher</code> använder dirty i stället.',
      },
      {
        id: 'asterisk',
        type: 'single',
        prompt: 'Hur får etiketten en asterisk för ett obligatoriskt fält?',
        options: [
          { id: 'a', text: 'Av sig själv, eftersom schemat har required() för fältet' },
          { id: 'b', text: 'Genom att lägga till required på input-elementet' },
          { id: 'c', text: 'Genom att skriva * i mat-label' },
        ],
        correct: ['a'],
        explanation:
          '<code>mat-form-field</code> läser <code>required()</code> från fältets tillstånd.',
      },
      {
        id: 'submit',
        type: 'single',
        prompt:
          'Användaren trycker på Skicka utan att ha rört något fält. Visas felen i ' +
          '<code>mat-error</code>?',
        options: [
          { id: 'a', text: 'Ja, submit() markerar alla fält som touched' },
          { id: 'b', text: 'Nej, fälten är inte touched' },
          { id: 'c', text: 'Bara om formuläret har en ErrorStateMatcher' },
        ],
        correct: ['a'],
        explanation: 'Fälten blir touched, och då är de i error state med standardmatchern.',
      },
      {
        id: 'matcher',
        type: 'single',
        prompt: 'Vilken metod läser Material i en ErrorStateMatcher för Signal Forms?',
        options: [
          { id: 'a', text: '<code>isSignalErrorState(field)</code>' },
          { id: 'b', text: '<code>isErrorState(control, form)</code>' },
          { id: 'c', text: '<code>errorState()</code> på fältets tillstånd' },
        ],
        correct: ['a'],
        explanation:
          '<code>isErrorState</code> används för reactive forms och måste finnas, men för ' +
          'Signal Forms frågar Material <code>isSignalErrorState</code>.',
      },
      {
        id: 'dirty-submit',
        type: 'single',
        prompt:
          'Appen använder <code>ShowOnDirtyErrorStateMatcher</code>. Användaren trycker på ' +
          'Skicka utan att ha rört fälten. Visas felen?',
        options: [
          { id: 'a', text: 'Nej, fälten blir touched men inte dirty' },
          { id: 'b', text: 'Ja, submit() gör fälten dirty' },
          { id: 'c', text: 'Ja, matchern tittar också på om formuläret skickats' },
        ],
        correct: ['a'],
        explanation:
          'För Signal Forms tittar den matchern bara på <code>dirty()</code>. En egen matcher ' +
          'med <code>dirty() || touched()</code> visar felen i båda fallen.',
      },
      {
        id: 'stepper',
        type: 'single',
        prompt: 'Vad är <code>stepControl</code> i en linjär stepper med Signal Forms?',
        options: [
          { id: 'a', text: 'Den del av fältträdet som steget visar, till exempel reg.konto' },
          { id: 'b', text: 'Ett eget form() för steget' },
          { id: 'c', text: 'En FormGroup som speglar steget' },
        ],
        correct: ['a'],
        explanation:
          'Steget är giltigt när den delen av samma formulär är giltig. Hela datan finns ' +
          'kvar i en modell.',
      },
    ],
  },
  summary: [
    'Material 22-kontroller binds med <code>[formField]</code>, och schemat styr required och ' +
      'disabled.',
    '<code>mat-form-field</code> visar fel när fältet är <code>invalid()</code> och ' +
      '<code>touched()</code>. <code>submit()</code> gör alla fält touched.',
    'En <code>ErrorStateMatcher</code> med <code>isSignalErrorState</code> ändrar när felen ' +
      'visas, globalt eller per fält.',
    'Datepickern använder <code>Date | null</code> och ger parse-felet ' +
      '<code>matDatepickerParse</code> utan meddelande.',
    '<code>mat-stepper</code> tar en del av fältträdet som <code>stepControl</code>.',
  ],
  readMore: [
    {
      title: 'Form field',
      url: 'https://material.angular.dev/components/form-field/overview',
      source: 'material',
      description: 'Etiketter, hints, felmeddelanden och tillgänglighet.',
    },
    {
      title: 'Input',
      url: 'https://material.angular.dev/components/input/overview',
      source: 'material',
      description: 'Bland annat ErrorStateMatcher för Signal Forms.',
    },
    {
      title: 'Datepicker',
      url: 'https://material.angular.dev/components/datepicker/overview',
      source: 'material',
      description: 'DateAdapter, min och max och datumintervall.',
    },
    {
      title: 'Stepper',
      url: 'https://material.angular.dev/components/stepper/overview',
      source: 'material',
      description: 'Linjära steg och stepControl.',
    },
  ],
};
