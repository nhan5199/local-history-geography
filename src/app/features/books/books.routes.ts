import type { Routes } from '@angular/router';
import { SITE_NAME } from '../../shared/site-name';

export const BOOK_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/book-list/book-list').then(m => m.BookList),
    title: `Thư viện sách · ${SITE_NAME}`,
  },
  {
    path: ':id',
    loadComponent: () => import('./pages/book-reader/book-reader').then(m => m.BookReader),
    title: `Đọc sách · ${SITE_NAME}`,
  },
];
