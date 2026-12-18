import { Lesson } from '../../../../../core/models/lesson.model';

/** Tredje lektionen om HTTP: spara data, hantera fel och optimistiska uppdateringar. */
export const lesson: Lesson = {
  id: 'spara-och-fel',
  title: 'Spara data, fel och optimistiska uppdateringar',
  intro:
    'Att läsa data sköter resurserna. Att spara är ett annat problem: det ska hända när ' +
    'användaren klickar, en gång, och listan på skärmen ska stämma efteråt. Lektionen visar ' +
    'hur du sparar med <code>HttpClient</code>, uppdaterar en resurs efteråt, visar fel och ' +
    'gör ändringen som en <dfn>optimistisk uppdatering</dfn> när väntan syns för mycket.',
  objectives: [
    'Spara, ändra och ta bort data med HttpClient från en komponent',
    'Uppdatera en resurs efter en ändring med reload(), set() eller update()',
    'Göra en optimistisk uppdatering och rulla tillbaka vid fel',
    'Visa fel från HttpErrorResponse så att användaren förstår vad som hände',
  ],
  walkthrough: [
    {
      kind: 'explanation',
      title: 'Läsa med resurser, ändra med HttpClient',
      paragraphs: [
        'En ändring startas av användaren, inte av en signal. Därför anropar du ' +
          '<code>HttpClient</code> direkt, i en metod som körs av klicket. ' +
          '<code>firstValueFrom()</code> gör om anropet till ett <code>Promise</code>, så att ' +
          'du kan använda <code>async</code> och <code>try</code>/<code>catch</code>.',
        'När servern har sparat stämmer inte resursen längre. Du har tre sätt att rätta det: ' +
          '<code>reload()</code> hämtar om allt, <code>set()</code> eller <code>update()</code> ' +
          'ändrar värdet lokalt utan ett nytt anrop. Ett lokalt värde ger status ' +
          '<code>local</code>.',
        '<code>update()</code> läser <code>value()</code>, så det kastar om resursen har ' +
          'status <code>error</code>, även med <code>defaultValue</code>. Ett ' +
          '<code>set()</code> eller <code>update()</code> medan resursen laddar avbryter ' +
          'dessutom hämtningen. Visa därför listan, och knapparna som ändrar den, bara när ' +
          '<code>hasValue()</code> är sant och inget laddas.',
      ],
    },
    {
      kind: 'code',
      title: 'Exempel: lägga till och ta bort uppgifter',
      files: [
        {
          name: 'uppgifter.ts',
          language: 'typescript',
          code: `@Component({
  selector: 'app-uppgifter',
  templateUrl: './uppgifter.html',
})
export class Uppgifter {
  private readonly http = inject(HttpClient);

  protected readonly lista = httpResource<Uppgift[]>(() => '/api/uppgifter', {
    defaultValue: [],
  });
  protected readonly sparar = signal(false);
  protected readonly fel = signal<string | null>(null);

  async laggTill(titel: string): Promise<void> {
    this.sparar.set(true);
    this.fel.set(null);
    try {
      const ny = await firstValueFrom(
        this.http.post<Uppgift>('/api/uppgifter', { titel, klar: false }),
      );
      this.lista.update((l) => [...l, ny]);
    } catch (e) {
      this.fel.set(felText(e));
    } finally {
      this.sparar.set(false);
    }
  }

  async taBort(id: number): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(\`/api/uppgifter/\${id}\`));
      this.lista.reload();
    } catch (e) {
      this.fel.set(felText(e));
    }
  }
}`,
        },
        {
          name: 'uppgifter.html',
          language: 'html',
          code: `<form (submit)="$event.preventDefault(); laggTill(titel.value); titel.value = ''">
  <input #titel aria-label="Ny uppgift" />
  <button matButton="filled" [disabled]="sparar()">Lägg till</button>
</form>

@if (fel(); as text) {
  <p role="alert">{{ text }}</p>
}`,
        },
      ],
      notes: [
        {
          lines: '8-10',
          text:
            'Listan läses med en resurs. <code>defaultValue</code> ger en tom lista medan den ' +
            'första hämtningen pågår.',
        },
        {
          lines: '15',
          text: 'Spärra knappen medan anropet pågår. Annars kan ett dubbelklick skapa två uppgifter.',
        },
        {
          lines: '18-20',
          text:
            '<code>firstValueFrom()</code> prenumererar, väntar på svaret och kastar om ' +
            'anropet misslyckas. Utan prenumeration skickas inget alls.',
        },
        {
          lines: '21',
          text:
            'Servern svarar med den sparade uppgiften, med id. Lägg in den lokalt i stället ' +
            'för att hämta hela listan igen. Status blir <code>local</code>.',
        },
        {
          lines: '32',
          text:
            '<code>reload()</code> hämtar listan igen. Status blir <code>reloading</code> och ' +
            'den gamla listan syns tills den nya kommer.',
        },
      ],
    },
    {
      kind: 'explanation',
      title: 'reload() eller update()?',
      paragraphs: [
        '<code>reload()</code> är enklast och ger alltid det servern har, även ändringar som ' +
          'andra har gjort. Det kostar ett anrop till och en kort stund med gammal data.',
        '<code>update()</code> är snabbast, men bara rätt om du vet exakt vad servern gjorde. ' +
          'Använd svaret från servern, som den nya uppgiften med sitt id, hellre än det du ' +
          'skickade.',
        'Ändras resursens <code>params</code> senare hämtas den på nytt som vanligt, och det ' +
          'lokala värdet ersätts.',
      ],
    },
    {
      kind: 'code',
      title: 'Optimistisk uppdatering med återställning',
      description:
        'Visa ändringen direkt och skicka den i bakgrunden. Svarar servern med fel ställer du ' +
        'tillbaka. Det passar små ändringar som nästan alltid lyckas, som att bocka av en uppgift.',
      files: [
        {
          name: 'uppgifter.ts',
          language: 'typescript',
          code: `async vaxla(uppgift: Uppgift): Promise<void> {
  const klar = !uppgift.klar;
  this.satt(uppgift.id, klar);
  try {
    await firstValueFrom(this.http.patch(\`/api/uppgifter/\${uppgift.id}\`, { klar }));
  } catch (e) {
    this.satt(uppgift.id, !klar);
    this.fel.set(\`Kunde inte spara "\${uppgift.titel}". \${felText(e)}\`);
  }
}

private satt(id: number, klar: boolean): void {
  this.lista.update((l) => l.map((u) => (u.id === id ? { ...u, klar } : u)));
}`,
        },
      ],
      notes: [
        {
          lines: '3',
          text: 'Användaren ser bocken direkt. Resursens status blir <code>local</code>.',
        },
        {
          lines: '6-8',
          text:
            'Vid fel ställs bara den här uppgiften tillbaka, och användaren får veta varför. ' +
            'En tyst återställning ser ut som ett fel i appen.',
        },
        {
          lines: '12-14',
          text:
            'Ändra en uppgift i taget i stället för att spara och återställa hela listan. Då ' +
            'skrivs inte andra ändringar som pågår samtidigt över.',
        },
      ],
    },
    {
      kind: 'code',
      title: 'Felmeddelanden från HttpErrorResponse',
      description:
        'Alla fel från <code>HttpClient</code> kommer som <code>HttpErrorResponse</code>. ' +
        '<code>status</code> säger vad som gick fel: <code>0</code> för nätverksfel och ' +
        '<dfn>tidsgräns</dfn>, annars statuskoden från servern.',
      files: [
        {
          name: 'fel-text.ts',
          language: 'typescript',
          code: `export function felText(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) return 'Något gick fel.';
  switch (e.status) {
    case 0:
      return 'Ingen kontakt med servern. Kontrollera nätverket.';
    case 401:
    case 403:
      return 'Du har inte behörighet att göra det här.';
    case 404:
      return 'Det finns inte längre. Någon kan ha tagit bort det.';
    case 409:
      return 'Någon annan har ändrat det samtidigt. Ladda om och försök igen.';
    default:
      return e.status >= 500 ? 'Servern har problem just nu.' : 'Anropet godtogs inte.';
  }
}`,
        },
        {
          name: 'produkt.html',
          language: 'html',
          code: `@if (produkt.error(); as fel) {
  <p role="alert">{{ felText(fel) }}</p>
  <button matButton (click)="produkt.reload()">Försök igen</button>
} @else if (produkt.hasValue()) {
  <h1>{{ produkt.value().namn }}</h1>
}`,
        },
      ],
      notes: [
        {
          lines: '2',
          text:
            'Ett fel kan också komma från din egen kod, till exempel i ett <code>then</code>. ' +
            'Kontrollera typen innan du läser <code>status</code>.',
        },
        {
          lines: '4-5',
          text:
            'Status <code>0</code> betyder att inget svar kom: nätverket, CORS eller en ' +
            'tidsgräns som löpte ut.',
        },
        {
          file: 'produkt.html',
          lines: '1-3',
          text:
            'För en resurs ligger felet i <code>error()</code>. Från <code>httpResource()</code> ' +
            'är det en <code>HttpErrorResponse</code>, så samma funktion fungerar. ' +
            '<code>reload()</code> försöker igen med samma parametrar. Mallen når funktionen via ' +
            '<code>protected readonly felText = felText;</code> i komponenten.',
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'info',
      title: 'Validera i formuläret, rätta på servern',
      text:
        'Fel som hör till ett fält, som att e-postadressen redan används, visar du vid fältet. ' +
        'Signal Forms gör det med <code>submit()</code> och fel som returneras från ' +
        'skicka-funktionen, som i formulärkapitlet. Den här lektionens felmeddelanden gäller ' +
        'resten: nätverk, behörighet och serverfel.',
    },
  ],
  pitfalls: [
    {
      kind: 'code',
      title: 'Återställa hela listan efter ett fel',
      description:
        'Om två ändringar pågår samtidigt och den första misslyckas, tar en återställning av ' +
        'hela listan bort även den andra, som lyckades.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `const tidigare = this.lista.value();
this.lista.update((l) => l.map((u) => (u.id === id ? { ...u, klar } : u)));
try {
  await firstValueFrom(this.http.patch(url, { klar }));
} catch {
  this.lista.set(tidigare); // skriver över andra ändringar
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `this.satt(id, klar);
try {
  await firstValueFrom(this.http.patch(url, { klar }));
} catch {
  this.satt(id, !klar); // bara den här uppgiften
}`,
        },
      ],
    },
    {
      kind: 'code',
      title: 'Glömma att prenumerera',
      description:
        'Ett anrop från <code>HttpClient</code> skickas först när någon prenumererar. Koden ' +
        'ser ut att spara men gör ingenting.',
      files: [
        {
          name: 'fel.ts',
          language: 'typescript',
          code: `taBort(id: number): void {
  this.http.delete(\`/api/uppgifter/\${id}\`); // skickas aldrig
  this.lista.reload();
}`,
        },
        {
          name: 'ratt.ts',
          language: 'typescript',
          code: `async taBort(id: number): Promise<void> {
  await firstValueFrom(this.http.delete(\`/api/uppgifter/\${id}\`));
  this.lista.reload();
}`,
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Optimistiskt där det inte passar',
      text:
        'En betalning eller en beställning ska inte se klar ut innan servern har svarat. ' +
        'Använd optimistiska uppdateringar för små ändringar som är lätta att ångra, och ' +
        'visa att det sparas för det som kostar något.',
    },
  ],
  bestPractice: {
    do: [
      'Spara med <code>HttpClient</code> i en metod som körs av användarens handling.',
      'Spärra knappen medan anropet pågår.',
      'Uppdatera resursen med svaret från servern, eller med <code>reload()</code>.',
      'Rulla tillbaka bara det som misslyckades, och säg det till användaren.',
      'Översätt <code>HttpErrorResponse</code> till text som användaren förstår.',
    ],
    dont: [
      'Spara med en resurs eller i en <code>effect()</code>.',
      'Visa råa felobjekt eller statuskoder för användaren.',
      'Använda optimistiska uppdateringar för betalningar och annat som inte går att ångra.',
      'Återställa hela listan när en enda ändring misslyckas.',
    ],
  },
  exercises: [
    {
      kind: 'exercise',
      id: 'rulla-tillbaka',
      title: 'Rulla tillbaka en optimistisk ändring',
      instructions:
        'Listan läses med <code>resource()</code> från en låtsad server som tar 0,8 sekunder ' +
        'på sig att spara. Bocka av en uppgift med båda strategierna och se hur status ändras. ' +
        'Slå sedan på serverfel och gör en optimistisk ändring som rullas tillbaka.',
      component: () => import('./optimistisk-labb/optimistic-lab').then((m) => m.OptimisticLab),
      hints: [
        'Med Vänta på servern blir status <code>reloading</code> efter att ändringen sparats.',
        'Med Optimistiskt blir status <code>local</code> direkt.',
      ],
    },
  ],
  quiz: {
    id: 'quiz',
    questions: [
      {
        id: 'varfor-httpclient',
        type: 'single',
        prompt: 'Varför sparar du med <code>HttpClient</code> i stället för med en resurs?',
        options: [
          {
            id: 'a',
            text: 'En resurs skickar när signaler ändras och kan avbryta, ett klick ska skicka en gång',
          },
          { id: 'b', text: 'Resurser kan bara skicka GET' },
          { id: 'c', text: 'HttpClient är snabbare' },
        ],
        correct: ['a'],
        explanation:
          'Resurser är byggda för att läsa: de startar när parametrarna ändras och avbryter ' +
          'förra anropet. En ändring ska skickas precis en gång, när användaren ber om det.',
      },
      {
        id: 'local',
        type: 'single',
        prompt: 'Vilken status får en resurs efter <code>update()</code>?',
        options: [
          { id: 'a', text: '<code>resolved</code>' },
          { id: 'b', text: '<code>local</code>' },
          { id: 'c', text: '<code>reloading</code>' },
        ],
        correct: ['b'],
        explanation:
          'Ett värde som satts med <code>set()</code> eller <code>update()</code> ger ' +
          'status <code>local</code>.',
      },
      {
        id: 'status-0',
        type: 'single',
        prompt: 'Vad betyder <code>status</code> 0 i en <code>HttpErrorResponse</code>?',
        options: [
          { id: 'a', text: 'Servern svarade utan innehåll' },
          { id: 'b', text: 'Inget svar kom, till exempel nätverksfel, CORS eller tidsgräns' },
          { id: 'c', text: 'Anropet lyckades' },
        ],
        correct: ['b'],
        explanation:
          'Nätverksfel, anrop som blockeras av CORS och tidsgränser har status 0. Fel från ' +
          'servern har serverns statuskod.',
      },
      {
        id: 'rulla',
        type: 'single',
        prompt: 'Två optimistiska ändringar pågår och den första misslyckas. Vad ska du göra?',
        options: [
          { id: 'a', text: 'Återställa listan som den var före den första ändringen' },
          { id: 'b', text: 'Ställa tillbaka bara den ändring som misslyckades' },
          { id: 'c', text: 'Ingenting, nästa reload rättar det' },
        ],
        correct: ['b'],
        explanation:
          'Att återställa hela listan tar bort den andra ändringen, som lyckades. Användaren ' +
          'ser då fel data.',
      },
      {
        id: 'nar-optimistiskt',
        type: 'multiple',
        prompt: 'Vilka ändringar passar för optimistiska uppdateringar?',
        options: [
          { id: 'a', text: 'Bocka av en uppgift' },
          { id: 'b', text: 'Gilla ett inlägg' },
          { id: 'c', text: 'Betala en beställning' },
        ],
        correct: ['a', 'b'],
        explanation:
          'Små ändringar som nästan alltid lyckas och är lätta att ångra passar. En betalning ' +
          'ska inte se klar ut innan servern har svarat.',
      },
    ],
  },
  summary: [
    'Läs med resurser och ändra med <code>HttpClient</code> och <code>firstValueFrom()</code>.',
    'Efter en ändring: <code>reload()</code> för att hämta om, <code>update()</code> med ' +
      'svaret från servern för att slippa ett anrop.',
    'En optimistisk uppdatering visar ändringen direkt och ställer tillbaka just den vid fel.',
    '<code>HttpErrorResponse.status</code> skiljer på nätverksfel (0) och fel från servern.',
  ],
  readMore: [
    {
      title: 'Making HTTP requests',
      url: 'https://angular.dev/guide/http/making-requests',
      source: 'guide',
      description: 'POST, PUT, DELETE och hur fel hanteras.',
    },
    {
      title: 'Async reactivity with resources',
      url: 'https://angular.dev/guide/signals/resource',
      source: 'guide',
      description: 'Status, reload() och lokala värden.',
    },
    {
      title: 'HttpErrorResponse',
      url: 'https://angular.dev/api/common/http/HttpErrorResponse',
      source: 'api',
    },
  ],
};
