import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { ScrollReset } from './scroll-reset';

@Component({ template: '<p>sida</p>' })
class Page {}

@Component({
  imports: [RouterOutlet, ScrollReset],
  template: `<div appScrollReset style="height: 100px; overflow: auto">
    <div style="height: 2000px"><router-outlet /></div>
  </div>`,
})
class Host {}

async function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'a', component: Page },
        { path: 'b', component: Page },
      ]),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  const router = TestBed.inject(Router);
  await router.navigateByUrl('/a');
  await fixture.whenStable();
  const scroller = fixture.nativeElement.querySelector('[appScrollReset]') as HTMLElement;
  return { fixture, router, scroller };
}

describe('ScrollReset', () => {
  it('börjar högst upp när man byter sida', async () => {
    const { fixture, router, scroller } = await setup();
    scroller.scrollTop = 500;

    await router.navigateByUrl('/b');
    await fixture.whenStable();

    expect(scroller.scrollTop).toBe(0);
  });

  it('behåller scrollen när bara fragmentet ändras', async () => {
    const { fixture, router, scroller } = await setup();
    scroller.scrollTop = 500;

    await router.navigateByUrl('/a#quiz');
    await fixture.whenStable();

    expect(scroller.scrollTop).toBe(500);
  });
});
