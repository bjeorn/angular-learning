import { Lesson } from '../../../../../core/models/lesson.model';

/** Andra lektionen om Angular Material: knappar, formulärfält och dialoger i v22. */
export const lesson: Lesson = {
  id: 'komponenter-i-praktiken',
  title: 'Knappar, formulärfält och dialoger',
  intro:
    'Material har ändrat flera API:er de senaste versionerna. Knappar väljer utseende med ett ' +
    'attribut, formulärfält fungerar med Signal Forms och dialoger kan få inputs och outputs ' +
    'som vilken komponent som helst. Lektionen visar hur de används i Angular 22 och vad som ' +
    'har ersatt de gamla sätten.',
  objectives: [
    'Välja rätt knapp och utseende med matButton och matIconButton',
    'Visa förlopp i en knapp med showProgress',
    'Koppla mat-form-field till Signal Forms med [formField] och visa fel',
    'Öppna en dialog med bindings och ta emot resultatet',
  ],
  walkthrough: [
    {
      kind: 'code',
      title: 'Knappar i v22',
      description:
        'Utseendet är värdet på <code>matButton</code>. De gamla direktiven ' +
        '<code>mat-raised-button</code>, <code>mat-flat-button</code> och ' +
        '<code>mat-stroked-button</code> fungerar fortfarande, men ny kod skriver ' +
        '<code>matButton="filled"</code> och så vidare.',
      files: [
        {
          name: 'knappar.html',
          language: 'html',
          code: `<button matButton="filled" type="submit">Spara</button>
<button matButton="tonal">Förhandsgranska</button>
<button matButton="outlined">Exportera</button>
<button matButton>Avbryt</button>

<button matIconButton aria-label="Ta bort uppgiften">
  <mat-icon>delete</mat-icon>
</button>

<a matButton routerLink="/v22/kapitel/material">Till kapitlet</a>

<button matButton="filled" [showProgress]="sparar()" (click)="spara()">
  Spara
  <mat-progress-spinner progressIndicator mode="indeterminate" diameter="20" tabindex="" aria-label="Sparar" />
</button>`,
        },
      ],
      notes: [
        {
          lines: '1-4',
          text:
            'Fylld (<code>filled</code>) för huvudhandlingen, ' +
            '<dfn title="tonad knapp">tonad</dfn> (<code>tonal</code>) och ' +
            '<dfn title="konturerad knapp">konturerad</dfn> (<code>outlined</code>) för viktiga ' +
            'men sekundära, textknapp för det minst viktiga. Det finns också ' +
            '<code>elevated</code>.',
        },
        {
          lines: '6-8',
          text:
            '<code>mat-icon</code> är dold för <dfn>skärmläsare</dfn> som standard. Knappen har alltså ingen ' +
            'text och behöver ett namn med <code>aria-label</code>.',
        },
        {
          lines: '10',
          text:
            'Navigering är en länk, <code>&lt;a&gt;</code>. Handlingar på sidan är ' +
            '<code>&lt;button&gt;</code>.',
        },
        {
          lines: '12-15',
          text:
            '<code>showProgress</code> kom i Material 22. Elementet med ' +
            '<code>progressIndicator</code> visas över knappens text medan värdet är ' +
            '<code>true</code>. <code>tabindex=""</code> håller snurran utanför tabbordningen ' +
            'och <code>aria-label</code> ger den ett namn för skärmläsare.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'color="primary" gäller bara M2',
      text:
        'Attributet <code>color</code> på knappar och andra komponenter fungerar bara med ' +
        'M2-teman. I M3 är knappen redan primär, och en annan färg ger du ett område med ' +
        '<code>mat.theme()</code> eller komponentens <code>overrides</code>.',
    },
    {
      kind: 'code',
      title: 'Formulärfält med Signal Forms',
      description:
        '<code>matInput</code> fungerar med <code>[formField]</code> från Signal Forms, precis ' +
        'som med reactive forms. Fältet visar fel när det är <dfn title="rörd">rört</dfn> och ogiltigt, eller efter ' +
        'att formuläret skickats.',
      files: [
        {
          name: 'profil.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-profil',
  imports: [FormField, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './profil.html',
})
export class Profil {
  private readonly modell = signal({ namn: '', epost: '' });

  protected readonly profil = form(this.modell, (p) => {
    required(p.namn, { message: 'Ange ditt namn' });
    required(p.epost, { message: 'Ange en e-postadress' });
    email(p.epost, { message: 'Det ser inte ut som en e-postadress' });
  });
}`,
        },
        {
          name: 'profil.html',
          language: 'html',
          code: `<mat-form-field>
  <mat-label>Namn</mat-label>
  <input matInput [formField]="profil.namn" autocomplete="name" />
  @for (fel of profil.namn().errors(); track fel.kind) {
    <mat-error>{{ fel.message }}</mat-error>
  }
</mat-form-field>

<mat-form-field appearance="outline">
  <mat-label>E-post</mat-label>
  <input matInput type="email" [formField]="profil.epost" autocomplete="email" />
  <mat-hint>Vi skickar bara kvitton hit.</mat-hint>
  @for (fel of profil.epost().errors(); track fel.kind) {
    <mat-error>{{ fel.message }}</mat-error>
  }
</mat-form-field>`,
        },
      ],
      notes: [
        {
          lines: '3',
          text:
            '<code>FormField</code> från <code>@angular/forms/signals</code> och ' +
            '<code>MatInputModule</code>. Inget <code>ReactiveFormsModule</code> behövs.',
        },
        {
          file: 'profil.html',
          lines: '2',
          text:
            '<code>mat-label</code> kopplas till fältet automatiskt och blir dess ' +
            '<dfn title="tillgängligt namn">tillgängliga namn</dfn>.',
        },
        {
          file: 'profil.html',
          lines: '3',
          text:
            '<code>[formField]</code> sätter värde, <code>required</code>, ' +
            '<code>disabled</code> och felstatus. Fältet blir rött när det är ogiltigt och rört.',
        },
        {
          file: 'profil.html',
          lines: '4-6',
          text:
            'Fältet visar inga felmeddelanden själv. Du väljer vilka, och ' +
            '<code>mat-error</code> visas bara när fältet är i felstatus. Det kopplas också ' +
            'till fältet med <code>aria-describedby</code>.',
        },
        {
          file: 'profil.html',
          lines: '12',
          text:
            '<dfn title="hjälptext">Hjälptexten</dfn> (<code>mat-hint</code>) och felet delar ' +
            'plats. Hjälptexten döljs när ett fel visas.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'När felen ska visas',
      paragraphs: [
        'Standarden är att fel visas när fältet är rört eller formuläret har skickats. Vill du ' +
          'ändra det skriver du en <code>ErrorStateMatcher</code>. För Signal Forms ' +
          'implementerar den <code>isSignalErrorState(field)</code>, och ' +
          '<code>isErrorState()</code> kan returnera <code>false</code>.',
        '<code>ShowOnDirtyErrorStateMatcher</code> visar fel så fort värdet har ändrats. Den ' +
          'kan anges för hela appen som provider för <code>ErrorStateMatcher</code>.',
      ],
    },
    {
      kind: 'code',
      title: 'Dialoger med bindings',
      description:
        'Sedan Material 22 tar <code>open()</code> emot <code>bindings</code>, samma API som ' +
        'när du skapar komponenter dynamiskt. Dialogen får vanliga inputs och outputs i ' +
        'stället för <code>MAT_DIALOG_DATA</code>.',
      files: [
        {
          name: 'bekrafta.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-bekrafta',
  imports: [MatDialogModule, MatButtonModule],
  template: \`
    <h2 mat-dialog-title>{{ rubrik() }}</h2>
    <mat-dialog-content>{{ text() }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton [mat-dialog-close]="false">Avbryt</button>
      <button matButton="filled" [mat-dialog-close]="true">Ta bort</button>
    </mat-dialog-actions>
  \`,
})
export class Bekrafta {
  readonly rubrik = input.required<string>();
  readonly text = input('');
}`,
        },
        {
          name: 'uppgift.ts',
          language: 'typescript',
          code: `export class Uppgift {
  private readonly dialog = inject(MatDialog);
  private readonly api = inject(UppgiftApi);
  readonly uppgift = input.required<UppgiftData>();

  taBort(): void {
    const ref = this.dialog.open<Bekrafta, unknown, boolean>(Bekrafta, {
      bindings: [
        inputBinding('rubrik', () => \`Ta bort "\${this.uppgift().titel}"?\`),
        inputBinding('text', () => 'Det går inte att ångra.'),
      ],
      width: '400px',
    });

    ref.afterClosed().subscribe((ja) => {
      if (ja) this.api.taBort(this.uppgift().id);
    });
  }
}`,
        },
      ],
      notes: [
        {
          lines: '5',
          text:
            '<code>mat-dialog-title</code> ger dialogen dess tillgängliga namn. Utan rubrik ' +
            'behövs <code>ariaLabel</code> i konfigurationen.',
        },
        {
          lines: '8-9',
          text:
            '<code>mat-dialog-close</code> stänger dialogen och skickar värdet som resultat. ' +
            'Avbryt ger <code>false</code>. Ett <code>mat-dialog-close</code> utan bindning ' +
            'ger tom sträng, inte <code>undefined</code>. Escape och klick utanför ger ' +
            '<code>undefined</code>.',
        },
        {
          lines: '14-15',
          text: 'Vanliga signal-inputs. Dialogen kan också användas som en vanlig komponent.',
        },
        {
          file: 'uppgift.ts',
          lines: '7',
          text:
            'Typparametrarna är komponent, data och resultat. Då får ' +
            '<code>afterClosed()</code> typen <code>boolean | undefined</code>.',
        },
        {
          file: 'uppgift.ts',
          lines: '9-10',
          text:
            '<code>inputBinding()</code> från <code>@angular/core</code> tar en funktion eller ' +
            'signal. Ändras signalen medan dialogen är öppen uppdateras den. ' +
            '<code>outputBinding()</code> lyssnar på en output på samma sätt.',
        },
        {
          file: 'uppgift.ts',
          lines: '15-17',
          text:
            'Resultatet kommer när dialogen har stängts. Fokus går automatiskt tillbaka till ' +
            'knappen som öppnade den.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Snackbar för korta besked',
      text:
        "<code>inject(MatSnackBar).open('Uppgiften är borttagen', 'Ångra')</code> visar ett " +
        'besked som läses upp av skärmläsare utan att fokus flyttas. Sätt ingen ' +
        '<code>duration</code> när det finns en knapp: den som använder skärmläsare måste ' +
        'hinna dit. Erbjud också samma handling på ett annat sätt.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Gamla knappdirektiv',
      description:
        'Kod från äldre versioner använder <code>mat-raised-button</code> och ' +
        '<code>color</code>. <dfn title="väljare">Väljarna</dfn> finns kvar, men <code>color</code> gör inget i M3 och ' +
        'utseendet heter nu något annat.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<button mat-raised-button color="primary">Spara</button>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<button matButton="filled">Spara</button>`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Ikonknapp utan namn',
      description:
        '<code>mat-icon</code> har <code>aria-hidden="true"</code> som standard, så knappen ' +
        'har inget namn alls. En skärmläsare säger bara "knapp".',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<button matIconButton (click)="taBort()">
  <mat-icon>delete</mat-icon>
</button>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<button matIconButton aria-label="Ta bort uppgiften" (click)="taBort()">
  <mat-icon>delete</mat-icon>
</button>`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Felmeddelanden utanför mat-form-field',
      description:
        'Ett <code>mat-error</code> utanför fältet kopplas inte till det, visas alltid och ' +
        'läses inte upp när fältet får fokus.',
      files: [
        {
          name: 'fel.html',
          language: 'html',
          code: `<mat-form-field>
  <mat-label>E-post</mat-label>
  <input matInput [formField]="profil.epost" />
</mat-form-field>
<mat-error>Ange en e-postadress</mat-error>`,
        },
        {
          name: 'ratt.html',
          language: 'html',
          code: `<mat-form-field>
  <mat-label>E-post</mat-label>
  <input matInput [formField]="profil.epost" />
  @for (fel of profil.epost().errors(); track fel.kind) {
    <mat-error>{{ fel.message }}</mat-error>
  }
</mat-form-field>`,
        },
      ],
    },
  ],
  bestPractice: {
    do: [
      'Välj knappens utseende efter hur viktig handlingen är, med en fylld knapp per vy.',
      'Ge ikonknappar <code>aria-label</code>. Ikonen i dem är redan dold för skärmläsare.',
      'Lägg <code>mat-label</code> och <code>mat-error</code> inuti <code>mat-form-field</code>.',
      'Skicka data till dialoger med <code>bindings</code> och typa resultatet.',
      'Visa förlopp med <code>showProgress</code> i stället för att byta knappens text.',
    ],
    dont: [
      'Använda <code>mat-raised-button</code>, <code>mat-flat-button</code> eller ' +
        '<code>color</code> i M3.',
      'Använda <code>&lt;button&gt;</code> för navigering eller <code>&lt;a&gt;</code> för ' +
        'handlingar.',
      'Stänga av Escape i dialoger med <code>disableClose</code> utan starkt skäl.',
      'Ge en snackbar med knapp en <code>duration</code>.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'valj-knappar',
      title: 'Välj knapparnas utseende',
      instructions:
        'Formuläret har fyra knappar, och alla är fyllda. Välj ett utseende för varje knapp så ' +
        'att det följer hur viktig handlingen är. Förhandsvisningen använder riktiga ' +
        'Material-knappar, och koden under tabellen visar vad du skulle skriva.',
      component: () =>
        import('./knappvariant-labb/button-variant-lab').then((m) => m.ButtonVariantLab),
      hints: [
        'Vad är formuläret till för? Den handlingen får den enda fyllda knappen.',
        'Avbryt behövs, men ska synas minst.',
        'Det finns två utseenden för viktiga men sekundära handlingar. Båda fungerar.',
      ],
      solution: [
        {
          name: 'inlagg.html',
          language: 'html',
          code: `<div class="actions">
  <button matButton>Avbryt</button>
  <button matButton="tonal">Förhandsgranska</button>
  <button matButton="outlined">Spara utkast</button>
  <button matButton="filled">Publicera</button>
</div>`,
        },
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'utseende',
        type: 'single',
        prompt: 'Hur skriver du en fylld knapp i Material 22?',
        options: [
          { id: 'a', text: '<code>&lt;button mat-flat-button&gt;</code>' },
          { id: 'b', text: '<code>&lt;button matButton="filled"&gt;</code>' },
          { id: 'c', text: '<code>&lt;button matButton color="primary"&gt;</code>' },
        ],
        correct: ['b'],
        explanation: 'Utseendet är värdet på <code>matButton</code>. Utan värde blir det text.',
      },
      {
        id: 'ikon',
        type: 'single',
        prompt:
          'Vad läser en skärmläsare för en ikonknapp med bara <code>&lt;mat-icon&gt;delete&lt;/mat-icon&gt;</code>?',
        options: [
          { id: 'a', text: 'Bara att det är en knapp, utan namn' },
          { id: 'b', text: '"delete", ikonens ligatur' },
          { id: 'c', text: 'Ikonens beskrivning från Material Symbols' },
        ],
        correct: ['a'],
        explanation:
          '<code>mat-icon</code> har <code>aria-hidden="true"</code> som standard, så ' +
          'knappen saknar namn. Ge den <code>aria-label</code>.',
      },
      {
        id: 'fel',
        type: 'single',
        prompt: 'När visas <code>mat-error</code> som standard?',
        options: [
          { id: 'a', text: 'Så fort fältet är ogiltigt' },
          { id: 'b', text: 'När fältet är ogiltigt och rört, eller formuläret har skickats' },
          { id: 'c', text: 'Bara när formuläret har skickats' },
        ],
        correct: ['b'],
        explanation:
          'Det kan ändras med en <code>ErrorStateMatcher</code>, för Signal Forms med ' +
          '<code>isSignalErrorState()</code>.',
      },
      {
        id: 'bindings',
        type: 'single',
        prompt: 'Vad ger <code>bindings</code> i <code>dialog.open()</code>?',
        options: [
          { id: 'a', text: 'Dialogkomponenten får inputs och outputs som en vanlig komponent' },
          { id: 'b', text: 'Data via <code>MAT_DIALOG_DATA</code>' },
          { id: 'c', text: 'Tangentbordsgenvägar till dialogen' },
        ],
        correct: ['a'],
        explanation:
          '<code>inputBinding()</code> och <code>outputBinding()</code> kopplar inputs och ' +
          'outputs. En signal i <code>inputBinding()</code> uppdaterar dialogen när den ändras.',
      },
      {
        id: 'resultat',
        type: 'single',
        prompt:
          'Användaren trycker Escape i bekräftelsedialogen. Vad ger <code>afterClosed()</code>?',
        options: [
          { id: 'a', text: '<code>false</code>' },
          { id: 'b', text: '<code>undefined</code>' },
          { id: 'c', text: 'Inget, dialogen stängs inte' },
        ],
        correct: ['b'],
        explanation:
          'Escape och klick utanför stänger utan resultat. Kontrollera därför att resultatet ' +
          'är <code>true</code>, inte bara att det inte är <code>false</code>.',
      },
    ],
  },
  summary: [
    'Knappens utseende är värdet på <code>matButton</code>: <code>filled</code>, ' +
      '<code>tonal</code>, <code>outlined</code>, <code>elevated</code> eller <code>text</code>.',
    '<code>showProgress</code> visar förlopp i knappen sedan Material 22.',
    '<code>matInput</code> fungerar med <code>[formField]</code>. Felen visas med ' +
      '<code>mat-error</code> inuti fältet.',
    'Dialoger får inputs och outputs via <code>bindings</code> och ger ett typat resultat.',
  ],
  readMore: [
    {
      title: 'Button',
      url: 'https://material.angular.dev/components/button/overview',
      source: 'material',
      description: 'Varianter, utseenden, progressIndicator och tillgänglighet.',
    },
    {
      title: 'Form field',
      url: 'https://material.angular.dev/components/form-field/overview',
      source: 'material',
      description: 'Etiketter, hjälptext, fel och Signal Forms.',
    },
    {
      title: 'Dialog',
      url: 'https://material.angular.dev/components/dialog/overview',
      source: 'material',
    },
  ],
};
