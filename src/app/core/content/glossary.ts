/**
 * Kursens ordlista: svenska termer i löptexten och vad de heter på engelska.
 *
 * Regeln för språket i lektionerna (se README, "Termer och språk"):
 * - Löptexten skrivs på svenska.
 * - Namn på API:er och kod står alltid som de heter, i `<code>`.
 * - Etablerade engelska begrepp som utvecklare söker på (provider, guard, interceptor, pipe,
 *   harness, fixture ...) behålls på engelska och står i ordlistan med en förklaring.
 * - När en svensk term översätter ett engelskt begrepp markeras den första förekomsten i varje
 *   lektion med `<dfn>`: `<dfn>ändringsdetektering</dfn>`. Den engelska termen visas då i en
 *   tooltip som fungerar med mus, tangentbord och pekskärm (se `TermsDirective`). Står ordet i
 *   böjd form anges grundformen i `title`: `<dfn title="injektor">injektorn</dfn>`.
 *
 * `lesson-template.spec.ts` kontrollerar att varje `<dfn>` i lektionerna finns här.
 */
export interface GlossaryEntry {
  /** Svensk term i grundform, som den skrivs i löptexten. */
  readonly sv: string;
  /** Engelsk term, som i Angulars dokumentation. */
  readonly en: string;
  /** Kort förklaring, en mening. */
  readonly description: string;
  /** Om termen är ett engelskt begrepp som behålls i löptexten (då markeras den inte med dfn). */
  readonly keptInEnglish?: boolean;
}

export const GLOSSARY: readonly GlossaryEntry[] = [
  // Svenska termer som översätter engelska begrepp. Markeras med <dfn> första gången i en lektion.
  { sv: 'mall', en: 'template', description: 'Komponentens HTML med Angulars mallsyntax.' },
  { sv: 'tillstånd', en: 'state', description: 'Data som kan ändras och som vyn visar.' },
  {
    sv: 'ändringsdetektering',
    en: 'change detection',
    description: 'Hur Angular tar reda på vilka delar av vyn som behöver uppdateras.',
  },
  {
    sv: 'zonlös',
    en: 'zoneless',
    description:
      'Läge utan zone.js där signaler och händelser styr när vyn uppdateras. Standard sedan v21.',
  },
  { sv: 'vy', en: 'view', description: 'Den renderade delen av en komponent eller ett mallblock.' },
  {
    sv: 'värdelement',
    en: 'host element',
    description: 'Elementet som matchar komponentens selector och som komponenten renderas i.',
  },
  {
    sv: 'väljare',
    en: 'selector',
    description: 'CSS-väljaren som avgör var en komponent eller ett direktiv används.',
  },
  {
    sv: 'bindning',
    en: 'binding',
    description:
      'Koppling mellan ett uttryck i mallen och en egenskap, ett attribut eller en händelse.',
  },
  {
    sv: 'tvåvägsbindning',
    en: 'two-way binding',
    description: 'Bindning åt båda hållen med [(…)], t.ex. mot en model().',
  },
  { sv: 'kontrollflöde', en: 'control flow', description: 'Mallblocken @if, @for och @switch.' },
  {
    sv: 'uppskjuten vy',
    en: 'deferrable view',
    description: 'Ett @defer-block vars innehåll laddas först när en utlösare inträffar.',
  },
  {
    sv: 'platshållare',
    en: 'placeholder',
    description: 'Det som visas innan något har laddats, t.ex. @placeholder.',
  },
  {
    sv: 'utlösare',
    en: 'trigger',
    description: 'Villkoret som startar något, t.ex. on viewport i @defer.',
  },
  {
    sv: 'förhämtning',
    en: 'prefetching',
    description: 'Att hämta kod eller data i förväg, innan den behövs.',
  },
  { sv: 'lat laddning', en: 'lazy loading', description: 'Att ladda kod först när den behövs.' },
  {
    sv: 'layoutskifte',
    en: 'layout shift',
    description: 'När innehåll flyttar sig på sidan för att något laddas in ovanför eller bredvid.',
  },
  {
    sv: 'innehållsprojektion',
    en: 'content projection',
    description: 'Att visa innehåll från föräldern inne i en komponent med <ng-content>.',
  },
  {
    sv: 'livscykel',
    en: 'lifecycle',
    description: 'Faserna en komponent går igenom från skapande till borttagning.',
  },
  {
    sv: 'livscykelmetod',
    en: 'lifecycle hook',
    description: 'Metod som ngOnInit eller ngOnDestroy som Angular anropar i en viss fas.',
  },
  {
    sv: 'tjänst',
    en: 'service',
    description: 'En klass som delar logik eller tillstånd och injiceras där den behövs.',
  },
  { sv: 'beroende', en: 'dependency', description: 'Något en klass behöver och får via inject().' },
  {
    sv: 'beroendeinjektion',
    en: 'dependency injection',
    description: 'Att låta Angular skapa och dela ut beroenden i stället för att skapa dem själv.',
  },
  {
    sv: 'injektor',
    en: 'injector',
    description: 'Objektet som håller providers och skapar instanser.',
  },
  {
    sv: 'miljöinjektor',
    en: 'environment injector',
    description:
      'Injektor för appen eller en route, med providers från t.ex. bootstrapApplication eller route.providers.',
  },
  {
    sv: 'elementinjektor',
    en: 'element injector',
    description:
      'Injektor knuten till ett element, med providers från komponentens eller direktivets providers.',
  },
  {
    sv: 'injektionskontext',
    en: 'injection context',
    description:
      'Där inject() får anropas, t.ex. i en konstruktor, ett fältinitieringsuttryck eller en factory.',
  },
  {
    sv: 'räckvidd',
    en: 'scope',
    description: 'Var något gäller eller syns, t.ex. en variabel i mallen eller en provider.',
  },
  {
    sv: 'ruttparameter',
    en: 'route parameter',
    description: 'Variabel del av sökvägen, t.ex. :id i produkter/:id.',
  },
  {
    sv: 'frågeparameter',
    en: 'query parameter',
    description: 'Del av URL:en efter ?, t.ex. ?q=kaffe.',
  },
  {
    sv: 'omdirigering',
    en: 'redirect',
    description: 'Att skicka användaren vidare till en annan URL.',
  },
  {
    sv: 'felgräns',
    en: 'error boundary',
    description:
      'Ett område som fångar fel och visar en reservvy i stället för att hela sidan går sönder.',
  },
  {
    sv: 'tidsgräns',
    en: 'timeout',
    description: 'Hur länge man väntar innan något räknas som misslyckat.',
  },
  {
    sv: 'omförsök',
    en: 'retry',
    description: 'Att automatiskt försöka igen när ett anrop misslyckas.',
  },
  {
    sv: 'optimistisk uppdatering',
    en: 'optimistic update',
    description: 'Att visa resultatet direkt och rulla tillbaka om servern svarar med fel.',
  },
  {
    sv: 'tema',
    en: 'theme',
    description: 'Färger, typsnitt och täthet som gäller för hela appen.',
  },
  { sv: 'täthet', en: 'density', description: 'Hur kompakt komponenterna ritas, från 0 till -5.' },
  {
    sv: 'färgroll',
    en: 'color role',
    description: 'En namngiven färg i temat, t.ex. primary eller on-surface.',
  },
  {
    sv: 'systemvariabel',
    en: 'system variable',
    description: 'CSS-variabel från temat, t.ex. --mat-sys-primary.',
  },
  {
    sv: 'tonad knapp',
    en: 'tonal button',
    description: 'Knapp med dämpad fyllning, matButton="tonal".',
  },
  {
    sv: 'konturerad knapp',
    en: 'outlined button',
    description: 'Knapp med kantlinje och utan fyllning, matButton="outlined".',
  },
  { sv: 'hjälptext', en: 'hint', description: 'Text under ett formulärfält, mat-hint.' },
  {
    sv: 'tillgängligt namn',
    en: 'accessible name',
    description: 'Namnet som skärmläsare läser upp för ett element.',
  },
  {
    sv: 'skärmläsare',
    en: 'screen reader',
    description: 'Program som läser upp innehållet på skärmen.',
  },
  {
    sv: 'fokusindikator',
    en: 'focus indicator',
    description: 'Den synliga markeringen av elementet som har tangentbordsfokus.',
  },
  {
    sv: 'levande region',
    en: 'live region',
    description: 'Område som skärmläsare läser upp när innehållet ändras, t.ex. role="status".',
  },
  { sv: 'rörd', en: 'touched', description: 'Ett fält som användaren har lämnat (blur).' },
  { sv: 'ändrad', en: 'dirty', description: 'Ett fält vars värde användaren har ändrat.' },
  {
    sv: 'attrapp',
    en: 'mock',
    description: 'Ersättning för ett beroende i ett test, som kan kontrolleras i efterhand.',
  },
  {
    sv: 'falska timers',
    en: 'fake timers',
    description: 'Testverktyg som låter testet styra klockan, t.ex. vi.useFakeTimers().',
  },
  {
    sv: 'åtkomlighet',
    en: 'availability',
    description:
      'Om ett formulärfält går att använda: disabled(), hidden() och readonly() i fältets tillstånd.',
  },
  {
    sv: 'lokator',
    en: 'locator',
    description:
      'Funktion från locatorFor() eller locatorForAll() i en harness som letar upp element eller harnesses varje gång den anropas.',
  },
  {
    sv: 'väntande arbete',
    en: 'pending task',
    description: 'Arbete som gör att appen inte räknas som stabil, t.ex. en resurs som laddar.',
  },

  // Engelska begrepp som behålls i löptexten eftersom utvecklare söker på dem.
  {
    sv: 'provider',
    en: 'provider',
    keptInEnglish: true,
    description: 'Instruktion till en injektor om hur ett värde skapas.',
  },
  {
    sv: 'token',
    en: 'token',
    keptInEnglish: true,
    description: 'Nyckeln som ett beroende slås upp med, t.ex. en klass eller ett InjectionToken.',
  },
  {
    sv: 'guard',
    en: 'guard',
    keptInEnglish: true,
    description: 'Funktion som avgör om en navigering får fortsätta.',
  },
  {
    sv: 'resolver',
    en: 'resolver',
    keptInEnglish: true,
    description: 'Funktion som hämtar data innan en route aktiveras.',
  },
  {
    sv: 'interceptor',
    en: 'interceptor',
    keptInEnglish: true,
    description: 'Funktion som ser och kan ändra varje HTTP-anrop och svar.',
  },
  {
    sv: 'pipe',
    en: 'pipe',
    keptInEnglish: true,
    description: 'Funktion i mallen som formaterar ett värde, t.ex. | date.',
  },
  {
    sv: 'resource',
    en: 'resource',
    keptInEnglish: true,
    description: 'Signalbaserad asynkron data, t.ex. resource() och httpResource().',
  },
  {
    sv: 'harness',
    en: 'component harness',
    keptInEnglish: true,
    description:
      'Testobjekt som styr en komponent via dess publika beteende i stället för DOM-detaljer.',
  },
  {
    sv: 'fixture',
    en: 'fixture',
    keptInEnglish: true,
    description: 'Testobjektet som TestBed.createComponent() returnerar.',
  },
  {
    sv: 'debounce',
    en: 'debounce',
    keptInEnglish: true,
    description: 'Att vänta tills inmatningen har stått still en stund innan något görs.',
  },
  {
    sv: 'query',
    en: 'query',
    keptInEnglish: true,
    description:
      'Signal som hittar element, komponenter eller direktiv i vyn eller i projicerat innehåll, t.ex. viewChild().',
  },
  {
    sv: 'standalone',
    en: 'standalone',
    keptInEnglish: true,
    description:
      'Komponent som importerar sina beroenden själv, utan NgModule. Standard sedan v19.',
  },
];

const BY_KEY = new Map(GLOSSARY.map((entry) => [entry.sv.toLowerCase(), entry]));

/** Slår upp en term på dess svenska grundform. Skiftläget spelar ingen roll. */
export function findTerm(key: string): GlossaryEntry | undefined {
  return BY_KEY.get(key.trim().toLowerCase());
}
