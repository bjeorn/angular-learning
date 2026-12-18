import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om komponenter: innehållsprojektion och queries. */
export const lesson: Lesson = {
  id: 'innehallsprojektion',
  title: 'Innehållsprojektion och queries',
  intro:
    'Kort, dialoger, flikar och paneler tar emot innehåll från den som använder dem. Det ' +
    'kallas <dfn>innehållsprojektion</dfn> och görs med <code>&lt;ng-content&gt;</code>. Ibland ' +
    'behöver komponenten också få tag på element och komponenter, i sin egen mall eller i ' +
    'innehållet den fått. Det gör du med signalbaserade <em>queries</em>: ' +
    '<code>viewChild()</code>, <code>contentChild()</code> och deras plural.',
  objectives: [
    'Projicera innehåll till flera platser med select och ge reservinnehåll',
    'Förklara varför projicerat innehåll alltid skapas, och när en ng-template är bättre',
    'Hämta element och komponenter med viewChild() och contentChild()',
    'Välja mellan view- och content-queries och använda read och descendants',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Ett kort med tre platser',
      description:
        '<code>select</code> tar samma sorts CSS-<dfn>väljare</dfn> som en komponents ' +
        '<code>selector</code>. Den ' +
        '<code>&lt;ng-content&gt;</code> som saknar <code>select</code> tar allt som inte ' +
        'matchade någon annan.',
      files: [
        {
          name: 'card.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-card',
  template: \`
    <header>
      <ng-content select="[card-title]">Utan rubrik</ng-content>
    </header>
    <div class="body">
      <ng-content />
    </div>
    <footer>
      <ng-content select="app-card-actions, [card-actions]" />
    </footer>
  \`,
})
export class Card {}`,
        },
        {
          name: 'anvandning.html',
          language: 'html',
          code: `<app-card>
  <h3 card-title>Leverans</h3>
  <p>Paketet kommer på torsdag.</p>
  <app-card-actions>
    <button type="button">Spåra</button>
  </app-card-actions>
</app-card>

<app-card>
  <p>Kort utan rubrik.</p>
  <ng-container ngProjectAs="[card-actions]">
    <button type="button">Stäng</button>
  </ng-container>
</app-card>`,
        },
      ],
      notes: [
        {
          file: 'card.ts',
          lines: '5',
          text:
            'Text inuti <code>&lt;ng-content&gt;</code> är reservinnehåll som visas när inget ' +
            'matchar.',
        },
        {
          file: 'card.ts',
          lines: '8',
          text: 'Utan <code>select</code>: allt som inte hamnade i en annan plats.',
        },
        {
          file: 'card.ts',
          lines: '11',
          text: 'Flera väljare skiljs med komma, som i CSS.',
        },
        {
          file: 'anvandning.html',
          lines: '11-13',
          text:
            '<code>ngProjectAs</code> låter ett element matcha en annan väljare. Värdet måste ' +
            'vara statiskt.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'Innehållet tillhör föräldern',
      paragraphs: [
        'Projicerat innehåll renderas inuti komponenten, men det ägs av mallen där det ' +
          'skrevs. Föräldern skapar det, kör <dfn>ändringsdetektering</dfn> på det och ger det ' +
          'sina beroenden. ' +
          'Komponenten bestämmer bara var det hamnar.',
        'Därför skapas projicerat innehåll alltid, även om <code>&lt;ng-content&gt;</code> ligger ' +
          'i ett <code>@if</code> som är falskt. Komponenterna i det får konstruktor, ' +
          '<code>ngOnInit</code> och sina <code>effect</code>, och förstörs inte när panelen stängs. Ska ' +
          'innehållet skapas först när det visas, ta emot det som en ' +
          '<code>&lt;ng-template&gt;</code>.',
      ],
    },
    {
      kind: 'visualization',
      title: 'ng-content eller ng-template',
      caption:
        'Två fällbara paneler med varsitt barn. Barn A projiceras med ' +
        '<code>&lt;ng-content&gt;</code> inuti ett <code>@if</code>, barn B kommer som en ' +
        '<code>&lt;ng-template&gt;</code>. Öppna och stäng panelerna och följ loggen.',
      component: () => import('./projektion-labb/projection-lab').then((m) => m.ProjectionLab),
    },
    {
      kind: 'code',
      title: 'Lat innehåll med ng-template',
      description:
        'Panelen hämtar mallen med en content-query och renderar den med ' +
        '<code>ngTemplateOutlet</code> först när den öppnas. Det är så barn B i visualiseringen ' +
        'fungerar.',
      files: [
        {
          name: 'expander.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-expander',
  imports: [NgTemplateOutlet],
  template: \`
    <button type="button" (click)="open.set(!open())">{{ heading() }}</button>
    @if (open()) {
      <ng-container [ngTemplateOutlet]="body()" />
    }
  \`,
})
export class Expander {
  readonly heading = input.required<string>();
  protected readonly body = contentChild.required(TemplateRef);
  protected readonly open = signal(false);
}`,
        },
        {
          name: 'anvandning.html',
          language: 'html',
          code: `<app-expander heading="Orderhistorik">
  <ng-template>
    <app-order-history />
  </ng-template>
</app-expander>`,
        },
      ],
      notes: [
        {
          file: 'expander.ts',
          lines: '13',
          text:
            '<code>contentChild.required(TemplateRef)</code> hittar mallen bland innehållet. ' +
            '<code>required</code> gör att det blir ett fel om den saknas, och typen blir utan ' +
            '<code>undefined</code>.',
        },
        {
          file: 'expander.ts',
          lines: '6-8',
          text:
            'Mallen renderas varje gång panelen öppnas och förstörs när den stängs, med allt ' +
            'innehåll.',
        },
        {
          file: 'expander.ts',
          lines: '12',
          text:
            'Inputen heter <code>heading</code> och inte <code>title</code>. Ett ' +
            '<code>title</code>-attribut på <code>&lt;app-expander&gt;</code> skulle även sätta ' +
            'webbläsarens inbyggda tooltip på elementet.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'View-queries och content-queries',
      paragraphs: [
        '<strong>View-queries</strong>, <code>viewChild()</code> och <code>viewChildren()</code>, ' +
          'söker i komponentens egen mall. <strong>Content-queries</strong>, ' +
          '<code>contentChild()</code> och <code>contentChildren()</code>, söker i innehållet som ' +
          'projicerats in. Ingen query går in i en annan komponents mall.',
        'Alla returnerar signaler som hålls uppdaterade. En singular query är ' +
          '<code>undefined</code> när elementet saknas, till exempel bakom ett <code>@if</code>, ' +
          'och en plural är en tom array. Med <code>.required</code> blir det ett fel i stället, ' +
          'och typen utan <code>undefined</code>.',
        'Det du söker efter kan vara en komponent, ett direktiv, en mallreferens som sträng ' +
          "(<code>'search'</code> för <code>#search</code>) eller en token. CSS-väljare stöds " +
          'inte.',
      ],
    },
    {
      kind: 'code',
      title: 'Flikar med queries',
      description:
        'En flikgrupp läser sina flikar med <code>contentChildren()</code> och fokuserar sitt ' +
        'eget sökfält med <code>viewChild()</code>.',
      files: [
        {
          name: 'tabs.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-tab',
  template: \`<ng-content />\`,
  host: {
    role: 'tabpanel',
    '[attr.aria-label]': 'label()',
    '[hidden]': '!active()',
  },
})
export class Tab {
  readonly label = input.required<string>();
  readonly active = signal(false);
}

// Förenklat: en fullständig flikgrupp flyttar också fokus med piltangenterna.
@Component({
  selector: 'app-tabs',
  template: \`
    <div role="tablist">
      @for (tab of tabs(); track tab) {
        <button type="button" role="tab" [attr.aria-selected]="tab.active()"
                (click)="select(tab)">{{ tab.label() }}</button>
      }
    </div>
    <input #filter placeholder="Filtrera" aria-label="Filtrera" />
    <ng-content />
  \`,
})
export class Tabs {
  protected readonly tabs = contentChildren(Tab);
  private readonly filter = viewChild.required<ElementRef<HTMLInputElement>>('filter');

  protected select(tab: Tab): void {
    for (const t of this.tabs()) t.active.set(t === tab);
  }

  focusFilter(): void {
    this.filter().nativeElement.focus();
  }
}`,
        },
      ],
      notes: [
        {
          lines: '30',
          text:
            '<code>contentChildren(Tab)</code> ger en signal med alla <code>Tab</code> bland ' +
            'innehållet, i ordning. Bara direkta barn räknas, om du inte anger ' +
            '<code>{ descendants: true }</code>.',
        },
        {
          lines: '31',
          text:
            'En mallreferens som sträng. Typen anges med ett typargument, och ' +
            '<code>required</code> passar eftersom fältet alltid finns.',
        },
        {
          lines: '20',
          text:
            '<code>track tab</code> fungerar här: flikarna är komponentinstanser som inte byts ' +
            'ut.',
        },
        {
          lines: '5-7, 21',
          text:
            'Grundläggande ARIA: <code>tabpanel</code> med namn på varje flik och ' +
            '<code>aria-selected</code> på flikknappen som är vald.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Läsa något annat än det du sökte',
      text:
        'Med <code>read</code> väljer du vad som hämtas från elementet du hittade: ' +
        '<code>viewChild(Tooltip, { read: ElementRef })</code> ger elementet i stället för ' +
        'direktivet, och <code>contentChild(Header, { read: TemplateRef })</code> mallen. ' +
        'Vanligast är <code>ElementRef</code>, <code>TemplateRef</code> och ' +
        '<code>ViewContainerRef</code>.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Dölja ng-content med @if och tro att innehållet inte skapas',
      description:
        'Innehållet skapas av föräldern oavsett om det visas. En tung komponent laddar data, ' +
        'startar timrar och lever kvar. Ta emot en mall om innehållet ska vara lat.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<!-- I app-expander -->
@if (open()) {
  <ng-content />
}`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<!-- I app-expander, med body = contentChild.required(TemplateRef) -->
@if (open()) {
  <ng-container [ngTemplateOutlet]="body()" />
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Projicera med en dynamisk klass',
      description:
        'Kortet har <code>&lt;ng-content select=".card-title" /&gt;</code>. <code>select</code> ' +
        'matchas när mallen kompileras, mot statiska attribut och klasser. En bunden klass syns ' +
        'inte för väljaren.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<app-card>
  <h3 [class.card-title]="true">Leverans</h3>
</app-card>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<app-card>
  <h3 class="card-title">Leverans</h3>
</app-card>`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Leta efter barn i ett annat lager',
      description:
        '<code>contentChildren</code> hittar bara direkta barn. Ligger flikarna inuti ett annat ' +
        'element blir listan tom, utan felmeddelande. Lägg till <code>descendants: true</code>, ' +
        'eller flytta upp flikarna.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `// <app-tabs>
//   <div class="wrapper">
//     <app-tab label="Ett">...</app-tab>
//   </div>
// </app-tabs>
protected readonly tabs = contentChildren(Tab); // []`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `protected readonly tabs = contentChildren(Tab, { descendants: true });`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Tro att contentChild och contentChildren söker lika djupt',
      description:
        'Standardvärdet för <code>descendants</code> skiljer sig: <code>contentChild</code> ' +
        'söker i alla ättlingar i samma mall, <code>contentChildren</code> bara bland direkta ' +
        'barn. En singular query kan därför hitta ett element längre ned, till exempel i en ' +
        'undermeny, medan pluralen för samma innehåll är tom. Ange <code>descendants</code> ' +
        'uttryckligen när det spelar roll.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `// <app-menu>
//   <app-menu-item>Spara</app-menu-item>
//   <app-menu>
//     <app-menu-title>Exportera</app-menu-title>
//   </app-menu>
// </app-menu>
protected readonly title = contentChild(MenuTitle); // undermenyns "Exportera"
protected readonly items = contentChildren(MenuItem); // [Spara]`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `// Bara menyns egna, direkta barn
protected readonly title = contentChild(MenuTitle, { descendants: false }); // undefined
protected readonly items = contentChildren(MenuItem); // [Spara]`,
        },
      ],
      notes: [
        {
          file: 'fel.ts',
          lines: '7',
          text:
            'Den yttre menyn saknar rubrik, men <code>contentChild</code> letar vidare ned och ' +
            'hittar undermenyns.',
        },
        {
          file: 'ratt.ts',
          lines: '2',
          text:
            'Med <code>descendants: false</code> söker den singulara queryn lika grunt som ' +
            '<code>contentChildren</code> gör som standard.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Läsa en viewChild i konstruktorn',
      description:
        'Queries får sina resultat när vyn har skapats. Läs dem i en <code>computed</code>, i ' +
        'en händelsehanterare eller i <code>afterNextRender</code> om du arbetar med DOM:en.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

constructor() {
  this.canvas().nativeElement.getContext('2d'); // fel: vyn finns inte än
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

constructor() {
  afterNextRender(() => {
    const ctx = this.canvas().nativeElement.getContext('2d');
    // rita
  });
}`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Använd <code>select</code> med attribut eller komponentväljare för flera platser',
      'Ge platser reservinnehåll när det finns ett rimligt standardvärde',
      'Ta emot en <code>&lt;ng-template&gt;</code> när innehållet ska skapas först när det visas',
      'Använd signalbaserade queries och <code>.required</code> när elementet alltid finns',
      'Läs queries i <code>computed</code>, händelsehanterare eller <code>afterNextRender</code>',
    ],
    dont: [
      'Lägg <code>&lt;ng-content&gt;</code> i <code>@if</code> eller <code>@for</code> och tro ' +
        'att innehållet blir lat',
      'Projicera med bundna klasser eller attribut',
      'Ändra DOM:en i ett barn via <code>ElementRef</code> när en input eller bindning räcker',
      'Använd <code>@ViewChild</code> och <code>@ContentChildren</code> i ny kod',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'queries',
      title: 'Vad hittar queryn?',
      instructions:
        'Två scenarier visar innehåll som projiceras in i <code>QueryBox</code>, en komponent ' +
        'med fyra riktiga content-queries. Förutsäg vad varje query ger. Ditt svar jämförs med ' +
        'vad Angular faktiskt hittade, och du får en förklaring. Övningen är klar när alla fyra ' +
        'frågor har fått rätt svar.',
      component: () => import('./query-labb/query-lab').then((m) => m.QueryLab),
      hints: [
        '<code>contentChildren</code> söker bara bland direkta barn, om du inte anger ' +
          '<code>{ descendants: true }</code>.',
        '<code>contentChild</code> har motsatt standardvärde: den söker i alla ättlingar.',
        'En query utan <code>.required</code> ger <code>undefined</code> när inget hittas.',
      ],
      solution: [
        {
          name: 'losning.txt',
          language: 'bash',
          code: `# Scenario 1: A är direkt barn, B ligger i en div.
# contentChildren(QueryItem)                          -> [A]
# contentChildren(QueryItem, { descendants: true })  -> [A, B]
# Scenario 2: C ligger i en div.
# contentChild(QueryItem)                             -> C
# contentChild(QueryItem, { descendants: false })     -> undefined`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'skapas',
        type: 'single',
        prompt:
          'En panel har <code>@if (open()) { &lt;ng-content /&gt; }</code> och är stängd. ' +
          'Skapas <code>&lt;app-heavy&gt;</code> som projiceras in?',
        options: [
          { id: 'a', text: 'Ja, föräldern skapar innehållet oavsett' },
          { id: 'b', text: 'Nej, först när panelen öppnas' },
          { id: 'c', text: 'Ja, men den förstörs när panelen stängs' },
        ],
        correct: ['a'],
        explanation:
          'Projicerat innehåll ägs av föräldern och skapas alltid. Det lever kvar tills ' +
          'föräldern tar bort det.',
      },
      {
        id: 'fanga-resten',
        type: 'single',
        prompt: 'Var hamnar <code>&lt;p&gt;Text&lt;/p&gt;</code>?',
        code: `<!-- Komponentens mall -->
<ng-content select="h2" />
<hr />
<ng-content />

<!-- Användning -->
<app-box><p>Text</p><h2>Rubrik</h2></app-box>`,
        codeLanguage: 'html',
        options: [
          { id: 'a', text: 'Efter <code>&lt;hr&gt;</code>' },
          { id: 'b', text: 'Före rubriken, i den ordning det skrevs' },
          { id: 'c', text: 'Ingenstans, den matchar ingen väljare' },
        ],
        correct: ['a'],
        explanation:
          'Komponentens mall bestämmer ordningen. <code>&lt;h2&gt;</code> går till den första ' +
          'platsen, allt annat till platsen utan <code>select</code>.',
      },
      {
        id: 'view-content',
        type: 'single',
        prompt:
          'En dialogkomponent vill hitta knapparna som användaren lagt mellan ' +
          '<code>&lt;app-dialog&gt;</code> och <code>&lt;/app-dialog&gt;</code>. Vilken query?',
        options: [
          { id: 'a', text: '<code>contentChildren()</code>' },
          { id: 'b', text: '<code>viewChildren()</code>' },
          { id: 'c', text: '<code>document.querySelectorAll()</code>' },
        ],
        correct: ['a'],
        explanation:
          'Det som läggs mellan taggarna är komponentens innehåll. Dess egen mall är dess vy.',
      },
      {
        id: 'saknas',
        type: 'single',
        prompt:
          'Elementet ligger i ett <code>@if</code> som är falskt. Vad ger ' +
          '<code>viewChild(Chart)()</code>?',
        options: [
          { id: 'a', text: '<code>undefined</code>' },
          { id: 'b', text: 'Ett fel' },
          { id: 'c', text: 'Den senast hittade instansen' },
        ],
        correct: ['a'],
        explanation:
          'Queries hålls uppdaterade och blir <code>undefined</code> när elementet försvinner. ' +
          'Bara <code>viewChild.required</code> ger ett fel.',
      },
      {
        id: 'locators',
        type: 'multiple',
        prompt: 'Vad kan du söka efter med <code>viewChild()</code>?',
        options: [
          { id: 'a', text: 'En komponent eller ett direktiv, till exempel <code>Chart</code>' },
          { id: 'b', text: "En mallreferens, till exempel <code>'search'</code>" },
          { id: 'c', text: 'En <code>InjectionToken</code>' },
          { id: 'd', text: "En CSS-väljare, till exempel <code>'.title'</code>" },
        ],
        correct: ['a', 'b', 'c'],
        explanation:
          'Komponenter, direktiv, mallreferenser och providertokens fungerar. CSS-väljare stöds ' +
          'inte.',
      },
      {
        id: 'descendants',
        type: 'single',
        prompt:
          'Flikarna ligger i en <code>&lt;div&gt;</code> inuti <code>&lt;app-tabs&gt;</code>. ' +
          'Vad ger <code>contentChildren(Tab)()</code>?',
        options: [
          { id: 'a', text: 'En tom array' },
          { id: 'b', text: 'Alla flikar' },
          { id: 'c', text: 'Ett fel om att flikarna saknas' },
        ],
        correct: ['a'],
        explanation:
          '<code>contentChildren</code> söker bara bland direkta barn som standard. Ange ' +
          '<code>{ descendants: true }</code> för att söka djupare.',
      },
    ],
  },
  summary: [
    '<code>&lt;ng-content&gt;</code> projicerar innehåll; <code>select</code> väljer plats och ' +
      'text inuti är reservinnehåll.',
    'Projicerat innehåll ägs och skapas av föräldern, även när det inte visas. Använd en ' +
      '<code>&lt;ng-template&gt;</code> för lat innehåll.',
    'View-queries söker i komponentens mall, content-queries i innehållet den fått.',
    'Queries är signaler som blir <code>undefined</code> eller tomma när elementen saknas, ' +
      'utom med <code>.required</code>.',
    '<code>contentChildren</code> ser bara direkta barn utan <code>descendants: true</code>.',
  ],
  readMore: [
    {
      title: 'Content projection with ng-content',
      url: 'https://angular.dev/guide/components/content-projection',
      source: 'guide',
      description: 'Platser, reservinnehåll, ngProjectAs och vem som äger innehållet.',
    },
    {
      title: 'Referencing component children with queries',
      url: 'https://angular.dev/guide/components/queries',
      source: 'guide',
      description: 'viewChild, contentChild, read och descendants.',
    },
    {
      title: 'Create template fragments with ng-template',
      url: 'https://angular.dev/guide/templates/ng-template',
      source: 'guide',
    },
    {
      title: 'contentChildren',
      url: 'https://angular.dev/api/core/contentChildren',
      source: 'api',
    },
  ],
};
