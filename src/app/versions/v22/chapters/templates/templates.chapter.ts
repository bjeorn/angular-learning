import { Chapter } from '../../../../core/models/lesson.model';

export const TEMPLATES: Chapter = {
  id: 'templates',
  title: 'Mallar och kontrollflöde',
  icon: 'code_blocks',
  summary: 'Bindningar, @if, @for, @switch, @let, pipes, @defer och @boundary.',
  lessons: [
    {
      id: 'kontrollflode',
      title: '@if, @for och @switch',
      summary:
        'Inbyggt kontrollflöde, varför track spelar roll och @switch som kompilatorn kontrollerar.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/kontrollflode').then((m) => m.lesson),
    },
    {
      id: 'bindningar',
      title: 'Bindningar, @let och pipes',
      summary:
        'Egenskap eller attribut, klasser och stilar, malluttryck i Angular 22, @let och pipes.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/bindningar').then((m) => m.lesson),
    },
    {
      id: 'defer',
      title: '@defer och @boundary',
      summary: 'Ladda delar av mallen när de behövs, och fånga fel i en del av mallen.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/defer').then((m) => m.lesson),
    },
  ],
};
