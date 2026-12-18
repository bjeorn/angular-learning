import { TestBed } from '@angular/core/testing';
import { AZURE, hex, ROLLER, ToneRoles } from './tone-roles';

describe('ToneRoles', () => {
  it('pekar bara på toner som finns i paletten', () => {
    for (const roller of Object.values(ROLLER)) {
      for (const r of roller) expect(AZURE.map((t) => t.ton)).toContain(r.ton);
    }
    expect(hex(40)).toBe('#005cbb');
  });

  it('markerar andra toner i mörkt läge', async () => {
    const fixture = TestBed.createComponent(ToneRoles);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const markerade = () =>
      Array.from(el.querySelectorAll('li.used .tone')).map((t) => t.textContent!.trim());
    expect(markerade()).toEqual(['30', '40', '90', '100']);
    Array.from(el.querySelectorAll('mat-button-toggle button'))
      .find((b) => b.textContent!.includes('Mörkt'))!
      .dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    expect(markerade()).toEqual(['20', '30', '80', '90']);
  });
});
