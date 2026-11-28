import type { Routes } from '@angular/router';
import { SITE_NAME } from '../../shared/site-name';

export const LESSON_ROUTES: Routes = [
  {
    path: 'about',
    loadComponent: () => import('./pages/lesson-list/lesson-list').then(module => module.LessonList),
    title: `Giới thiệu · ${SITE_NAME}`,
  },
  {
    path: 'lessons',
    loadComponent: () => import('./pages/lesson-list/lesson-list').then(module => module.LessonList),
    data: { catalog: true },
    title: `Bài học · ${SITE_NAME}`,
  },
  {
    path: 'lessons/:id',
    loadComponent: () => import('./pages/lesson-detail/lesson-detail').then(module => module.LessonDetail),
    title: `Bài học · ${SITE_NAME}`,
  },
];
