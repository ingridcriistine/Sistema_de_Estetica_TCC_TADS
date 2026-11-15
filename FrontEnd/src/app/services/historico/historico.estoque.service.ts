import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HistoricoEstoqueResponseDTO } from '../../models/historico/historico.estoque.response.dto';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HistoricoService {

  private apiUrl = `${environment.apiUrl}/historico`;

  constructor(private http: HttpClient) {}

  listarHistoricoEstoque(): Observable<HistoricoEstoqueResponseDTO[]> {
    return this.http.get<HistoricoEstoqueResponseDTO[]>(
      `${this.apiUrl}/estoque`
    );
  }
}