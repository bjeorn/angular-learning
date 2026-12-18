import { Lesson } from '../../../../../core/models/lesson.model';

/** Första lektionen om komponenter: input(), output() och model(). */
export const lesson: Lesson = {
  id: 'input-output-model',
  title: 'input(), output() och model()',
  intro:
    'En komponents publika API är dess inputs och outputs. I Angular 22 deklareras de med ' +
    'funktioner i stället för dekoratorer: <code>input()</code> ger en skrivskyddad signal, ' +
    '<code>output()</code> en händelse och <code>model()</code> en signal som går åt båda hållen. ' +
    'Lektionen visar hur de fungerar, hur du härleder <dfn>tillstånd</dfn> från dem och var ' +
    'gränsen går mellan envägs- och <dfn>tvåvägsbindning</dfn>.',
  objectives: [
    'Deklarera valfria och obligatoriska inputs, med transform och alias',
    'Härleda tillstånd från inputs med computed() och linkedSignal() i stället för ngOnChanges',
    'Skicka händelser med output() och namnge dem rätt',
    'Bygga en komponent med tvåvägsbindning med model()',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Förr och nu',
      description:
        'Samma komponent med dekoratorer och med signalfunktioner. Dekoratorerna stöds fortfarande, ' +
        'men Angular rekommenderar funktionerna i ny kod.',
      files: [
        {
          name: 'nu.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-product-card',
  template: \`
    <h3>{{ product().name }}</h3>
    <p>{{ priceLabel() }}</p>
    <button type="button" [disabled]="soldOut()" (click)="addToCart.emit(product().id)">
      Lägg i varukorgen
    </button>
  \`,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly soldOut = input(false, { transform: booleanAttribute });
  readonly addToCart = output<string>();

  protected readonly priceLabel = computed(() => \`\${this.product().price} kr\`);
}`,
        },
        {
          name: 'forr.ts',
          language: 'typescript',
          code: `@Component({ /* ... */ })
export class ProductCard implements OnChanges {
  @Input({ required: true }) product!: Product;
  @Input({ transform: booleanAttribute }) soldOut = false;
  @Output() addToCart = new EventEmitter<string>();

  priceLabel = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product']) {
      this.priceLabel = \`\${this.product.price} kr\`;
    }
  }
}`,
        },
      ],
      notes: [
        {
          file: 'nu.ts',
          lines: '12',
          text:
            '<code>input.required</code> måste bindas där komponenten används, annars blir det ' +
            'ett kompileringsfel. Typen blir <code>Product</code>, utan <code>undefined</code>.',
        },
        {
          file: 'nu.ts',
          lines: '13',
          text:
            '<code>booleanAttribute</code> gör att <code>&lt;app-product-card soldOut /&gt;</code> ' +
            'betyder <code>true</code>, som ett vanligt HTML-attribut. Strängen ' +
            '<code>"false"</code> blir <code>false</code>.',
        },
        {
          file: 'nu.ts',
          lines: '14',
          text:
            '<code>output()</code> ger en <code>OutputEmitterRef</code>. Den har ' +
            '<code>emit()</code>, men är ingen RxJS-ström.',
        },
        {
          file: 'nu.ts',
          lines: '16',
          text:
            'Härlett tillstånd är en <code>computed</code> som läser inputen. Ingen ' +
            '<code>ngOnChanges</code> behövs.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Inputs är skrivskyddade signaler',
      paragraphs: [
        'En input läses som en signal, <code>product()</code>, och kan användas i ' +
          '<code>computed</code>, <code>effect</code> och mallen. Den har ingen ' +
          '<code>set()</code>: det är föräldern som äger värdet.',
        'Inputs får sina värden när föräldern renderas, efter konstruktorn. Att läsa en ' +
          'obligatorisk input i konstruktorn eller i en fältinitierare ger felet ' +
          '<code>NG0950</code>. Läs den i en <code>computed</code>, i mallen eller tidigast i ' +
          '<code>ngOnInit</code>.',
        '<code>input()</code> och <code>output()</code> får bara anropas i fältinitierare i en ' +
          'komponent eller ett direktiv. Kompilatorn läser dem statiskt, så de går inte att ' +
          'skapa villkorligt.',
      ],
    },
    {
      kind: 'code',
      title: 'Transform och alias',
      description:
        'En transform körs när Angular sätter inputen. Parameterns typ bestämmer vad föräldern ' +
        'får binda, och returtypen vad komponenten läser. Funktionen måste vara ren och gå att ' +
        'analysera vid kompileringen.',
      files: [
        {
          name: 'avatar.ts',
          language: 'typescript',
          code: `function toInitials(name: string | null | undefined): string {
  return (name ?? '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .join('');
}

@Component({
  selector: 'app-avatar',
  template: \`<span [style.width.px]="size()">{{ name() }}</span>\`,
})
export class Avatar {
  readonly name = input('', { transform: toInitials });
  readonly size = input(40, { transform: numberAttribute });
}

// Användning: <app-avatar [name]="user()?.name" size="56" />`,
        },
      ],
      notes: [
        {
          lines: '1',
          text:
            'Transformen tar emot <code>null</code> och <code>undefined</code>, så föräldern kan ' +
            'binda ett värde som saknas.',
        },
        {
          lines: '14',
          text:
            'Föräldern binder <code>name</code>, men tack vare transformen innehåller signalen ' +
            'initialerna. Med <code>alias</code> kan inputen få ett annat namn i mallen än i ' +
            'klassen. Undvik det i vanliga fall: alias är till för att behålla ett gammalt namn ' +
            'eller undvika krock med en inbyggd DOM-egenskap.',
        },
        {
          lines: '15',
          text:
            '<code>numberAttribute</code> gör om strängen <code>"56"</code> till ett tal. ' +
            'Utan transform skulle <code>size="56"</code> vara en sträng.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Tillstånd som utgår från en input',
      description:
        'Ibland ska komponenten ha ett eget värde som börjar från en input men som användaren ' +
        'kan ändra. Det är vad <code>linkedSignal()</code> är till för: den är skrivbar, och ' +
        'nollställs när inputen ändras. Du såg <code>linkedSignal()</code> som alternativ till ' +
        'en <code>effect</code> i signalkapitlet, i lektionen om <code>effect()</code>.',
      files: [
        {
          name: 'quantity-picker.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-quantity-picker',
  template: \`
    <button type="button" (click)="quantity.update((q) => q - 1)">−</button>
    {{ quantity() }}
    <button type="button" (click)="quantity.update((q) => q + 1)">+</button>
    <button type="button" (click)="confirm.emit(quantity())">Uppdatera</button>
  \`,
})
export class QuantityPicker {
  readonly initial = input(1);
  readonly confirm = output<number>();

  protected readonly quantity = linkedSignal(() => this.initial());
}`,
        },
      ],
      notes: [
        {
          lines: '14',
          text:
            'Startar på <code>initial()</code>, kan ändras med knapparna, och följer med när ' +
            'föräldern skickar ett nytt <code>initial</code>.',
        },
        {
          lines: '7, 12',
          text:
            'Ändringen når föräldern först när användaren bekräftar. Ska varje ändring nå ' +
            'föräldern direkt passar <code>model()</code> bättre.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Tvåvägsbindning med model()',
      description:
        '<code>model()</code> är en input som komponenten också får skriva till. Angular skapar ' +
        'automatiskt en output med namnet plus <code>Change</code>. Föräldern binder med ' +
        '<code>[( )]</code> och skickar <em>signalen</em>, inte dess värde.',
      files: [
        {
          name: 'star-rating.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-star-rating',
  template: \`
    @for (star of stars; track star) {
      <button type="button" (click)="value.set(star)">
        {{ star <= value() ? '★' : '☆' }}
      </button>
    }
  \`,
})
export class StarRating {
  readonly value = model(0);
  protected readonly stars = [1, 2, 3, 4, 5];
}`,
        },
        {
          name: 'review-form.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-review-form',
  imports: [StarRating],
  template: \`
    <app-star-rating [(value)]="rating" />
    <p>Ditt betyg: {{ rating() }}</p>
  \`,
})
export class ReviewForm {
  protected readonly rating = signal(0);
}`,
        },
      ],
      notes: [
        {
          file: 'star-rating.ts',
          lines: '12',
          text:
            '<code>model(0)</code> skapar både inputen <code>value</code> och outputen ' +
            '<code>valueChange</code>. Model-inputs har ingen transform.',
        },
        {
          file: 'star-rating.ts',
          lines: '5',
          text:
            '<code>set()</code> ändrar barnets värde och skickar <code>valueChange</code>. Med ' +
            '<code>[(value)]</code> skrivs det nya värdet till förälderns signal.',
        },
        {
          file: 'review-form.ts',
          lines: '5',
          text:
            '<code>[(value)]="rating"</code>, utan <code>()</code>: bindningen får signalen och kan ' +
            'skriva till den. Ett vanligt fält fungerar också.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'När är model() rätt?',
      text:
        'När komponentens hela uppgift är att ändra ett värde: en egen kryssruta, ett reglage, en ' +
        'datumväljare. För allt annat, låt data gå ned via <code>input()</code> och händelser upp ' +
        'via <code>output()</code>. Det gör det tydligt vem som äger tillståndet.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Försöka skriva till en input',
      description:
        'En <code>input()</code> är skrivskyddad. Behöver komponenten ett eget värde som utgår ' +
        'från inputen, använd <code>linkedSignal()</code>. Ska föräldern få ändringen, använd ' +
        '<code>model()</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly expanded = input(false);

protected toggle(): void {
  this.expanded.set(!this.expanded()); // finns ingen set()
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly expanded = input(false);
protected readonly isOpen = linkedSignal(() => this.expanded());

protected toggle(): void {
  this.isOpen.update((open) => !open);
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Läsa en input i konstruktorn',
      description:
        'Inputs sätts efter att komponenten har skapats. En obligatorisk input som läses i ' +
        'konstruktorn eller en fältinitierare kastar <code>NG0950</code>. Gör värdet till en ' +
        '<code>computed</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly user = input.required<User>();
protected readonly greeting = \`Hej \${this.user().name}\`;`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly user = input.required<User>();
protected readonly greeting = computed(() => \`Hej \${this.user().name}\`);`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Envägsbindning när du ville ha tvåvägs',
      description:
        'Med <code>[value]</code> blir bindningen envägs. Barnets <code>model()</code> ändras ' +
        'när användaren klickar, men föräldern får aldrig veta det. Prova i övningen.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<app-star-rating [value]="rating()" />`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<app-star-rating [(value)]="rating" />`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Outputs som krockar med DOM-händelser eller börjar med on',
      description:
        'En output som heter <code>click</code> eller <code>change</code> blandas ihop med det ' +
        'inbyggda händelsen, och en inbyggd händelse bubblar dessutom från elementen inuti. Namnge ' +
        'outputs i camelCase efter vad som hände, utan <code>on</code>.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `readonly click = output<Product>();
readonly onRemove = output<Product>();`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `readonly productSelected = output<Product>();
readonly removed = output<Product>();`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>input()</code>, <code>output()</code> och <code>model()</code> i ny kod',
      'Gör inputs obligatoriska med <code>input.required()</code> när komponenten inte fungerar ' +
        'utan dem',
      'Härled tillstånd med <code>computed()</code>, och använd <code>linkedSignal()</code> för ' +
        'ett eget värde som utgår från en input',
      'Använd <code>booleanAttribute</code> och <code>numberAttribute</code> för inputs som sätts ' +
        'som attribut',
      'Gör inputs, outputs och models <code>readonly</code>',
    ],
    dont: [
      'Använd <code>ngOnChanges</code> för att räkna fram värden från inputs',
      'Använd <code>model()</code> när data bara ska gå åt ett håll',
      'Döp outputs till DOM-händelser som <code>click</code> eller med prefixet <code>on</code>',
      'Använd alias om du inte måste behålla ett gammalt namn eller undvika krock med en ' +
        'DOM-egenskap',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'envags',
      title: 'Få barnet och föräldern att visa olika värden',
      instructions:
        'Samma <code>StarRating</code> med <code>model()</code> är bunden på tre sätt. Klicka på ' +
        'stjärnorna och följ förälderns signal och barnens värden. Få ett barn att visa ett annat ' +
        'värde än föräldern.',
      component: () => import('./betyg-labb/rating-lab').then((m) => m.RatingLab),
      hints: [
        'Med <code>[(value)]</code> följer föräldern alltid med.',
        'Vilket barn skriver till sin <code>model()</code> utan att föräldern lyssnar?',
      ],
      solution: [
        {
          name: 'losning.txt',
          language: 'bash',
          code: `# Klicka på en stjärna i mittenkortet, [value]="rating()".
# Barnets model() ändras och valueChange skickas, men ingen skriver tillbaka till rating.
# Klicka sedan på en rating.set-knapp med ett nytt värde: inputen ändras och skriver över barnets värde.
# Sätter föräldern samma värde som förut ändras inte inputen, och barnet behåller sitt.`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'required-typ',
        type: 'single',
        prompt: 'Vilken typ har <code>value()</code>?',
        code: `readonly value = input<number>();`,
        options: [
          { id: 'a', text: '<code>number | undefined</code>' },
          { id: 'b', text: '<code>number</code>' },
          { id: 'c', text: '<code>number | null</code>' },
        ],
        correct: ['a'],
        explanation:
          'En input utan standardvärde är <code>undefined</code> tills den binds. Med ' +
          '<code>input.required&lt;number&gt;()</code> blir typen <code>number</code>.',
      },
      {
        id: 'boolean-attr',
        type: 'single',
        prompt:
          '<code>disabled = input(false, { transform: booleanAttribute })</code>. Vad blir ' +
          '<code>disabled()</code> med <code>&lt;app-x disabled /&gt;</code>?',
        options: [
          { id: 'a', text: '<code>true</code>' },
          { id: 'b', text: "<code>''</code> (tom sträng)" },
          { id: 'c', text: '<code>false</code>' },
        ],
        correct: ['a'],
        explanation:
          'Ett attribut utan värde ger en tom sträng, som <code>booleanAttribute</code> gör om ' +
          'till <code>true</code>, precis som för inbyggda HTML-attribut.',
      },
      {
        id: 'model-output',
        type: 'single',
        prompt: 'Vilken output skapar <code>checked = model(false)</code>?',
        options: [
          { id: 'a', text: '<code>checkedChange</code>' },
          { id: 'b', text: '<code>checkedChanged</code>' },
          { id: 'c', text: '<code>onChecked</code>' },
          { id: 'd', text: 'Ingen, model() har bara en input' },
        ],
        correct: ['a'],
        explanation:
          'Outputen heter som modellen plus <code>Change</code>. Det är den som ' +
          '<code>[(checked)]</code> lyssnar på.',
      },
      {
        id: 'harleda',
        type: 'single',
        prompt:
          'Komponenten ska visa ett pris med moms som beror på inputen <code>price</code>. Vad ' +
          'är bäst?',
        options: [
          { id: 'a', text: '<code>computed(() =&gt; this.price() * 1.25)</code>' },
          { id: 'b', text: 'Räkna ut det i <code>ngOnChanges</code> och spara i ett fält' },
          { id: 'c', text: 'En <code>effect</code> som skriver till en signal' },
        ],
        correct: ['a'],
        explanation:
          'Härlett tillstånd är en <code>computed</code>. Den är alltid i synk med inputen och ' +
          'räknas bara om när den ändras.',
      },
      {
        id: 'envags',
        type: 'single',
        prompt:
          'Föräldern binder <code>&lt;app-star-rating [value]="rating()" /&gt;</code>. Användaren ' +
          'klickar på fyra stjärnor. Vad händer med förälderns <code>rating</code>?',
        options: [
          { id: 'a', text: 'Ingenting, bindningen går bara nedåt' },
          { id: 'b', text: 'Den blir 4' },
          { id: 'c', text: 'Ett fel kastas eftersom barnet skriver till en input' },
        ],
        correct: ['a'],
        explanation:
          'Barnet får skriva till sin <code>model()</code>, och <code>valueChange</code> ' +
          'skickas, men bara <code>[(value)]</code> skriver tillbaka till föräldern.',
      },
      {
        id: 'ng0950',
        type: 'single',
        prompt: 'Vad händer när komponenten skapas?',
        code: `export class Greeting {
  readonly name = input.required<string>();
  protected readonly text = 'Hej ' + this.name();
}`,
        options: [
          { id: 'a', text: 'Felet NG0950: inputen har inget värde än' },
          { id: 'b', text: "<code>text</code> blir <code>'Hej undefined'</code>" },
          { id: 'c', text: 'Det fungerar, inputs sätts före fältinitierarna' },
        ],
        correct: ['a'],
        explanation:
          'Fältinitierare körs när klassen skapas, innan Angular har satt inputs. Använd ' +
          "<code>computed(() =&gt; 'Hej ' + this.name())</code>.",
      },
    ],
  },
  summary: [
    '<code>input()</code> ger en skrivskyddad signal, <code>input.required()</code> en som måste ' +
      'bindas.',
    'Transforms som <code>booleanAttribute</code> och <code>numberAttribute</code> gör om ' +
      'värden när inputen sätts.',
    'Härled med <code>computed()</code>; ett eget, ändringsbart värde från en input är en ' +
      '<code>linkedSignal()</code>.',
    '<code>output()</code> skickar händelser uppåt. Namnge dem efter vad som hände, utan ' +
      '<code>on</code>.',
    '<code>model()</code> ger tvåvägsbindning med <code>[( )]</code> och skapar outputen ' +
      '<code>…Change</code>.',
  ],
  readMore: [
    {
      title: 'Accepting data with input properties',
      url: 'https://angular.dev/guide/components/inputs',
      source: 'guide',
      description: 'input(), transforms, alias och model inputs.',
    },
    {
      title: 'Custom events with outputs',
      url: 'https://angular.dev/guide/components/outputs',
      source: 'guide',
      description: 'output(), namngivning och programmatisk prenumeration.',
    },
    {
      title: 'Two-way binding',
      url: 'https://angular.dev/guide/templates/two-way-binding',
      source: 'guide',
    },
    {
      title: 'Dependent state with linkedSignal',
      url: 'https://angular.dev/guide/signals/linked-signal',
      source: 'guide',
    },
    {
      title: 'input',
      url: 'https://angular.dev/api/core/input',
      source: 'api',
    },
  ],
};
