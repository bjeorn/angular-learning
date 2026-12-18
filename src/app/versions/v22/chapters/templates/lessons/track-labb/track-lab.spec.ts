import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { TrackLab } from './track-lab';

const EXERCISE = 'v22/templates/kontrollflode/track';

describe('TrackLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(TrackLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const column = (i: number) => el.querySelectorAll('app-track-column')[i];
    const rows = (i: number) =>
      Array.from(column(i).querySelectorAll('app-track-row')).map((row) => ({
        node: row.querySelector('.node')!.textContent!.trim(),
        name: row.querySelector('.name')!.textContent!.trim(),
      }));
    const click = async (label: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const writeNote = async (columnIndex: number, rowIndex: number, text: string) => {
      const input = column(columnIndex).querySelectorAll('input')[rowIndex];
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, column, rows, click, writeNote, done };
  }

  it('flyttar raderna med track item.id men återanvänder platserna med track $index', async () => {
    const { rows, click } = await setup();
    await click('Vänd ordningen');

    // Samma komponenter (#3, #2, #1) i ny ordning.
    expect(rows(0)).toEqual([
      { node: '#3', name: 'Citron' },
      { node: '#2', name: 'Banan' },
      { node: '#1', name: 'Äpple' },
    ]);
    // Komponenterna står kvar; bara frukten de visar har bytts.
    expect(rows(1).map((r) => r.node)).toEqual(['#1', '#2', '#3']);
    expect(rows(1).map((r) => r.name)).toEqual(['Citron', 'Banan', 'Äpple']);
  });

  it('skapar om alla rader med track item när objekten byts ut', async () => {
    const { rows, click } = await setup();
    await click('Hämta på nytt');
    expect(rows(0).map((r) => r.node)).toEqual(['#1', '#2', '#3']);
    expect(rows(2).map((r) => r.node)).toEqual(['#4', '#5', '#6']);
  });

  it('markerar övningen klar när en anteckning i $index-kolumnen hamnar på fel frukt', async () => {
    const { column, click, writeNote, done } = await setup();

    await writeNote(0, 0, 'god');
    await click('Lägg till först');
    expect(done()).toBe(false);

    await writeNote(1, 0, 'god');
    expect(done()).toBe(false);
    await click('Lägg till först');
    expect(column(1).querySelector('.wrong')?.textContent).toContain('Druva');
    expect(done()).toBe(true);
  });

  it('döljer målmeddelandet igen vid Börja om', async () => {
    const { el, click, writeNote } = await setup();
    await writeNote(1, 0, 'god');
    await click('Lägg till först');
    expect(el.querySelector('.goal')).not.toBeNull();

    await writeNote(1, 0, '');
    await click('Börja om');
    expect(el.querySelector('.goal')).toBeNull();
  });

  it('namnger anteckningsfältet efter frukten', async () => {
    const { column } = await setup();
    const input = column(0).querySelector('input')!;
    expect(input.getAttribute('aria-label')).toBe('Anteckning för Äpple, rad 1');
  });
});
