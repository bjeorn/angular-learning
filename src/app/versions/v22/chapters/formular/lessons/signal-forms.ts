import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om formulär: Signal Forms, modellen, fältträdet och fältens tillstånd. */
export const lesson: Lesson = {
  id: 'signal-forms',
  title: 'Signal Forms: modell och fälttillstånd',
  intro:
    'Signal Forms är stabilt sedan Angular 22 och bygger formulär direkt på signaler. Du ' +
    'skriver datan som en vanlig signal, och <code>form()</code> gör ett fältträd av den med ' +
    'värde, fel och interaktion för varje fält. Har du arbetat med reactive forms känner du igen ' +
    'begreppen, men källan till sanningen är nu din egen modell och inte en ' +
    '<code>FormGroup</code>.',
  objectives: [
    'Skapa ett formulär med form() och binda fält med [formField]',
    'Jämföra Signal Forms med reactive forms för samma formulär',
    'Läsa ett fälts värde, fel och interaktion som signaler',
    'Skilja på dirty och touched och veta när de blir sanna',
    'Uppdatera och återställa formuläret från kod',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Modellen är källan till sanningen',
      paragraphs: [
        'Signal Forms kom som experiment i Angular 21 och blev publikt API i 22.0. Allt finns i ' +
          '<code>@angular/forms/signals</code>. Reactive forms och mallstyrda formulär finns kvar ' +
          'och stöds fullt ut, men nya formulär i en signalbaserad app passar bäst med Signal ' +
          'Forms.',
        'Du börjar med en skrivbar signal som håller formulärets data. <code>form()</code> går ' +
          'igenom modellen och bygger ett <strong>fältträd</strong> med samma form. Direktivet ' +
          '<code>[formField]</code> kopplar ett fält till ett element åt båda hållen, med en ' +
          '<dfn>tvåvägsbindning</dfn>: skriver ' +
          'användaren uppdateras modellen, och ändras modellen uppdateras elementet.',
      ],
    },
    {
      kind: 'code',
      title: 'Förr och nu: samma inloggning',
      files: [
        {
          name: 'nu.ts',
          language: 'typescript',
          code: `import { email, form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-inloggning',
  imports: [FormField],
  template: \`
    <input type="email" [formField]="inloggning.epost" />
    <input type="password" [formField]="inloggning.losenord" />
  \`,
})
export class Inloggning {
  protected readonly modell = signal({ epost: '', losenord: '' });

  protected readonly inloggning = form(this.modell, (s) => {
    required(s.epost, { message: 'Ange din e-post' });
    email(s.epost, { message: 'Ange en giltig e-post' });
    required(s.losenord, { message: 'Ange ett lösenord' });
  });
}`,
        },
        {
          name: 'forr.ts',
          language: 'typescript',
          code: `import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-inloggning',
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="inloggning">
      <input type="email" formControlName="epost" />
      <input type="password" formControlName="losenord" />
    </form>
  \`,
})
export class Inloggning {
  protected readonly inloggning = new FormGroup({
    epost: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    losenord: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
}`,
        },
      ],
      notes: [
        {
          lines: '1',
          text: 'Funktionerna och direktiven importeras från <code>@angular/forms/signals</code>.',
        },
        {
          lines: '5',
          text:
            '<code>FormField</code> måste finnas i <code>imports</code> i varje komponent som ' +
            'binder fält.',
        },
        {
          lines: '7-8',
          text:
            '<code>inloggning.epost</code> är ett fält i trädet. Fältet binds direkt, utan ' +
            'någon <code>&lt;form&gt;</code> runt omkring.',
        },
        {
          lines: '12',
          text:
            'Modellen är en vanlig signal. Typen kommer från startvärdet, eller från ett ' +
            'interface om du anger ett.',
        },
        {
          lines: '14-18',
          text:
            'Reglerna samlas i en schemafunktion. Den körs en gång när formuläret skapas, och ' +
            'reglerna körs sedan om när värdena ändras.',
        },
        {
          file: 'forr.ts',
          lines: '15-20',
          text:
            'Med reactive forms bor värdena i <code>FormControl</code>-objekten och reglerna ' +
            'sitter på varje kontroll. Typerna anges per kontroll.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Fältträdet går att både navigera och anropa',
      paragraphs: [
        '<code>inloggning.epost</code> är ett <code>FieldTree&lt;string&gt;</code>. Anropar du ' +
          'det, <code>inloggning.epost()</code>, får du fältets <dfn>tillstånd</dfn> med signaler för allt ' +
          'som går att veta om fältet. Hela formuläret fungerar likadant: ' +
          '<code>inloggning()</code> är formulärets samlade tillstånd.',
        '<strong>Värde:</strong> <code>value()</code>, en skrivbar signal. ' +
          '<strong>Validering:</strong> <code>valid()</code>, <code>invalid()</code>, ' +
          '<code>errors()</code> och <code>pending()</code>. <strong>Interaktion:</strong> ' +
          '<code>touched()</code> och <code>dirty()</code>. <strong><dfn title="åtkomlighet">Åtkomlighet</dfn>:</strong> ' +
          '<code>disabled()</code>, <code>hidden()</code> och <code>readonly()</code>, alltså om ' +
          'fältet går att använda alls.',
        '<code>dirty()</code>, fältet är <dfn title="ändrad">ändrat</dfn>, blir sant så fort ' +
          'användaren ändrar värdet, även om hen ändrar tillbaka. <code>touched()</code>, fältet ' +
          'är <dfn title="rörd">rört</dfn>, blir sant när användaren lämnar fältet. Värden som ' +
          'sätts från kod påverkar inget av dem.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: visa fel när användaren har lämnat fältet',
      files: [
        {
          name: 'inloggning.html',
          language: 'html',
          code: `<label>
  E-post
  <input type="email" [formField]="inloggning.epost" />
</label>
@let epost = inloggning.epost();
@if (epost.touched() && epost.invalid()) {
  <p class="fel">{{ epost.errors()[0].message }}</p>
}

<button type="button" [disabled]="inloggning().invalid()" (click)="loggaIn()">
  Logga in
</button>
<p>Domän: {{ doman() || '–' }}</p>`,
        },
        {
          name: 'inloggning.ts',
          language: 'typescript',
          code: `export class Inloggning {
  private readonly auth = inject(Auth);
  protected readonly modell = signal({ epost: '', losenord: '' });
  protected readonly inloggning = form(this.modell, (s) => {
    required(s.epost, { message: 'Ange din e-post' });
    email(s.epost, { message: 'Ange en giltig e-post' });
  });

  protected readonly doman = computed(() => this.modell().epost.split('@')[1] ?? '');

  protected loggaIn(): void {
    this.auth.loggaIn(this.modell());
  }
}`,
        },
      ],
      notes: [
        {
          lines: '5',
          text:
            '<code>@let</code> sparar fältets tillstånd så att mallen slipper anropa fältet ' +
            'flera gånger.',
        },
        {
          lines: '6',
          text:
            '<code>touched() && invalid()</code> visar felet först när användaren har lämnat ' +
            'fältet, inte vid första tangenttrycket.',
        },
        {
          lines: '10',
          text:
            '<code>inloggning()</code> är hela formuläret. Det är ogiltigt så länge något fält ' +
            'är det.',
        },
        {
          file: 'inloggning.ts',
          lines: '9',
          text:
            'Modellen är en vanlig signal, så allt som räknas fram ur den med ' +
            '<code>computed()</code> följer med när användaren skriver. Mallen visar domänen ' +
            'under knappen.',
        },
        {
          file: 'inloggning.ts',
          lines: '12',
          text: 'Vid inskickning läser du hela datan direkt ur modellen.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Uppdatera från kod',
      description:
        'Ändra hela modellen med <code>set()</code>, eller ett enskilt fält via dess ' +
        '<code>value</code>. Fälten och elementen följer med av sig själva.',
      files: [
        {
          name: 'profil.ts',
          language: 'typescript',
          code: `export class Profil {
  private readonly api = inject(ProfilApi);
  protected readonly modell = signal<ProfilData>({ namn: '', epost: '', bio: '' });
  protected readonly profil = form(this.modell);

  async ladda(): Promise<void> {
    const data = await this.api.hamta();
    this.profil().reset(data);
  }

  rensaBio(): void {
    this.profil.bio().value.set('');
  }
}`,
        },
      ],
      notes: [
        {
          lines: '4',
          text: 'Utan schemafunktion får formuläret inga regler, men allt tillstånd finns ändå.',
        },
        {
          lines: '8',
          text:
            '<code>reset(data)</code> sätter nya värden och nollställer <code>touched</code> och ' +
            '<code>dirty</code> i hela trädet. Utan argument nollställs bara tillståndet, inte ' +
            'värdena.',
        },
        {
          lines: '12',
          text:
            'Att skriva till ett fält skriver till modellen. <code>this.modell().bio</code> är ' +
            'tom direkt efteråt.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Vad modellen får innehålla',
      text:
        'Objekt och listor i modellen måste vara vanliga objekt och arrayer. Klassinstanser ' +
        'tappar sin prototyp vid första ändringen, och <code>Map</code> och <code>Set</code> ger ' +
        'tomma fält. Fält som är <code>undefined</code> kommer inte med i trädet, och ' +
        'textfält klarar inte <code>null</code>. Ge alla fält ett startvärde, med ' +
        "<code>''</code> för tom text.",
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Klassinstanser i modellen',
      description:
        'TypeScript godkänner det, men Signal Forms kopierar objekten när något ändras. Efter ' +
        'första ändringen är metoderna borta. Översätt till ett vanligt objekt vid gränsen.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `protected readonly modell = signal(new Kund('Ada', 'ada@example.com'));
protected readonly kund = form(this.modell);
// Efter första ändringen: this.modell().fulltNamn is not a function`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly modell = signal({ namn: 'Ada', epost: 'ada@example.com' });
protected readonly kund = form(this.modell);

spara(): Promise<void> {
  return this.api.spara(Kund.fran(this.modell()));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Fält som saknar startvärde',
      description:
        'Ett fält som är <code>undefined</code> finns inte i trädet och går inte att binda.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `protected readonly modell = signal<{ namn: string; telefon?: string }>({ namn: '' });
protected readonly kund = form(this.modell);
// kund.telefon är undefined`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly modell = signal({ namn: '', telefon: '' });
protected readonly kund = form(this.modell);`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Visa fel direkt',
      description:
        'Ett tomt obligatoriskt fält är ogiltigt redan när sidan laddas. Visa felen först när ' +
        'användaren har lämnat fältet eller försökt skicka.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `@if (kund.namn().invalid()) {
  <p class="fel">{{ kund.namn().errors()[0].message }}</p>
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@if (kund.namn().touched() && kund.namn().invalid()) {
  <p class="fel">{{ kund.namn().errors()[0].message }}</p>
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Beskriv modellen med ett interface och ge alla fält ett startvärde.',
      'Läs hela datan ur modellen och enskilda fält ur fältträdet.',
      'Visa fel med <code>touched() && invalid()</code>.',
      'Ladda in data med <code>reset(data)</code> så att formuläret börjar orört.',
      'Välj Signal Forms för nya formulär och låt fungerande reactive forms vara kvar.',
    ],
    dont: [
      'Lägga klassinstanser, <code>Map</code> eller <code>Set</code> i modellen.',
      'Använda <code>null</code> som tomt värde för textfält.',
      'Hålla en kopia av formulärets data vid sidan av modellen.',
      'Prenumerera på ändringar för att synka modell och fält. Bindningen gör det redan.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'dirty-och-touched',
      title: 'Skilj på dirty och touched',
      instructions:
        'Tabellen visar varje fälts tillstånd medan du använder formuläret. Få fram ett fält ' +
        'som är <code>dirty</code> men inte <code>touched</code>, och ett som är ' +
        '<code>touched</code> men inte <code>dirty</code>. Prova också knappen som sätter ' +
        'e-posten från kod.',
      component: () => import('./tillstand-labb/field-state-lab').then((m) => m.FieldStateLab),
      hints: [
        'Skriv i ett fält utan att lämna det.',
        'Klicka i ett fält och lämna det utan att skriva något.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'kalla',
        type: 'single',
        prompt: 'Var finns formulärets värden med Signal Forms?',
        options: [
          { id: 'a', text: 'I den skrivbara signal du skickar till <code>form()</code>' },
          { id: 'b', text: 'I en <code>FormGroup</code> som <code>form()</code> skapar' },
          { id: 'c', text: 'I DOM-elementen, tills formuläret skickas' },
        ],
        correct: ['a'],
        explanation:
          'Modellen är källan till sanningen. Fältträdet och elementen speglar den åt båda ' +
          'hållen.',
      },
      {
        id: 'anropa',
        type: 'single',
        prompt: 'Vad är <code>inloggning.epost()</code>?',
        options: [
          { id: 'a', text: 'Fältets tillstånd, med signaler som value, errors och touched' },
          { id: 'b', text: 'E-postens värde som sträng' },
          { id: 'c', text: 'Elementet som fältet är bundet till' },
        ],
        correct: ['a'],
        explanation:
          'Fältet anropas för att få tillståndet. Värdet läser du med ' +
          '<code>inloggning.epost().value()</code>.',
      },
      {
        id: 'dirty',
        type: 'single',
        prompt: 'Användaren skriver i ett fält men har inte lämnat det än. Vilket stämmer?',
        options: [
          { id: 'a', text: '<code>dirty()</code> är sant, <code>touched()</code> falskt' },
          { id: 'b', text: 'Båda är sanna' },
          { id: 'c', text: '<code>touched()</code> är sant, <code>dirty()</code> falskt' },
        ],
        correct: ['a'],
        explanation: '<code>touched()</code> blir sant först när fältet lämnas.',
      },
      {
        id: 'fran-kod',
        type: 'single',
        prompt:
          "Koden kör <code>kund.namn().value.set('Ada')</code>. Vad händer med " +
          '<code>dirty()</code>?',
        options: [
          { id: 'a', text: 'Ingenting, bara användarens ändringar räknas' },
          { id: 'b', text: 'Det blir sant' },
          { id: 'c', text: 'Det blir sant om värdet skiljer sig från startvärdet' },
        ],
        correct: ['a'],
        explanation:
          'Värden från kod ändrar värdet och modellen men inte <code>dirty</code> eller ' +
          '<code>touched</code>.',
      },
      {
        id: 'saknas',
        type: 'single',
        prompt:
          "Modellen är <code>signal({ namn: '', telefon: undefined })</code>. Vad är " +
          '<code>kund.telefon</code>?',
        options: [
          { id: 'a', text: '<code>undefined</code>, fältet finns inte i trädet' },
          { id: 'b', text: 'Ett fält med värdet <code>undefined</code>' },
          { id: 'c', text: "Ett fält med värdet <code>''</code>" },
        ],
        correct: ['a'],
        explanation:
          'Fält som är <code>undefined</code> hoppas över. Ge dem ett startvärde, till exempel ' +
          "<code>''</code> eller <code>null</code> för fält som inte är text.",
      },
    ],
  },
  summary: [
    'Signal Forms är stabilt sedan Angular 22 och finns i <code>@angular/forms/signals</code>.',
    'Modellen är en vanlig signal. <code>form()</code> gör ett fältträd av den och ' +
      '<code>[formField]</code> binder fälten åt båda hållen.',
    'Ett anropat fält ger signaler för värde, validering, interaktion och åtkomlighet.',
    '<code>dirty</code> blir sant när användaren ändrar, <code>touched</code> när fältet lämnas. ' +
      'Kod påverkar inget av dem.',
    'Modellen ska bestå av vanliga objekt och arrayer där alla fält har ett startvärde.',
  ],
  readMore: [
    {
      title: 'Signal Forms overview',
      url: 'https://angular.dev/guide/forms/signals/overview',
      source: 'guide',
    },
    {
      title: 'Form models',
      url: 'https://angular.dev/guide/forms/signals/models',
      source: 'guide',
      description: 'Hur modellen skapas, läses och uppdateras, och vad den får innehålla.',
    },
    {
      title: 'Field state management',
      url: 'https://angular.dev/guide/forms/signals/field-state-management',
      source: 'guide',
      description: 'Alla signaler i fältens tillstånd och hur de används i mallar.',
    },
    {
      title: 'Comparison with other form approaches',
      url: 'https://angular.dev/guide/forms/signals/comparison',
      source: 'guide',
      description: 'Signal Forms, reactive forms och mallstyrda formulär sida vid sida.',
    },
  ],
};
