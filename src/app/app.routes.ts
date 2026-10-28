import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'regions/:regionId/explore',
    loadComponent: () => import('./features/map/pages/region-page/region-page').then(module => module.RegionPage),
    data: { interactive: true },
    title: 'Khám phá tương tác · Đồng Nai ơi!',
  },
  {
    path: 'regions/:regionId',
    loadComponent: () => import('./features/map/pages/region-page/region-page').then(module => module.RegionPage),
    title: 'Khám phá vùng đất · Đồng Nai ơi!',
  },
  {
    path: 'teacher/bank',
    loadComponent: () => import('./features/questions/pages/question-bank-page/question-bank-page').then(module => module.QuestionBankPage),
    title: 'Ngân hàng câu hỏi · Đồng Nai ơi!',
  },
  {
    path: 'questions',
    loadComponent: () => import('./features/questions/pages/questions-page/questions-page').then(module => module.QuestionsPage),
    title: 'Câu hỏi ôn tập · Đồng Nai ơi!',
  },
  {
    path: 'games',
    loadComponent: () => import('./features/games/pages/games-page/games-page').then(module => module.GamesPage),
    title: 'Sân chơi kiến thức · Đồng Nai ơi!',
  },
  {
    path: 'teacher',
    loadComponent: () => import('./features/questions/pages/teacher-page/teacher-page').then(module => module.TeacherPage),
    title: 'Góc giáo viên · Đồng Nai ơi!',
  },
  {
    path: 'books',
    loadChildren: () => import('./features/books/books.routes').then(module => module.BOOK_ROUTES),
  },
  {
    path: 'panorama',
    loadComponent: () => import('./features/panorama/pages/panorama-page/panorama-page').then(module => module.PanoramaPage),
    title: 'Khám phá 360° · Our Place',
  },
  {
    path: 'map',
    loadComponent: () => import('./features/map/pages/map-page/map-page').then(module => module.MapPage),
    title: 'Bản đồ Đồng Nai · Our Place',
  },
  {
    path: '',
    loadChildren: () => import('./features/lessons/lessons.routes').then(module => module.LESSON_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
