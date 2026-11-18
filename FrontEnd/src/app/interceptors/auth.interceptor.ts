
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = sessionStorage.getItem('token');

  // Não adiciona o token na requisição de login
  if (!token || req.url.includes('/auth/login')) {
    return next(req);
  }

  // Adiciona o JWT nas demais requisições
  const requisicaoAutenticada = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(requisicaoAutenticada);
};
