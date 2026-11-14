import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HistoricoEstoqueResponseDTO } from '../../models/historico/historico.estoque.response.dto';

@Injectable({
  providedIn: 'root'
})
export class HistoricoService {

  private apiUrl = 'http://localhost:8080/historico';

  constructor(private http: HttpClient) {}

  listarHistoricoEstoque(): Observable<HistoricoEstoqueResponseDTO[]> {
    return this.http.get<HistoricoEstoqueResponseDTO[]>(
      `${this.apiUrl}/estoque`
    );
  }
}