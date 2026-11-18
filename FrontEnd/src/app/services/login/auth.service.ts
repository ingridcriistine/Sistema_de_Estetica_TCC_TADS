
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

  constructor(private http: HttpClient) {}

  login(dados: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.API_URL}/login`,
      dados
    ).pipe(
      tap(resposta => {
        sessionStorage.setItem('token', resposta.token);
      })
    );
  }

  obterToken(): string | null {
    return sessionStorage.getItem('token');
  }

  estaAutenticado(): boolean {
    return !!this.obterToken();
  }

  logout(): void {
    sessionStorage.removeItem('token');
  }
}
