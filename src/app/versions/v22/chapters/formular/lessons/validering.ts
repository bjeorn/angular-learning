import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om formulär: regler, egna valideringar, villkor och asynkron validering. */
export const lesson: Lesson = {
  id: 'validering',
  title: 'Validering och formulärlogik',
  intro:
    'I Signal Forms samlas alla regler i schemafunktionen: inbyggda valideringar, egna ' +
    'valideringar, regler som jämför fält och regler som döljer eller låser fält. Lektionen går ' +
    'igenom hur reglerna körs, hur du skriver egna och återanvändbara regler, hur du styr regler ' +
    'med villkor och hur du validerar mot servern.',
  objectives: [
    'Använda de inbyggda reglerna med egna felmeddelanden och villkor',
    'Skriva egna regler med validate() och jämföra fält med valueOf',
    'Dölja, låsa och villkora fält med hidden, disabled, readonly och applyWhen',
    'Validera mot servern med validateHttp och visa pending',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Så körs reglerna',
      paragraphs: [
        'Schemafunktionen körs en gång när formuläret skapas. Den kopplar regler till ' +
          'sökvägar, och reglerna körs sedan om varje gång värdena de läser ändras. Alla regler ' +
          'körs, även när en tidigare redan har hittat ett fel, så ett fält kan ha flera fel ' +
          'samtidigt.',
        'Asynkrona regler körs först när alla synkrona regler för fältet är uppfyllda. Fält som ' +
          'är dolda, inaktiverade eller skrivskyddade valideras inte alls.',
        'Signal Forms använder inte webbläsarens egen validering. <code>required()</code>, ' +
          '<code>min()</code>, <code>max()</code>, <code>minLength()</code> och ' +
          '<code>maxLength()</code> sätter motsvarande attribut på elementet för ' +
          'tillgänglighetens skull, till exempel för <dfn>skärmläsare</dfn>, ' +
          'men felen kommer bara från Angular.',
      ],
    },
    {
      kind: 'code',
      title: 'Inbyggda regler',
      files: [
        {
          name: 'bokning.ts',
          language: 'typescript',
          code: `interface Bokning {
  namn: string;
  epost: string;
  antal: number | null;
  rabattkod: string;
  harRabatt: boolean;
}

protected readonly bokning = form(this.modell, (s) => {
  required(s.namn, { message: 'Ange ditt namn' });
  maxLength(s.namn, 80);
  required(s.epost, { message: 'Ange din e-post' });
  email(s.epost, { message: 'Ange en giltig e-post' });
  required(s.antal, { message: 'Ange antal personer' });
  min(s.antal, 1, { message: 'Minst en person' });
  max(s.antal, () => this.platser(), { message: 'Det finns inte så många platser' });
  required(s.rabattkod, {
    message: 'Ange rabattkoden',
    when: ({ valueOf }) => valueOf(s.harRabatt),
  });
  pattern(s.rabattkod, /^[A-Z0-9]{6}$/, { message: 'Sex tecken, A-Z och 0-9' });
});`,
        },
      ],
      notes: [
        {
          lines: '4',
          text:
            'Talfält får gärna vara <code>number | null</code>, så att fältet kan vara tomt från ' +
            'början.',
        },
        {
          lines: '11',
          text:
            'Utan <code>message</code> får felet bara sin sort, här <code>maxLength</code>. ' +
            'Mallen kan då själv välja text utifrån <code>kind</code>.',
        },
        {
          lines: '13',
          text:
            '<code>email()</code> och <code>pattern()</code> godkänner tomt. Det är ' +
            '<code>required()</code> som avgör om fältet måste fyllas i.',
        },
        {
          lines: '16',
          text:
            'Gränsen kan vara en funktion som läser signaler. Regeln körs om när antalet ' +
            'platser ändras.',
        },
        {
          lines: '17-20',
          text:
            '<code>when</code> gör regeln villkorad. Med <code>valueOf</code> läser du ett annat ' +
            'fälts värde.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Egna regler och regler som jämför fält',
      description:
        'En validering returnerar ett fel med <code>kind</code> och <code>message</code>, eller ' +
        '<code>null</code> när värdet är giltigt. Lägg den i en funktion så kan den återanvändas ' +
        'som de inbyggda.',
      files: [
        {
          name: 'regler.ts',
          language: 'typescript',
          code: `export function orgnr(path: SchemaPath<string>, options?: { message?: string }): void {
  validate(path, ({ value }) => {
    const v = value();
    if (v === '' || /^\\d{6}-\\d{4}$/.test(v)) return null;
    return { kind: 'orgnr', message: options?.message ?? 'Skriv som 556677-8899' };
  });
}`,
        },
        {
          name: 'konto.ts',
          language: 'typescript',
          code: `protected readonly konto = form(this.modell, (s) => {
  required(s.losenord);
  minLength(s.losenord, 8, { message: 'Minst 8 tecken' });
  validate(s.bekrafta, ({ value, valueOf }) =>
    value() === valueOf(s.losenord)
      ? null
      : { kind: 'olikaLosenord', message: 'Lösenorden är inte lika' },
  );
  orgnr(s.foretag.orgnr);
  applyEach(s.kontakter, (kontakt) => {
    required(kontakt.namn);
    email(kontakt.epost);
  });
});`,
        },
      ],
      notes: [
        {
          lines: '1',
          text: '<code>SchemaPath&lt;string&gt;</code> gör att regeln bara kan läggas på textfält.',
        },
        {
          lines: '4',
          text: 'Godkänn tomt, som de inbyggda reglerna. Låt <code>required()</code> sköta resten.',
        },
        {
          file: 'konto.ts',
          lines: '4-8',
          text:
            'Regeln sitter på <code>bekrafta</code> men läser <code>losenord</code>. Den körs om ' +
            'när något av fälten ändras, och felet visas vid bekräftelsefältet.',
        },
        {
          file: 'konto.ts',
          lines: '9',
          text: 'Den egna regeln används precis som en inbyggd.',
        },
        {
          file: 'konto.ts',
          lines: '10-13',
          text:
            '<code>applyEach</code> lägger reglerna på varje element i en lista, även på ' +
            'element som läggs till senare.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Dölja, låsa och villkora',
      paragraphs: [
        '<code>hidden()</code>, <code>disabled()</code> och <code>readonly()</code> är också ' +
          'regler i schemat, med ett valfritt <code>when</code>. Alla tre gör att fältets ' +
          'valideringar hoppas över så länge de gäller.',
        '<code>disabled()</code> och <code>readonly()</code> sätts på elementet av ' +
          '<code>[formField]</code>. <code>hidden()</code> är bara ett tillstånd: du döljer ' +
          'fältet själv med <code>@if</code>. Returnerar <code>when</code> för ' +
          '<code>disabled()</code> en sträng i stället för <code>true</code> blir den ett skäl ' +
          'som du kan visa för användaren.',
        'Med <code>applyWhen()</code> slår du på en hel grupp regler på en gång när ett villkor ' +
          'är uppfyllt.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: företagskund',
      files: [
        {
          name: 'registrering.ts',
          language: 'typescript',
          code: `protected readonly registrering = form(this.modell, (s) => {
  hidden(s.orgnr, { when: ({ valueOf }) => !valueOf(s.foretag) });
  required(s.orgnr, { message: 'Ange organisationsnumret' });
  orgnr(s.orgnr);

  disabled(s.faktura, {
    when: ({ valueOf }) => (valueOf(s.foretag) ? false : 'Faktura finns bara för företag'),
  });

  applyWhen(
    s,
    ({ valueOf }) => valueOf(s.land) === 'SE',
    (s) => {
      required(s.postnummer);
      pattern(s.postnummer, /^\\d{3} ?\\d{2}$/, { message: 'Fem siffror' });
    },
  );
});`,
        },
        {
          name: 'registrering.html',
          language: 'html',
          code: `<label>
  <input type="checkbox" [formField]="registrering.foretag" />
  Jag registrerar ett företag
</label>
@if (!registrering.orgnr().hidden()) {
  <label>
    Organisationsnummer
    <input [formField]="registrering.orgnr" />
  </label>
}
<label>
  <input type="checkbox" [formField]="registrering.faktura" />
  Betala mot faktura
</label>
@for (skal of registrering.faktura().disabledReasons(); track $index) {
  <p class="hjalp">{{ skal.message }}</p>
}`,
        },
      ],
      notes: [
        {
          lines: '2-4',
          text:
            'Reglerna för organisationsnumret kan stå utan villkor. Så länge fältet är dolt körs ' +
            'de inte.',
        },
        {
          lines: '6-8',
          text: 'En sträng betyder inaktiverat med ett skäl, <code>false</code> betyder aktivt.',
        },
        {
          lines: '10-17',
          text:
            'Reglerna för svenska postnummer gäller bara när landet är Sverige. Inuti ' +
            '<code>applyWhen</code> skrivs de som vanligt.',
        },
        {
          file: 'registrering.html',
          lines: '5',
          text: '<code>[formField]</code> döljer inget själv. Mallen bestämmer vad som visas.',
        },
        {
          file: 'registrering.html',
          lines: '15-17',
          text: 'Skälen från <code>disabled()</code> kan visas vid fältet.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Validera mot servern',
      description:
        '<code>validateHttp()</code> skickar en förfrågan och gör om svaret till ett fel eller ' +
        '<code>null</code>. Medan den väntar är <code>pending()</code> sant. Den bygger på ' +
        '<code>HttpClient</code>, som fungerar utan extra konfiguration. ' +
        '<code>provideHttpClient()</code> behövs bara för att ändra inställningar, till exempel ' +
        'interceptorer.',
      files: [
        {
          name: 'anvandarnamn.ts',
          language: 'typescript',
          code: `protected readonly konto = form(this.modell, (s) => {
  required(s.anvandarnamn);
  minLength(s.anvandarnamn, 3);
  validateHttp(s.anvandarnamn, {
    debounce: 300,
    request: ({ value }) => \`/api/anvandarnamn/\${encodeURIComponent(value())}\`,
    onSuccess: (svar: { ledigt: boolean }) =>
      svar.ledigt ? null : { kind: 'upptaget', message: 'Namnet är upptaget' },
    onError: () => ({ kind: 'okant', message: 'Kunde inte kontrollera namnet' }),
  });
});`,
        },
        {
          name: 'anvandarnamn.html',
          language: 'html',
          code: `<input [formField]="konto.anvandarnamn" />
@if (konto.anvandarnamn().pending()) {
  <p>Kontrollerar…</p>
}`,
        },
      ],
      notes: [
        {
          lines: '2-3',
          text:
            'De synkrona reglerna körs först. Är namnet tomt eller för kort skickas ingen ' +
            'förfrågan.',
        },
        {
          lines: '5',
          text:
            '<code>debounce</code> här fördröjer bara anropet. Modellen och de andra reglerna ' +
            'uppdateras vid varje tangenttryck.',
        },
        {
          lines: '6',
          text:
            'Här returnerar <code>request</code> alltid en URL. Den kan också returnera ' +
            '<code>undefined</code>, och då hoppas valideringen över, till exempel för ett namn ' +
            'du redan vet är ledigt.',
        },
        {
          lines: '9',
          text: 'Ett nätverksfel blir också ett valideringsfel, så formuläret inte ser giltigt ut.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'valid() och invalid() kan båda vara falska',
      text:
        'Medan en asynkron regel väntar är fältet varken giltigt eller ogiltigt. ' +
        '<code>valid()</code> är sant först när allt är klart utan fel, och ' +
        '<code>invalid()</code> bara när det finns fel. Använd <code>invalid()</code> för att ' +
        'visa fel och <code>valid()</code> för att släppa igenom något.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Lita på att hidden döljer fältet',
      description:
        '<code>hidden()</code> stoppar valideringen men påverkar inte DOM. Utan ' +
        '<code>@if</code> står fältet kvar på sidan.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<input [formField]="registrering.orgnr" />`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@if (!registrering.orgnr().hidden()) {
  <input [formField]="registrering.orgnr" />
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Kontrollera bara det ena fältet',
      description:
        'En jämförelse utanför schemat blir aldrig ett fel på fältet. Den syns inte i ' +
        '<code>invalid()</code> eller <code>errors()</code> och stoppar inte ' +
        '<code>submit()</code>. Lägg den i schemat och läs det andra fältet med ' +
        '<code>valueOf</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `protected readonly olika = this.modell().losenord !== this.modell().bekrafta;`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `validate(s.bekrafta, ({ value, valueOf }) =>
  value() === valueOf(s.losenord) ? null : { kind: 'olikaLosenord' },
);`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Styla med :invalid',
      description:
        'Signal Forms använder inte webbläsarens validering, så <code>:invalid</code> säger ' +
        'inget säkert. Bind klasser till fältets tillstånd.',
      files: [
        {
          name: 'fel.scss',
          language: 'scss',
          code: `input:invalid {
  border-color: red;
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `@let namn = konto.namn();
<input
  [formField]="konto.namn"
  [class.fel]="namn.touched() && namn.invalid()"
  [attr.aria-invalid]="namn.touched() && namn.invalid()"
/>`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Samla alla regler i schemafunktionen och ge dem tydliga meddelanden.',
      'Lägg regler som används på flera ställen i egna funktioner med <code>SchemaPath</code>.',
      'Låt egna regler godkänna tomt och använd <code>required()</code> för kravet.',
      'Använd <code>hidden()</code> med <code>@if</code> för fält som inte gäller just nu.',
      'Ge asynkrona regler <code>debounce</code> och visa <code>pending()</code>.',
    ],
    dont: [
      'Kontrollera fält utanför schemat, där resultatet aldrig blir ett fel på fältet.',
      'Lita på webbläsarens validering eller <code>:invalid</code>.',
      'Använda <code>!valid()</code> för att visa fel. Det slår till medan en regel väntar.',
      'Bygga URL:er för validering utan <code>encodeURIComponent</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'foretagskund',
      title: 'Registrera ett företag',
      instructions:
        'Formuläret har inbyggda regler, en regel som jämför lösenorden och ett ' +
        'organisationsnummer som bara visas för företag. Till höger ser du formulärets ' +
        '<code>valid()</code> och <code>errorSummary()</code>. Skicka in formuläret som ' +
        'företagskund. Hur <code>[formRoot]</code> och <code>submission</code> skickar in ' +
        'formuläret går nästa lektion igenom.',
      component: () => import('./validerings-labb/signup-lab').then((m) => m.SignupLab),
      hints: [
        'Kryssa i rutan för företag och se vad som händer med felen.',
        'Organisationsnumret skrivs med bindestreck: 556677-8899.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'tom-epost',
        type: 'single',
        prompt:
          'Ett fält har bara <code>email()</code>, inget <code>required()</code>. Är ett tomt ' +
          'fält giltigt?',
        options: [
          { id: 'a', text: 'Ja, email() godkänner tomt' },
          { id: 'b', text: 'Nej, en tom sträng är ingen e-post' },
          { id: 'c', text: 'Bara om fältet inte är touched' },
        ],
        correct: ['a'],
        explanation:
          'Formatregler godkänner tomt. Kravet att något ska stå där kommer från ' +
          '<code>required()</code>.',
      },
      {
        id: 'dold',
        type: 'single',
        prompt:
          'Ett fält har <code>required()</code> och är dolt med <code>hidden()</code>. Gör det ' +
          'formuläret ogiltigt?',
        options: [
          { id: 'a', text: 'Nej, dolda fält valideras inte' },
          { id: 'b', text: 'Ja, required gäller alltid' },
          { id: 'c', text: 'Bara om fältet fortfarande finns i DOM' },
        ],
        correct: ['a'],
        explanation: 'Dolda, inaktiverade och skrivskyddade fält hoppar över alla sina regler.',
      },
      {
        id: 'jamfor',
        type: 'single',
        prompt: 'Hur läser en regel på <code>bekrafta</code> värdet i <code>losenord</code>?',
        options: [
          { id: 'a', text: 'Med <code>valueOf(s.losenord)</code>' },
          { id: 'b', text: 'Med <code>this.modell().losenord</code> utanför schemat' },
          { id: 'c', text: 'Det går inte, regler ser bara sitt eget fält' },
        ],
        correct: ['a'],
        explanation: '<code>valueOf</code> gör att regeln körs om när det andra fältet ändras.',
      },
      {
        id: 'pending',
        type: 'single',
        prompt: 'En asynkron regel väntar på svar och inga fel finns än. Vad gäller?',
        options: [
          { id: 'a', text: '<code>valid()</code> och <code>invalid()</code> är båda falska' },
          { id: 'b', text: '<code>valid()</code> är sant' },
          { id: 'c', text: '<code>invalid()</code> är sant' },
        ],
        correct: ['a'],
        explanation:
          'Fältet är inte giltigt förrän regeln är klar, och inte ogiltigt förrän ett fel ' +
          'hittats.',
      },
      {
        id: 'async-ordning',
        type: 'single',
        prompt:
          'Ett fält har <code>required()</code> och <code>validateHttp()</code>. Användaren har ' +
          'inte skrivit något. Skickas en förfrågan?',
        options: [
          { id: 'a', text: 'Nej, asynkrona regler körs först när de synkrona är uppfyllda' },
          { id: 'b', text: 'Ja, alla regler körs alltid' },
          { id: 'c', text: 'Ja, men svaret ignoreras' },
        ],
        correct: ['a'],
        explanation:
          'Synkrona regler körs alla, men de asynkrona väntar tills de synkrona är uppfyllda.',
      },
    ],
  },
  summary: [
    'Reglerna läggs i schemafunktionen och körs om när värdena de läser ändras.',
    'Formatregler godkänner tomt. <code>required()</code> avgör om fältet måste fyllas i.',
    '<code>validate()</code> ger egna regler, och <code>valueOf</code> låter dem jämföra fält.',
    '<code>hidden()</code>, <code>disabled()</code> och <code>readonly()</code> stänger av ' +
      'valideringen. <code>hidden()</code> kräver <code>@if</code> i mallen.',
    '<code>validateHttp()</code> körs efter de synkrona reglerna och visar ' +
      '<code>pending()</code> medan den väntar.',
  ],
  readMore: [
    {
      title: 'Validation',
      url: 'https://angular.dev/guide/forms/signals/validation',
      source: 'guide',
      description: 'Inbyggda regler, egna regler, jämförelser och asynkron validering.',
    },
    {
      title: 'Adding form logic',
      url: 'https://angular.dev/guide/forms/signals/form-logic',
      source: 'guide',
      description: 'hidden, disabled, readonly, debounce och applyWhen.',
    },
    {
      title: 'Async operations',
      url: 'https://angular.dev/guide/forms/signals/async-operations',
      source: 'guide',
    },
    {
      title: 'Schemas and schema composability',
      url: 'https://angular.dev/guide/forms/signals/schemas',
      source: 'guide',
    },
  ],
};
