
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface LoginRequest {
  email: string;
  senha: string;
}

interface LoginResponse {
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly API_URL = 'http://localhost:8080/auth';
  private readonly TOKEN_KEY = 'token';

  constructor(private http: HttpClient) {}

  login(dados: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.API_URL}/login`,
      dados
    ).pipe(
      tap(resposta => {
        sessionStorage.setItem(this.TOKEN_KEY, resposta.token);
      })
    );
  }

  obterToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  estaAutenticado(): boolean {
    const token = this.obterToken();

    if (!token) {
      return false;
    }

    try {
      const payload = token.split('.')[1];
      const dados = JSON.parse(
        atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
      );

      const expiracao = dados.exp;

      if (!expiracao || expiracao * 1000 <= Date.now()) {
        this.logout();
        return false;
      }

      return true;

    } catch {
      this.logout();
      return false;
    }
  }

  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
  }
}
