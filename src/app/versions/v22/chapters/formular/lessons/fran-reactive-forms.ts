import { Lesson } from '../../../../../core/models/lesson.model';

/**
 * Fjärde lektionen om formulär: för team som kan reactive forms. API för API, vad som saknar
 * motsvarighet och hur man migrerar stegvis med compatForm och SignalFormControl.
 */
export const lesson: Lesson = {
  id: 'fran-reactive-forms',
  title: 'Från reactive forms till Signal Forms',
  intro:
    'Kan du reactive forms har du redan begreppen: värden, validators, touched och dirty, ' +
    'disabled-fält och listor. Det som skiljer är var tillståndet bor och hur du ändrar det. ' +
    'Lektionen översätter de vanligaste API:erna ett i taget, visar vad som saknar direkt ' +
    'motsvarighet och hur ett team kan migrera ett formulär i taget utan att skriva om allt.',
  objectives: [
    'Översätta patchValue, valueChanges, disable() och setValidators() till Signal Forms',
    'Förklara varför imperativa anrop blir regler med when i schemat',
    'Känna igen skillnaderna som ger buggar vid en rak översättning',
    'Migrera stegvis med compatForm och SignalFormControl',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Från kontrollobjekt till modell och regler',
      paragraphs: [
        'I reactive forms äger <code>FormGroup</code> och <code>FormControl</code> både värdet ' +
          'och reglerna, och du ändrar dem med metoder: <code>patchValue()</code>, ' +
          '<code>disable()</code>, <code>setValidators()</code>. Ändringar läser du som ' +
          'Observables via <code>valueChanges</code> och <code>statusChanges</code>.',
        'I Signal Forms äger din modell värdet, och schemat beskriver reglerna en gång för alla. ' +
          'Det du förr gjorde imperativt när något ändrades skriver du nu som en regel med ' +
          '<code>when</code>, och den räknas om av sig själv. Det du förr prenumererade på läser ' +
          'du som signaler, och det som räknas fram ur värdena blir <code>computed()</code>.',
        'Tumregeln vid migrering: varje gång du letar efter en metod att anropa, fråga dig ' +
          'vilken regel eller vilket <code>computed()</code> som beskriver samma sak.',
      ],
    },
    {
      kind: 'code',
      title: 'Värden: setValue, patchValue och reset',
      files: [
        {
          name: 'nu.ts',
          language: 'typescript',
          code: `const START: Kund = { namn: '', epost: '', nyhetsbrev: false };

export class KundForm {
  protected readonly modell = signal<Kund>(START);
  protected readonly kund = form(this.modell);

  fyllI(kund: Kund): void {
    this.kund().reset(kund);
  }

  bytNamn(namn: string): void {
    this.kund.namn().value.set(namn);
  }

  borjaOm(): void {
    this.kund().reset(START);
  }

  spara(): Promise<void> {
    return this.api.spara(this.modell());
  }
}`,
        },
        {
          name: 'forr.ts',
          language: 'typescript',
          code: `export class KundForm {
  protected readonly kund = new FormGroup({
    namn: new FormControl('', { nonNullable: true }),
    epost: new FormControl('', { nonNullable: true }),
    nyhetsbrev: new FormControl(false, { nonNullable: true }),
  });

  fyllI(kund: Kund): void {
    this.kund.reset(kund);
  }

  bytNamn(namn: string): void {
    this.kund.patchValue({ namn });
  }

  borjaOm(): void {
    this.kund.reset();
  }

  spara(): Promise<void> {
    return this.api.spara(this.kund.getRawValue());
  }
}`,
        },
      ],
      notes: [
        {
          lines: '8',
          text:
            '<code>reset(kund)</code> sätter värdena och nollställer <code>touched</code> och ' +
            '<code>dirty</code>, precis som förr. Vill du behålla tillståndet räcker ' +
            '<code>this.modell.set(kund)</code>.',
        },
        {
          lines: '12',
          text:
            'Motsvarar <code>patchValue</code> för ett fält. För flera fält samtidigt: ' +
            '<code>this.modell.update((v) =&gt; ({ ...v, namn, epost }))</code>.',
        },
        {
          lines: '16',
          text:
            'Ange startvärdet. <code>reset()</code> utan argument nollställer bara tillståndet ' +
            'och lämnar värdena kvar, till skillnad från reactive forms.',
        },
        {
          lines: '20',
          text:
            'Modellen innehåller alltid alla fält, även inaktiverade. Det finns ingen skillnad ' +
            'mellan <code>value</code> och <code>getRawValue()</code> längre.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'valueChanges blir computed()',
      description:
        'Det mesta som förr byggdes med <code>valueChanges.pipe(...)</code> är värden som ' +
        'räknas fram ur andra värden. Då är det ett <code>computed()</code>, utan prenumeration ' +
        'att städa upp.',
      files: [
        {
          name: 'nu.ts',
          language: 'typescript',
          code: `protected readonly modell = signal({ antal: 1, styckpris: 120, rabatt: 0 });
protected readonly order = form(this.modell);

protected readonly summa = computed(() => {
  const { antal, styckpris, rabatt } = this.modell();
  return antal * styckpris * (1 - rabatt / 100);
});

protected readonly forslag = httpResource<Produkt[]>(() => {
  const sok = this.sokModell().fras;
  return sok.length >= 2 ? \`/api/produkter?q=\${encodeURIComponent(sok)}\` : undefined;
});`,
        },
        {
          name: 'forr.ts',
          language: 'typescript',
          code: `protected readonly summa$ = this.order.valueChanges.pipe(
  startWith(this.order.getRawValue()),
  map(() => {
    const { antal, styckpris, rabatt } = this.order.getRawValue();
    return antal * styckpris * (1 - rabatt / 100);
  }),
);

protected readonly forslag$ = this.sok.controls.fras.valueChanges.pipe(
  debounceTime(300),
  filter((sok) => sok.length >= 2),
  switchMap((sok) => this.http.get<Produkt[]>('/api/produkter', { params: { q: sok } })),
);`,
        },
      ],
      notes: [
        {
          lines: '4-7',
          text:
            'Ingen <code>startWith</code> behövs: ett <code>computed()</code> har alltid ett ' +
            'värde och räknas om när modellen ändras.',
        },
        {
          lines: '9-12',
          text:
            'Hämtningar som ska följa ett fält blir en <code>httpResource</code> som läser ' +
            'modellen. Vill du vänta tills användaren slutat skriva lägger du ' +
            '<code>debounce(s.fras, 300)</code> i sökformulärets schema.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'disable() och setValidators() blir regler med when',
      files: [
        {
          name: 'nu.ts',
          language: 'typescript',
          code: `protected readonly leverans = form(this.modell, (s) => {
  required(s.land);
  applyWhen(
    s,
    ({ valueOf }) => valueOf(s.land) === 'SE',
    (adress) => {
      required(adress.postnummer, { message: 'Ange postnummer' });
      pattern(adress.postnummer, /^\\d{3} ?\\d{2}$/, { message: 'Fem siffror' });
    },
  );
  disabled(s.portkod, {
    when: ({ valueOf }) => (valueOf(s.typ) === 'villa' ? 'Behövs inte för villor' : false),
  });
  disabled(s, { when: () => this.sparar() });
});`,
        },
        {
          name: 'forr.ts',
          language: 'typescript',
          code: `constructor() {
  this.leverans.controls.land.valueChanges.pipe(takeUntilDestroyed()).subscribe((land) => {
    const postnummer = this.leverans.controls.postnummer;
    if (land === 'SE') {
      postnummer.setValidators([Validators.required, Validators.pattern(/^\\d{3} ?\\d{2}$/)]);
    } else {
      postnummer.clearValidators();
    }
    postnummer.updateValueAndValidity();
  });

  this.leverans.controls.typ.valueChanges.pipe(takeUntilDestroyed()).subscribe((typ) => {
    if (typ === 'villa') this.leverans.controls.portkod.disable();
    else this.leverans.controls.portkod.enable();
  });
}`,
        },
      ],
      notes: [
        {
          lines: '3-10',
          text:
            '<code>applyWhen</code> slår på en grupp regler medan villkoret är sant. Reglerna ' +
            'finns hela tiden, villkoret avgör om de gäller. Ingen ' +
            '<code>updateValueAndValidity()</code> behövs.',
        },
        {
          lines: '11-13',
          text:
            'Returnerar <code>when</code> en sträng blir den en förklaring i ' +
            '<code>disabledReasons()</code>, som mallen kan visa.',
        },
        {
          lines: '14',
          text:
            'Hela formuläret låses medan det sparas, styrt av en signal i komponenten. Inga ' +
            '<code>disable()</code>/<code>enable()</code>-par som kan glömmas bort.',
        },
        {
          file: 'forr.ts',
          lines: '2-10',
          text:
            'Logiken låg i prenumerationer, så ordningen mellan dem spelade roll och de måste ' +
            'städas upp med <code>takeUntilDestroyed()</code>.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Fel: hasError() blir errors() och getError()',
      description:
        'Felen är objekt med <code>kind</code> och ett valfritt <code>message</code>, i stället ' +
        'för en nyckel i <code>ValidationErrors</code>. Meddelandet skrivs i schemat, så mallen ' +
        'slipper en <code>@switch</code> per fält.',
      files: [
        {
          name: 'nu.html',
          language: 'html',
          code: `@let epost = kund.epost();
@if (epost.touched() && epost.invalid()) {
  @for (fel of epost.errors(); track fel.kind) {
    <p class="fel">{{ fel.message }}</p>
  }
}

@if (epost.getError('email'); as fel) {
  <p class="tips">Kontrollera e-posten: {{ fel.message }}</p>
}`,
        },
        {
          name: 'forr.html',
          language: 'html',
          code: `@let epost = kund.controls.epost;
@if (epost.touched && epost.invalid) {
  @if (epost.hasError('required')) {
    <p class="fel">Ange din e-post</p>
  }
  @if (epost.hasError('email')) {
    <p class="fel">Ange en giltig e-post</p>
  }
}`,
        },
      ],
      notes: [
        {
          lines: '3-5',
          text:
            'Ett fält kan ha flera fel samtidigt. Visa alla, eller bara <code>errors()[0]</code> ' +
            'om du vill ha ett i taget.',
        },
        {
          lines: '8',
          text: '<code>getError(kind)</code> ersätter <code>getError()</code>/<code>hasError()</code>.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Resten av översättningen',
      paragraphs: [
        '<strong><code>FormArray</code></strong> blir en vanlig array i modellen. Du lägger ' +
          'till och tar bort rader genom att uppdatera modellen, och <code>applyEach()</code> ' +
          'ger varje rad samma regler. Nästa lektion går igenom det.',
        "<strong><code>updateOn: 'blur'</code></strong> blir <code>debounce(s.falt, 'blur')</code>: " +
          'modellen får det nya värdet först när fältet lämnas. Med ett tal i millisekunder ' +
          'väntar den i stället tills användaren slutat skriva.',
        '<strong><code>markAllAsTouched()</code></strong> före inskickning behövs inte. ' +
          '<code>submit()</code> och <code>[formRoot]</code> markerar alla fält som touched ' +
          'innan valideringen kontrolleras. Vill du göra det själv markerar ' +
          '<code>kund().markAsTouched()</code> fältet och allt under det.',
        '<strong><code>statusChanges</code></strong> blir signalerna <code>valid()</code>, ' +
          '<code>invalid()</code> och <code>pending()</code>. <strong>Asynkrona validators</strong> ' +
          'blir <code>validateHttp()</code> eller <code>validateAsync()</code>.',
        '<strong><code>ControlValueAccessor</code></strong> blir <code>FormValueControl</code> ' +
          'eller <code>FormCheckboxControl</code>. En sådan kontroll fungerar dessutom med ' +
          'reactive forms och <code>ngModel</code> som den är, så du kan skriva om dina egna ' +
          'kontroller först. Implementera aldrig båda gränssnitten på samma komponent.',
        '<strong>Klasserna <code>ng-invalid</code>, <code>ng-touched</code></strong> och de ' +
          'andra sätts inte längre. <code>provideSignalFormsConfig({ classes: NG_STATUS_CLASSES ' +
          '})</code> slår på dem om befintlig CSS behöver dem.',
      ],
    },
    {
      kind: 'explanation',
      title: 'Migrera stegvis',
      paragraphs: [
        'Ett stort formulär behöver inte skrivas om på en gång. Det finns två broar i ' +
          '<code>@angular/forms/signals/compat</code>, och vilken du väljer beror på var du ' +
          'börjar.',
        '<strong>Uppifrån och ner:</strong> skriv om det yttre formuläret till Signal Forms och ' +
          'låt delar som är svåra att flytta, till exempel en <code>FormControl</code> med en ' +
          'komplicerad validator eller en <code>FormGroup</code> från ett delat bibliotek, ligga ' +
          'kvar i modellen. Formuläret skapas då med <code>compatForm()</code> i stället för ' +
          '<code>form()</code>.',
        '<strong>Nerifrån och upp:</strong> behåll den yttre <code>FormGroup</code> och byt ett ' +
          'fält i taget mot en <code>SignalFormControl</code>. Den ser ut som en vanlig ' +
          '<code>FormControl</code> utåt men har Signal Forms-regler inuti.',
        'Ett bra första steg för ett team är ofta att skriva om de egna kontrollerna till ' +
          '<code>FormValueControl</code>, eftersom de fungerar med båda sätten. Därefter nya ' +
          'formulär i Signal Forms, och befintliga när de ändå ska ändras.',
      ],
    },
    {
      kind: 'code',
      title: 'Uppifrån och ner: compatForm',
      files: [
        {
          name: 'konto.ts',
          language: 'typescript',
          code: `import { form, required, email } from '@angular/forms/signals';
import { compatForm, extractValue } from '@angular/forms/signals/compat';

export class Konto {
  private readonly losenord = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, foretagetsLosenordsregler()],
  });

  protected readonly modell = signal({ epost: '', losenord: this.losenord });

  protected readonly konto = compatForm(this.modell, (s) => {
    required(s.epost, { message: 'Ange din e-post' });
    email(s.epost, { message: 'Ange en giltig e-post' });
  });

  protected readonly varde = computed(() => extractValue(this.konto));
}`,
        },
        {
          name: 'konto.html',
          language: 'html',
          code: `<input type="email" [formField]="konto.epost" />
<input type="password" [formField]="konto.losenord" />

@let losen = konto.losenord();
@if (losen.touched() && losen.invalid()) {
  @for (fel of losen.errors(); track fel.kind) {
    <p class="fel">{{ felText(fel) }}</p>
  }
}`,
        },
      ],
      notes: [
        {
          lines: '5-8',
          text:
            'Den befintliga kontrollen och dess validators lämnas orörda och läggs direkt i ' +
            'modellen.',
        },
        {
          lines: '12',
          text:
            '<code>compatForm()</code> fungerar som <code>form()</code> men förstår ' +
            '<code>FormControl</code> och <code>FormGroup</code> i modellen. Tillståndet, ' +
            'som <code>valid()</code> och <code>touched()</code>, hämtas från kontrollen.',
        },
        {
          lines: '17',
          text:
            '<code>this.modell()</code> innehåller fortfarande kontrollobjektet. ' +
            '<code>extractValue()</code> ger datan med kontrollernas värden i stället.',
        },
        {
          file: 'konto.html',
          lines: '7',
          text:
            'Fel från gamla validators är <code>CompatValidationError</code> utan ' +
            '<code>message</code>. Validatorns felobjekt finns i <code>context</code>, så ' +
            'mallen behöver en hjälpfunktion som gör text av det.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Nerifrån och upp: SignalFormControl',
      files: [
        {
          name: 'profil.ts',
          language: 'typescript',
          code: `import { SignalFormControl } from '@angular/forms/signals/compat';
import { disabled, email, required } from '@angular/forms/signals';

export class Profil {
  protected readonly sparar = signal(false);

  protected readonly epost = new SignalFormControl('', (s) => {
    required(s, { message: 'Ange din e-post' });
    email(s, { message: 'Ange en giltig e-post' });
    disabled(s, { when: () => this.sparar() });
  });

  protected readonly profil = new FormGroup({
    namn: new FormControl('', { nonNullable: true }),
    epost: this.epost,
  });
}`,
        },
        {
          name: 'profil.html',
          language: 'html',
          code: `<form [formGroup]="profil">
  <input formControlName="namn" />
  <input type="email" [formField]="epost.fieldTree" />
</form>`,
        },
      ],
      notes: [
        {
          lines: '7',
          text:
            '<code>SignalFormControl</code> tar ett startvärde, inte en signal. Den skapar ' +
            'signalen själv. Schemat fungerar som vanligt, med <code>s</code> som fältet självt.',
        },
        {
          lines: '10',
          text:
            '<code>disable()</code>, <code>setValidators()</code> och <code>setErrors()</code> ' +
            'kastar fel på en <code>SignalFormControl</code>. Allt sådant uttrycks som regler.',
        },
        {
          lines: '13-16',
          text:
            'Utåt är det en vanlig kontroll. <code>profil.value</code>, ' +
            '<code>patchValue()</code> och <code>valid</code> fungerar som förut.',
        },
        {
          file: 'profil.html',
          lines: '3',
          text:
            'Binds med <code>[formField]</code> till <code>fieldTree</code>, inte med ' +
            '<code>formControlName</code>.',
        },
      ],
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Översätta valueChanges till effect() som skriver i modellen',
      description:
        'En prenumeration som räknar fram ett värde och skriver det tillbaka blir lätt ett ' +
        '<code>effect()</code> som gör samma sak. Det ger en extra runda, fält som blir ' +
        'osynkade och ibland loopar. Räkna fram värdet med <code>computed()</code>, eller ' +
        'gör det till en regel.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `constructor() {
  effect(() => {
    const { antal, styckpris } = this.modell();
    this.order.summa().value.set(antal * styckpris);
  });
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly summa = computed(() => {
  const { antal, styckpris } = this.modell();
  return antal * styckpris;
});`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Tro att reset() återställer värdena',
      description:
        'I reactive forms går värdena tillbaka till startvärdena. I Signal Forms nollställer ' +
        '<code>reset()</code> utan argument bara <code>touched</code> och <code>dirty</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `borjaOm(): void {
  this.kund().reset();
  // Värdena står kvar i fälten
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `borjaOm(): void {
  this.kund().reset(START);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Räkna med att inaktiverade fält försvinner ur värdet',
      description:
        '<code>FormGroup.value</code> hoppar över inaktiverade kontroller. Modellen i Signal ' +
        'Forms innehåller alltid alla fält. Kod som skickar <code>value</code> till servern och ' +
        'räknar med att låsta fält saknas måste ta bort dem själv.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `// Förr kom portkod inte med när fältet var inaktiverat
spara(): Promise<void> {
  return this.api.spara(this.modell());
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `spara(): Promise<void> {
  const { portkod, ...adress } = this.modell();
  return this.api.spara(this.leverans.portkod().disabled() ? adress : { ...adress, portkod });
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ta med null och valfria fält från den gamla modellen',
      description:
        'Utan <code>nonNullable</code> blev kontrollerna <code>string | null</code>, och ' +
        'formulärtypen fick ofta valfria fält. I Signal Forms finns ett fält som är ' +
        "<code>undefined</code> inte i trädet, och textfält ska ha <code>''</code> som tomt värde.",
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `interface KundForm {
  namn: string | null;
  telefon?: string;
}
protected readonly modell = signal<KundForm>({ namn: null });`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `interface KundForm {
  namn: string;
  telefon: string;
}
protected readonly modell = signal<KundForm>({ namn: '', telefon: '' });`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Gör om imperativa anrop i prenumerationer till regler med <code>when</code>.',
      'Räkna fram värden ur modellen med <code>computed()</code>.',
      'Skriv om egna kontroller till <code>FormValueControl</code> först. De fungerar med båda.',
      'Migrera ett formulär i taget och använd <code>compatForm</code> eller ' +
        '<code>SignalFormControl</code> för det som får vänta.',
      'Ge <code>reset()</code> startvärdet när formuläret ska börja om.',
    ],
    dont: [
      'Skriva tillbaka till modellen från <code>effect()</code> för att efterlikna ' +
        '<code>valueChanges</code>.',
      'Anropa <code>disable()</code> eller <code>setValidators()</code> på en ' +
        '<code>SignalFormControl</code>.',
      'Implementera både <code>ControlValueAccessor</code> och <code>FormValueControl</code> ' +
        'på samma komponent.',
      'Flytta över <code>null</code> och valfria fält från den gamla formulärtypen.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'oversatt',
      title: 'Översätt reactive forms',
      instructions:
        'Varje kort visar kod från ett formulär med reactive forms. Välj den kod i Signal Forms ' +
        'som gör samma sak. Du får en förklaring efter varje val.',
      component: () => import('./migrerings-labb/migration-lab').then((m) => m.MigrationLab),
      hints: [
        'Leta efter en regel eller ett <code>computed()</code> i stället för en metod att anropa.',
        'Fundera på vad <code>reset()</code> gör utan argument.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'disable',
        type: 'single',
        prompt:
          'Förr anropade en prenumeration <code>portkod.disable()</code> när typen blev villa. ' +
          'Hur skrivs det i Signal Forms?',
        options: [
          {
            id: 'a',
            text: "<code>disabled(s.portkod, { when: ({ valueOf }) =&gt; valueOf(s.typ) === 'villa' })</code>",
          },
          { id: 'b', text: '<code>this.leverans.portkod().disabled.set(true)</code> i ett effect' },
          { id: 'c', text: '<code>[disabled]</code> på elementet i mallen' },
        ],
        correct: ['a'],
        explanation:
          'Tillståndet är en regel i schemat. <code>disabled()</code> på fältets tillstånd är en ' +
          'signal som bara går att läsa.',
      },
      {
        id: 'reset',
        type: 'single',
        prompt: 'Vad gör <code>kund().reset()</code> utan argument?',
        options: [
          { id: 'a', text: 'Nollställer touched och dirty, men värdena står kvar' },
          { id: 'b', text: 'Sätter tillbaka startvärdena och nollställer tillståndet' },
          { id: 'c', text: 'Tömmer alla fält' },
        ],
        correct: ['a'],
        explanation: 'Ge den värdena som formuläret ska börja om med: <code>reset(START)</code>.',
      },
      {
        id: 'disabled-varde',
        type: 'single',
        prompt: 'Ett fält är inaktiverat. Finns dess värde i <code>this.modell()</code>?',
        options: [
          { id: 'a', text: 'Ja, modellen innehåller alltid alla fält' },
          { id: 'b', text: 'Nej, precis som i FormGroup.value' },
          { id: 'c', text: 'Bara om fältet har ett startvärde' },
        ],
        correct: ['a'],
        explanation:
          'Det finns ingen skillnad mellan <code>value</code> och <code>getRawValue()</code> ' +
          'längre. Modellen är datan.',
      },
      {
        id: 'brygga',
        type: 'single',
        prompt:
          'Ni vill behålla en stor <code>FormGroup</code> men skriva ett nytt fält med Signal ' +
          'Forms-regler. Vad använder ni?',
        options: [
          { id: 'a', text: '<code>SignalFormControl</code>' },
          { id: 'b', text: '<code>compatForm()</code>' },
          { id: 'c', text: '<code>extractValue()</code>' },
        ],
        correct: ['a'],
        explanation:
          '<code>SignalFormControl</code> går in i en befintlig <code>FormGroup</code>. ' +
          '<code>compatForm()</code> är för det omvända: en signalmodell som innehåller gamla ' +
          'kontroller.',
      },
      {
        id: 'cva',
        type: 'single',
        prompt:
          'En egen kontroll skrivs om från <code>ControlValueAccessor</code> till ' +
          '<code>FormValueControl</code>. Fungerar den fortfarande i formulär med ' +
          '<code>formControlName</code>?',
        options: [
          { id: 'a', text: 'Ja, den fungerar med reactive forms som den är' },
          { id: 'b', text: 'Nej, den måste implementera båda gränssnitten' },
          { id: 'c', text: 'Bara om den läggs i en SignalFormControl' },
        ],
        correct: ['a'],
        explanation:
          'Därför är egna kontroller ett bra första steg. Implementera bara ett av ' +
          'gränssnitten.',
      },
      {
        id: 'markall',
        type: 'single',
        prompt:
          'Behöver du anropa något som motsvarar <code>markAllAsTouched()</code> före ' +
          '<code>submit()</code>?',
        options: [
          { id: 'a', text: 'Nej, submit() markerar fälten som touched själv' },
          { id: 'b', text: 'Ja, annars visas inga fel' },
          { id: 'c', text: 'Ja, annars körs inte valideringen' },
        ],
        correct: ['a'],
        explanation:
          'Både <code>submit()</code> och <code>[formRoot]</code> markerar alla fält som ' +
          'användaren kan nå innan formuläret kontrolleras.',
      },
    ],
  },
  summary: [
    'Modellen äger värdet och schemat äger reglerna. Imperativa anrop blir regler med ' +
      '<code>when</code>.',
    '<code>valueChanges</code> blir <code>computed()</code> eller en <code>httpResource</code> ' +
      'som läser modellen.',
    '<code>reset()</code> behöver startvärdet, och modellen innehåller även inaktiverade fält.',
    '<code>compatForm()</code> låter gamla kontroller ligga i en signalmodell, ' +
      '<code>SignalFormControl</code> låter Signal Forms-fält ligga i en <code>FormGroup</code>.',
    'Egna kontroller med <code>FormValueControl</code> fungerar med båda sätten och är ett bra ' +
      'första steg.',
  ],
  readMore: [
    {
      title: 'Migrating existing forms to Signal Forms',
      url: 'https://angular.dev/guide/forms/signals/migration',
      source: 'guide',
      description: 'compatForm, SignalFormControl, statusklasser och egna kontroller.',
    },
    {
      title: 'Comparison with other form approaches',
      url: 'https://angular.dev/guide/forms/signals/comparison',
      source: 'guide',
      description: 'Samma formulär med Signal Forms, reactive forms och mallstyrda formulär.',
    },
    {
      title: 'Adding form logic',
      url: 'https://angular.dev/guide/forms/signals/form-logic',
      source: 'guide',
      description: 'disabled, hidden, readonly och applyWhen.',
    },
    {
      title: 'Async operations',
      url: 'https://angular.dev/guide/forms/signals/async-operations',
      source: 'guide',
      description: 'debounce, validateHttp och validateAsync.',
    },
  ],
};
