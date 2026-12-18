import { Lesson } from '../../../../../core/models/lesson.model';

/**
 * Femte lektionen om formulär: arrayer i modellen, applyEach, underformulär som egna
 * komponenter och återanvändbara scheman med schema() och apply().
 */
export const lesson: Lesson = {
  id: 'listor-och-underformular',
  title: 'Listor och nästlade formulär',
  intro:
    'Riktiga formulär är sällan platta. En order har rader, en kund har en leverans- och en ' +
    'fakturaadress, och samma adressfält dyker upp i flera formulär. Lektionen visar hur listor ' +
    'fungerar i Signal Forms, hur ett formulär delas upp i komponenter utan att få flera källor ' +
    'till sanningen, och hur regler återanvänds med <code>schema()</code> och ' +
    '<code>apply()</code>.',
  objectives: [
    'Lägga till och ta bort rader genom att uppdatera modellen',
    'Ge varje rad samma regler med applyEach() och visa radernas fel med errorSummary()',
    'Bryta ut en del av formuläret till en komponent som tar ett FieldTree som input',
    'Återanvända regler med schema(), apply() och applyWhen()',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'En array i modellen är en lista av fält',
      paragraphs: [
        'När modellen innehåller en array blir motsvarande del av fältträdet en lista. ' +
          '<code>order.rader</code> har <code>length</code>, går att loopa över med ' +
          '<code>@for</code>, och <code>order.rader[0]</code> är ett fältträd för första raden ' +
          'med samma form som raden i modellen.',
        'Det finns ingen <code>push()</code> eller <code>removeAt()</code> som i ' +
          '<code>FormArray</code>. Du ändrar listan genom att ge modellen en ny array, och ' +
          'fältträdet följer efter. Fälten behåller sin identitet: tar du bort första raden ' +
          'flyttar den andra radens fält upp, med sitt <code>touched</code> och ' +
          '<code>dirty</code> i behåll.',
        'Därför ska <code>@for</code> över fält ha <code>track rad</code>, alltså fältet självt. ' +
          'Signal Forms ger redan varje rad en stabil identitet, och Angular använder den för ' +
          'att flytta rätt element.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: orderrader',
      files: [
        {
          name: 'order.ts',
          language: 'typescript',
          code: `interface Rad {
  artikel: string;
  antal: number | null;
}

interface Order {
  kund: string;
  rader: Rad[];
}

const NY_RAD: Rad = { artikel: '', antal: 1 };

const radSchema = schema<Rad>((rad) => {
  required(rad.artikel, { message: 'Välj en artikel' });
  required(rad.antal, { message: 'Ange antal' });
  min(rad.antal, 1, { message: 'Minst 1' });
});

@Component({
  selector: 'app-order',
  imports: [FormField],
  templateUrl: './order.html',
})
export class OrderForm {
  protected readonly modell = signal<Order>({ kund: '', rader: [NY_RAD] });

  protected readonly order = form(this.modell, (s) => {
    required(s.kund, { message: 'Ange kund' });
    minLength(s.rader, 1, { message: 'Ordern behöver minst en rad' });
    applyEach(s.rader, radSchema);
  });

  protected readonly antalArtiklar = computed(() =>
    this.modell().rader.reduce((summa, rad) => summa + (rad.antal ?? 0), 0),
  );

  protected laggTill(): void {
    this.modell.update((o) => ({ ...o, rader: [...o.rader, { ...NY_RAD }] }));
  }

  protected taBort(index: number): void {
    this.modell.update((o) => ({ ...o, rader: o.rader.filter((_, i) => i !== index) }));
  }
}`,
        },
        {
          name: 'order.html',
          language: 'html',
          code: `<input [formField]="order.kund" aria-label="Kund" />

@for (rad of order.rader; track rad; let i = $index) {
  <fieldset>
    <legend>Rad {{ i + 1 }}</legend>
    <input [formField]="rad.artikel" aria-label="Artikel" />
    <input type="number" [formField]="rad.antal" aria-label="Antal" />
    <button type="button" (click)="taBort(i)">Ta bort</button>
  </fieldset>
} @empty {
  <p>Inga rader än.</p>
}

<button type="button" (click)="laggTill()">Lägg till rad</button>

@let rader = order.rader();
@if (rader.touched() && rader.errorSummary().length) {
  <p class="fel">{{ rader.errorSummary().length }} fel i raderna</p>
}
<p>{{ antalArtiklar() }} artiklar</p>`,
        },
      ],
      notes: [
        {
          lines: '11',
          text:
            'Ett startvärde för nya rader. Det kopieras med <code>{ ...NY_RAD }</code> så att ' +
            'raderna inte delar samma objekt.',
        },
        {
          lines: '13-17',
          text:
            '<code>schema()</code> gör ett schema för en rad som kan återanvändas, till ' +
            'exempel i en faktura med samma radtyp.',
        },
        {
          lines: '29',
          text:
            '<code>required()</code> godkänner en tom array. Minsta antal rader kontrolleras ' +
            'med <code>minLength()</code>.',
        },
        {
          lines: '30',
          text: '<code>applyEach()</code> ger varje rad reglerna, även rader som läggs till senare.',
        },
        {
          lines: '37-43',
          text:
            'Nya och borttagna rader är nya arrayer i modellen. Fältträdet och mallen följer ' +
            'med.',
        },
        {
          file: 'order.html',
          lines: '3',
          text:
            '<code>track rad</code> följer fältets identitet. <code>$index</code> behövs bara ' +
            'för numreringen och för att veta vilken rad som ska bort.',
        },
        {
          file: 'order.html',
          lines: '16-19',
          text:
            '<code>errors()</code> på listan visar bara listans egna fel, som ' +
            '<code>minLength</code>. <code>errorSummary()</code> samlar alla fel under den, ' +
            'alltså även radernas.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Dela upp formuläret i komponenter',
      paragraphs: [
        'När ett formulär växer vill du bryta ut delar, till exempel en adress, till egna ' +
          'komponenter. Skicka då ner fältträdet för den delen som en input. Underkomponenten ' +
          'binder fälten med <code>[formField]</code> som vanligt och skapar ingen egen ' +
          '<code>form()</code>.',
        'Värdet, reglerna och tillståndet bor kvar i föräldern. Underkomponenten vet bara hur ' +
          'en adress ska visas, och kan återanvändas för leverans- och fakturaadress i samma ' +
          'formulär.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: en adress som egen komponent',
      files: [
        {
          name: 'adress-falt.ts',
          language: 'typescript',
          code: `export interface Adress {
  gata: string;
  postnummer: string;
  ort: string;
}

@Component({
  selector: 'app-adress-falt',
  imports: [FormField],
  template: \`
    @let a = adress();
    <fieldset>
      <legend>{{ rubrik() }}</legend>
      <label>Gata <input [formField]="a.gata" /></label>
      <label>Postnummer <input [formField]="a.postnummer" /></label>
      <label>Ort <input [formField]="a.ort" /></label>
      @if (a().touched() && a().errorSummary().length) {
        <p class="fel">Adressen är inte komplett</p>
      }
    </fieldset>
  \`,
})
export class AdressFalt {
  readonly adress = input.required<FieldTree<Adress>>();
  readonly rubrik = input('Adress');
}`,
        },
        {
          name: 'kassa.ts',
          language: 'typescript',
          code: `export const adressSchema = schema<Adress>((a) => {
  required(a.gata, { message: 'Ange gata' });
  required(a.postnummer, { message: 'Ange postnummer' });
  pattern(a.postnummer, /^\\d{3} ?\\d{2}$/, { message: 'Fem siffror' });
  required(a.ort, { message: 'Ange ort' });
});

const TOM_ADRESS: Adress = { gata: '', postnummer: '', ort: '' };

@Component({
  selector: 'app-kassa',
  imports: [FormField, AdressFalt],
  template: \`
    <app-adress-falt [adress]="kassa.leverans" rubrik="Leveransadress" />
    <label>
      <input type="checkbox" [formField]="kassa.annanFaktura" />
      Annan fakturaadress
    </label>
    @if (!kassa.faktura().hidden()) {
      <app-adress-falt [adress]="kassa.faktura" rubrik="Fakturaadress" />
    }
  \`,
})
export class Kassa {
  protected readonly modell = signal({
    leverans: { ...TOM_ADRESS },
    annanFaktura: false,
    faktura: { ...TOM_ADRESS },
  });

  protected readonly kassa = form(this.modell, (s) => {
    apply(s.leverans, adressSchema);
    apply(s.faktura, adressSchema);
    hidden(s.faktura, { when: ({ valueOf }) => !valueOf(s.annanFaktura) });
  });
}`,
        },
      ],
      notes: [
        {
          lines: '11',
          text:
            '<code>adress()</code> läser inputen och ger fältträdet. <code>@let</code> sparar ' +
            'det så att mallen slipper skriva <code>adress().gata</code> överallt.',
        },
        {
          lines: '17',
          text:
            '<code>a()</code> anropar fältträdet och ger adressens tillstånd. ' +
            '<code>errorSummary()</code> samlar felen från alla tre fälten.',
        },
        {
          lines: '24',
          text:
            '<code>FieldTree&lt;Adress&gt;</code> som typ gör att komponenten bara tar emot ' +
            'fält med rätt form. Fel form ger kompileringsfel i föräldern.',
        },
        {
          file: 'kassa.ts',
          lines: '30-31',
          text:
            '<code>apply()</code> kopplar samma schema till två delar av modellen. Schemat ser ' +
            'bara fälten i den del det kopplas till.',
        },
        {
          file: 'kassa.ts',
          lines: '32',
          text:
            'Fakturaadressen finns hela tiden i modellen men döljs. Dolda fält valideras inte, ' +
            'och det användaren skrivit finns kvar om rutan kryssas i igen.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'applyWhen med ett återanvändbart schema',
      text:
        'Ska reglerna bara gälla ibland, utan att fälten döljs, tar <code>applyWhen()</code> ' +
        'ett schema som tredje argument: <code>applyWhen(s.adress, ({ valueOf }) =&gt; ' +
        "valueOf(s.land) === 'SE', svenskAdress)</code>. Villkoret får läsa fält utanför den " +
        'del schemat kopplas till.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Ändra arrayen på plats',
      description:
        '<code>push()</code> på arrayen i modellen ändrar inte signalens värde. Varken ' +
        'fältträdet eller mallen märker den nya raden.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `laggTill(): void {
  this.modell().rader.push({ ...NY_RAD });
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `laggTill(): void {
  this.modell.update((o) => ({ ...o, rader: [...o.rader, { ...NY_RAD }] }));
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Kräva rader med required()',
      description: 'En tom array räknas som ifylld. Använd <code>minLength()</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `required(s.rader, { message: 'Lägg till minst en rad' });`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `minLength(s.rader, 1, { message: 'Lägg till minst en rad' });`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Skapa ett eget formulär i underkomponenten',
      description:
        'Gör underkomponenten en egen <code>form()</code> av ett värde från föräldern finns två ' +
        'modeller som måste hållas i synk, och föräldern ser inte underkomponentens fel. Ta ' +
        'emot fältträdet i stället.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `export class AdressFalt {
  readonly adress = input.required<Adress>();
  readonly adressAndrad = output<Adress>();

  protected readonly modell = linkedSignal(() => this.adress());
  protected readonly falt = form(this.modell, adressSchema);
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `export class AdressFalt {
  readonly adress = input.required<FieldTree<Adress>>();
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Dela samma objekt mellan rader',
      description:
        'Signal Forms känner igen rader på objektet. Läggs samma objekt in två gånger kan ' +
        'raderna blandas ihop, så att till exempel <code>touched</code> hamnar på fel rad. ' +
        'Kopiera startvärdet för varje ny rad.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `this.modell.update((o) => ({ ...o, rader: [...o.rader, NY_RAD] }));`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `this.modell.update((o) => ({ ...o, rader: [...o.rader, { ...NY_RAD }] }));`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Lägg till och ta bort rader med <code>update()</code> och en ny array.',
      'Loopa över fälten med <code>track rad</code>.',
      'Ge rader regler med <code>applyEach()</code> och visa radernas fel med ' +
        '<code>errorSummary()</code>.',
      'Skicka ner ett <code>FieldTree</code> till underkomponenter.',
      'Lägg regler för en återkommande form i ett <code>schema()</code> och koppla det med ' +
        '<code>apply()</code>.',
    ],
    dont: [
      'Ändra arrayer i modellen på plats med <code>push()</code> eller <code>splice()</code>.',
      'Använda <code>required()</code> för att kräva minst en rad.',
      'Skapa en ny <code>form()</code> i en underkomponent för data som föräldern äger.',
      'Använda samma objekt som startvärde för flera rader.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'orderrader',
      title: 'Bygg en order',
      instructions:
        'Ordern har en lista med rader som delar schema via <code>applyEach()</code>. Till ' +
        'höger ser du listans <code>errors()</code> och <code>errorSummary()</code>. Lägg till ' +
        'rader, ta bort en, och gör ordern giltig med minst tre rader.',
      component: () => import('./orderrader-labb/order-lines-lab').then((m) => m.OrderLinesLab),
      hints: [
        'Ta bort alla rader och se vilket fel listan själv får.',
        'Antal måste vara minst 1 och en artikel måste vara vald.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'lagg-till',
        type: 'single',
        prompt: 'Hur lägger du till en rad i <code>order.rader</code>?',
        options: [
          {
            id: 'a',
            text: '<code>this.modell.update((o) =&gt; ({ ...o, rader: [...o.rader, ny] }))</code>',
          },
          { id: 'b', text: '<code>this.order.rader.push(ny)</code>' },
          { id: 'c', text: '<code>this.modell().rader.push(ny)</code>' },
        ],
        correct: ['a'],
        explanation:
          'Fältträdet har ingen <code>push()</code>, och en array som ändras på plats ger ingen ' +
          'ny signal. En ny array i modellen ger en ny rad.',
      },
      {
        id: 'applyeach',
        type: 'single',
        prompt:
          'Formuläret skapas med två rader och <code>applyEach()</code>. Användaren lägger till ' +
          'en tredje. Får den reglerna?',
        options: [
          { id: 'a', text: 'Ja, applyEach gäller alla rader, även nya' },
          { id: 'b', text: 'Nej, schemat körs bara en gång när formuläret skapas' },
          { id: 'c', text: 'Bara om formuläret skapas om' },
        ],
        correct: ['a'],
        explanation:
          'Schemat körs en gång, men <code>applyEach()</code> beskriver reglerna för varje rad ' +
          'som finns eller kommer att finnas.',
      },
      {
        id: 'summary',
        type: 'single',
        prompt:
          'Listan har en rad med en tom artikel. Vad visar <code>order.rader().errors()</code>?',
        options: [
          { id: 'a', text: 'Bara listans egna fel, så radens fel syns inte där' },
          { id: 'b', text: 'Radens required-fel' },
          { id: 'c', text: 'Alla fel i hela formuläret' },
        ],
        correct: ['a'],
        explanation:
          '<code>errors()</code> är fältets egna fel. <code>errorSummary()</code> samlar felen ' +
          'från fältet och allt under det.',
      },
      {
        id: 'track',
        type: 'single',
        prompt: 'Vad ska <code>@for</code> över <code>order.rader</code> spåra på?',
        options: [
          { id: 'a', text: 'Fältet självt: <code>track rad</code>' },
          { id: 'b', text: '<code>track $index</code>' },
          { id: 'c', text: '<code>track rad().value().artikel</code>' },
        ],
        correct: ['a'],
        explanation:
          'Varje rad har redan en stabil identitet. Index flyttar när rader tas bort, och ' +
          'artikeln kan vara samma på två rader eller tom.',
      },
      {
        id: 'underkomponent',
        type: 'single',
        prompt: 'Vad tar en underkomponent för en adress emot?',
        options: [
          { id: 'a', text: 'Ett <code>FieldTree&lt;Adress&gt;</code> som input' },
          { id: 'b', text: 'En <code>Adress</code> som input och ett output med ändringar' },
          { id: 'c', text: 'Modellsignalen, så att den kan skapa en egen form()' },
        ],
        correct: ['a'],
        explanation:
          'Med fältträdet binder underkomponenten fälten direkt, och reglerna och tillståndet ' +
          'stannar i föräldern.',
      },
    ],
  },
  summary: [
    'En array i modellen blir en lista av fältträd som går att loopa över med ' +
      '<code>track rad</code>.',
    'Rader läggs till och tas bort genom att modellen får en ny array.',
    '<code>applyEach()</code> ger alla rader samma regler. <code>minLength()</code> kräver ' +
      'rader, och <code>errorSummary()</code> samlar radernas fel.',
    'Underkomponenter tar emot ett <code>FieldTree</code> och skapar ingen egen form.',
    '<code>schema()</code>, <code>apply()</code> och <code>applyWhen()</code> återanvänder ' +
      'regler för samma form av data.',
  ],
  readMore: [
    {
      title: 'Form models',
      url: 'https://angular.dev/guide/forms/signals/models',
      source: 'guide',
      description: 'Nästlade objekt och arrayer i modellen.',
    },
    {
      title: 'Schemas and schema composability',
      url: 'https://angular.dev/guide/forms/signals/schemas',
      source: 'guide',
      description: 'schema(), apply(), applyWhen(), applyWhenValue() och applyEach().',
    },
    {
      title: 'Field state management',
      url: 'https://angular.dev/guide/forms/signals/field-state-management',
      source: 'guide',
      description: 'errorSummary() och att spåra fält i @for.',
    },
  ],
};
