import { inject } from '@angular/core';
import { Router, type Routes } from '@angular/router';
import { SITE_NAME } from './shared/site-name';
import type { TeacherPage } from './features/questions/pages/teacher-page/teacher-page';

export const routes: Routes = [
  {
    path: 'regions/:regionId/explore',
    loadComponent: () => import('./features/map/pages/region-page/region-page').then(module => module.RegionPage),
    data: { interactive: true },
    title: `Khám phá tương tác · ${SITE_NAME}`,
  },
  {
    path: 'regions/:regionId',
    loadComponent: () => import('./features/map/pages/region-page/region-page').then(module => module.RegionPage),
    title: `Khám phá vùng đất · ${SITE_NAME}`,
  },
  {
    path: 'teacher/bank',
    loadComponent: () => import('./features/questions/pages/question-bank-page/question-bank-page').then(module => module.QuestionBankPage),
    title: `Ngân hàng câu hỏi · ${SITE_NAME}`,
  },
  {
    path: 'questions',
    loadComponent: () => import('./features/questions/pages/questions-page/questions-page').then(module => module.QuestionsPage),
    title: `Câu hỏi ôn tập · ${SITE_NAME}`,
  },
  {
    path: 'games',
    loadComponent: () => import('./features/games/pages/games-page/games-page').then(module => module.GamesPage),
    title: `Sân chơi kiến thức · ${SITE_NAME}`,
  },
  {
    path: 'teacher',
    canDeactivate: [(page: TeacherPage, _route, _state, next) =>
      next.root.firstChild?.routeConfig?.path !== 'teacher/bank' || page.canOpenBank()],
    loadComponent: () => import('./features/questions/pages/teacher-page/teacher-page').then(module => module.TeacherPage),
    title: `Góc giáo viên · ${SITE_NAME}`,
  },
  {
    path: 'books',
    loadChildren: () => import('./features/books/books.routes').then(module => module.BOOK_ROUTES),
  },
  {
    path: 'panorama',
    loadComponent: () => import('./features/panorama/pages/panorama-page/panorama-page').then(module => module.PanoramaPage),
    title: `Khám phá 360° · ${SITE_NAME}`,
  },
  {
    path: 'map',
    pathMatch: 'full',
    redirectTo: ({ queryParams, fragment }) => inject(Router).createUrlTree(['/'], { queryParams, fragment: fragment ?? undefined }),
  },
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/map/pages/map-page/map-page').then(module => module.MapPage),
    title: `Bản đồ Đồng Nai · ${SITE_NAME}`,
  },
  {
    path: '',
    loadChildren: () => import('./features/lessons/lessons.routes').then(module => module.LESSON_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
