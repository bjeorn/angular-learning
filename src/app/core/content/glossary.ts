/**
 * Kursens ordlista: tekniska termer på engelska, som i Angulars dokumentation, med en kort
 * förklaring på svenska. Visas på sidan Ordlista (`/<version>/ordlista`).
 *
 * Lektionerna skriver termerna på engelska (se README, "Termer och språk"). Några vardagliga ord
 * står på svenska i löptexten, t.ex. "mall" för template; de anges i `sv`.
 */
export interface GlossaryEntry {
  /** Termen på engelska, som i Angulars dokumentation. */
  readonly term: string;
  /** Svenskt ord som används i lektionerna för samma sak, om det finns ett. */
  readonly sv?: string;
  /** Kort förklaring på svenska, en mening. */
  readonly description: string;
}

export const GLOSSARY: readonly GlossaryEntry[] = [
  { term: 'accessible name', description: 'Namnet som skärmläsare läser upp för ett element.' },
  {
    term: 'availability',
    description:
      'Om ett formulärfält går att använda: disabled(), hidden() och readonly() i fältets tillstånd.',
  },
  {
    term: 'binding',
    sv: 'bindning',
    description:
      'Koppling mellan ett uttryck i mallen och en egenskap, ett attribut eller en händelse.',
  },
  {
    term: 'change detection',
    description: 'Hur Angular tar reda på vilka delar av vyn som behöver uppdateras.',
  },
  { term: 'color role', description: 'En namngiven färg i temat, t.ex. primary eller on-surface.' },
  {
    term: 'component harness',
    description:
      'Testobjekt som styr en komponent via dess publika beteende i stället för DOM-detaljer.',
  },
  {
    term: 'computed',
    description:
      'Signal vars värde räknas ut från andra signaler och räknas om först när någon läser den efter en ändring.',
  },
  {
    term: 'content projection',
    description: 'Att visa innehåll från föräldern inne i en komponent med <ng-content>.',
  },
  { term: 'control flow', description: 'Mallblocken @if, @for och @switch.' },
  {
    term: 'debounce',
    description: 'Att vänta tills inmatningen har stått still en stund innan något görs.',
  },
  {
    term: 'deferrable view',
    description: 'Ett @defer-block vars innehåll laddas först när en trigger inträffar.',
  },
  { term: 'density', description: 'Hur kompakt komponenterna ritas, från 0 till -5.' },
  {
    term: 'dependency',
    sv: 'beroende',
    description: 'Något en klass behöver och får via inject().',
  },
  {
    term: 'dependency injection',
    description: 'Att låta Angular skapa och dela ut beroenden i stället för att skapa dem själv.',
  },
  { term: 'dirty', description: 'Ett fält vars värde användaren har ändrat.' },
  {
    term: 'effect',
    description: 'Kod som körs igen när signalerna den läser ändras, för sidoeffekter utanför vyn.',
  },
  {
    term: 'element injector',
    description:
      'Injector knuten till ett element, med providers från komponentens eller direktivets providers.',
  },
  {
    term: 'elevation',
    description: 'Hur högt en yta ligger; i M3 level0 till level5 och surface-container-nivåer.',
  },
  {
    term: 'environment injector',
    description:
      'Injector för appen eller en route, med providers från t.ex. bootstrapApplication eller route.providers.',
  },
  {
    term: 'error boundary',
    description:
      'Ett område som fångar fel och visar en reservvy i stället för att hela sidan går sönder.',
  },
  {
    term: 'fake timers',
    sv: 'falska timers',
    description: 'Testverktyg som låter testet styra klockan, t.ex. vi.useFakeTimers().',
  },
  { term: 'fixture', description: 'Testobjektet som TestBed.createComponent() returnerar.' },
  {
    term: 'focus indicator',
    description: 'Den synliga markeringen av elementet som har tangentbordsfokus.',
  },
  { term: 'guard', description: 'Funktion som avgör om en navigering får fortsätta.' },
  { term: 'hint', description: 'Text under ett formulärfält, mat-hint.' },
  {
    term: 'host element',
    description: 'Elementet som matchar komponentens selector och som komponenten renderas i.',
  },
  {
    term: 'injection context',
    description:
      'Där inject() får anropas, t.ex. i en konstruktor, ett fältinitieringsuttryck eller en factory.',
  },
  { term: 'injector', description: 'Objektet som håller providers och skapar instanser.' },
  { term: 'interceptor', description: 'Funktion som ser och kan ändra varje HTTP-anrop och svar.' },
  {
    term: 'layout shift',
    description: 'När innehåll flyttar sig på sidan för att något laddas in ovanför eller bredvid.',
  },
  { term: 'lazy loading', description: 'Att ladda kod först när den behövs.' },
  {
    term: 'lifecycle',
    sv: 'livscykel',
    description: 'Faserna en komponent går igenom från skapande till borttagning.',
  },
  {
    term: 'lifecycle hook',
    description: 'Metod som ngOnInit eller ngOnDestroy som Angular anropar i en viss fas.',
  },
  {
    term: 'live region',
    description: 'Område som skärmläsare läser upp när innehållet ändras, t.ex. role="status".',
  },
  {
    term: 'locator',
    description:
      'Funktion från locatorFor() eller locatorForAll() i en harness som letar upp element eller harnesses varje gång den anropas.',
  },
  {
    term: 'mixin',
    description: 'Återanvändbart Sass-block som inkluderas med @include, t.ex. mat.theme().',
  },
  {
    term: 'mock',
    description: 'Ersättning för ett beroende i ett test, som kan kontrolleras i efterhand.',
  },
  {
    term: 'optimistic update',
    sv: 'optimistisk uppdatering',
    description: 'Att visa resultatet direkt och rulla tillbaka om servern svarar med fel.',
  },
  { term: 'outlined', description: 'Knapp med kantlinje och utan fyllning, matButton="outlined".' },
  { term: 'override', description: 'Stödd ändring av en token, t.ex. med mat.button-overrides().' },
  {
    term: 'pending task',
    description: 'Arbete som gör att appen inte räknas som stabil, t.ex. en resurs som laddar.',
  },
  { term: 'pipe', description: 'Funktion i mallen som formaterar ett värde, t.ex. | date.' },
  {
    term: 'placeholder',
    description: 'Det som visas innan något har laddats, t.ex. @placeholder.',
  },
  { term: 'prefetching', description: 'Att hämta kod eller data i förväg, innan den behövs.' },
  { term: 'provider', description: 'Instruktion till en injector om hur ett värde skapas.' },
  {
    term: 'query',
    description:
      'Signal som hittar element, komponenter eller direktiv i vyn eller i innehåll från content projection, t.ex. viewChild().',
  },
  { term: 'query parameter', description: 'Del av URL:en efter ?, t.ex. ?q=kaffe.' },
  { term: 'redirect', description: 'Att skicka användaren vidare till en annan URL.' },
  { term: 'resolver', description: 'Funktion som hämtar data innan en route aktiveras.' },
  {
    term: 'resource',
    description: 'Signalbaserad asynkron data, t.ex. resource() och httpResource().',
  },
  { term: 'retry', description: 'Att automatiskt försöka igen när ett anrop misslyckas.' },
  { term: 'route parameter', description: 'Variabel del av sökvägen, t.ex. :id i produkter/:id.' },
  {
    term: 'schematic',
    description: 'Kodgenerator som körs med ng generate, t.ex. @angular/material:theme-color.',
  },
  {
    term: 'scope',
    description: 'Var något gäller eller syns, t.ex. en variabel i mallen eller en provider.',
  },
  {
    term: 'screen reader',
    sv: 'skärmläsare',
    description: 'Program som läser upp innehållet på skärmen.',
  },
  {
    term: 'selector',
    description: 'CSS-väljaren som avgör var en komponent eller ett direktiv används.',
  },
  {
    term: 'service',
    sv: 'tjänst',
    description: 'En klass som delar logik eller tillstånd och injiceras där den behövs.',
  },
  { term: 'shape', description: 'Temats skala av hörnradier, från corner-none till corner-full.' },
  {
    term: 'signal',
    description:
      'Ett reaktivt värde som läses genom att anropas, t.ex. count(). Angular vet vilka mallar och computed() som läser den.',
  },
  {
    term: 'standalone',
    description:
      'Komponent som importerar sina beroenden själv, utan NgModule. Standard sedan v19.',
  },
  { term: 'state', sv: 'tillstånd', description: 'Data som kan ändras och som vyn visar.' },
  { term: 'state layer', description: 'Genomskinligt färglager som visar hover, fokus och tryck.' },
  {
    term: 'surface container',
    description: 'En av fem ytnivåer ovanpå surface, från lowest till highest.',
  },
  { term: 'system variable', description: 'CSS-variabel från temat, t.ex. --mat-sys-primary.' },
  { term: 'template', sv: 'mall', description: 'Komponentens HTML med Angulars template-syntax.' },
  {
    term: 'theme',
    sv: 'tema',
    description: 'Färger, typsnitt och täthet som gäller för hela appen.',
  },
  { term: 'timeout', description: 'Hur länge man väntar innan något räknas som misslyckat.' },
  {
    term: 'token',
    description: 'Nyckeln som ett beroende slås upp med, t.ex. en klass eller ett InjectionToken.',
  },
  { term: 'tonal', description: 'Knapp med dämpad fyllning, matButton="tonal".' },
  { term: 'tonal elevation', description: 'Att visa höjd med ytfärg i stället för skugga.' },
  {
    term: 'tonal palette',
    description: 'Palett med toner från 0 (svart) till 100 (vitt) som color roles hämtar från.',
  },
  { term: 'touched', description: 'Ett fält som användaren har lämnat (blur).' },
  { term: 'trigger', description: 'Villkoret som startar något, t.ex. on viewport i @defer.' },
  {
    term: 'two-way binding',
    description: 'Bindning åt båda hållen med [(…)], t.ex. mot en model().',
  },
  {
    term: 'type scale',
    description: 'M3:s typografinivåer: display, headline, title, body och label i tre storlekar.',
  },
  {
    term: 'view',
    sv: 'vy',
    description: 'Den renderade delen av en komponent eller ett mallblock.',
  },
  {
    term: 'zoneless',
    description:
      'Läge utan zone.js där signaler och händelser styr när vyn uppdateras. Standard sedan v21.',
  },
];
