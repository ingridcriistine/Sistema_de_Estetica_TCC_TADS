
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const router = inject(Router);
  const token = sessionStorage.getItem('token');

  const requisicao = token && !req.url.includes('/auth/login')
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(requisicao).pipe(
    catchError((erro: HttpErrorResponse) => {

      if (erro.status === 401 && !req.url.includes('/auth/login')) {
        sessionStorage.removeItem('token');
        router.navigate(['/']);
      }

      return throwError(() => erro);
    })
  );
};
