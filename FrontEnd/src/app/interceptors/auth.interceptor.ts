
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ErrorPopupService } from '../services/notificacao/error-popup.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const router = inject(Router);
  const notificadorErro = inject(ErrorPopupService);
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

      notificadorErro.mostrarErro(erro);

      return throwError(() => erro);
    })
  );
};
