import { TestBed } from '@angular/core/testing';
import { CodeBlock, parseLineRanges } from './code-block';
import { CodeHighlighter } from './code-highlighter';

describe('parseLineRanges', () => {
  it('tolkar enstaka rader, intervall och listor', () => {
    expect([...parseLineRanges(['3-5', '8, 10'])]).toEqual([3, 4, 5, 8, 10]);
  });

  it('ignorerar ogiltiga delar', () => {
    expect([...parseLineRanges(['', 'abc', '2'])]).toEqual([2]);
  });
});

describe('CodeHighlighter', () => {
  it('färgar TypeScript med både ljus och mörk färg per token', async () => {
    const lines = await TestBed.inject(CodeHighlighter).highlight(
      'const a = 1;\nlet b = a;',
      'typescript',
    );
    expect(lines).toHaveLength(2);
    expect(lines[0].map((t) => t.content).join('')).toBe('const a = 1;');
    const keyword = lines[0].find((t) => t.content === 'const');
    expect(keyword?.style['--shiki-light']).toBeTruthy();
    expect(keyword?.style['--shiki-dark']).toBeTruthy();
  });
});

describe('CodeBlock', () => {
  it('visar en rad per kodrad och markerar valda rader', async () => {
    const fixture = TestBed.createComponent(CodeBlock);
    fixture.componentRef.setInput('code', 'a\nb\nc\n');
    fixture.componentRef.setInput('markedLines', ['2']);
    await fixture.whenStable();

    const lines = fixture.nativeElement.querySelectorAll('.line') as NodeListOf<HTMLElement>;
    expect(lines).toHaveLength(3);
    expect([...lines].map((l) => l.textContent?.trim())).toEqual(['a', 'b', 'c']);
    expect([...lines].map((l) => l.classList.contains('marked'))).toEqual([false, true, false]);
  });
});
