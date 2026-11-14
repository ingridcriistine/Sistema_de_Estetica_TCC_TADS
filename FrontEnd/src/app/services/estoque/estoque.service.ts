import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { EstoqueDTO, EstoqueBaixaDTO } from '../../models/estoque/estoque.dto';

import {
  EstoqueResponseDTO,
  EstoqueResumoResponseDTO
} from '../../models/estoque/estoque.response.dto';
import { HistoricoEstoqueResponseDTO } from '../../models/historico/historico.estoque.response.dto';

@Injectable({
  providedIn: 'root'
})
export class EstoqueService {

  private apiUrl = `${environment.apiUrl}/estoques`;

  constructor(private http: HttpClient) {}

  listarResumo(): Observable<EstoqueResumoResponseDTO[]> {
    return this.http.get<EstoqueResumoResponseDTO[]>(
      `${this.apiUrl}/resumo`
    );
  }

  listarPorProduto(idProduto: number): Observable<EstoqueResponseDTO[]> {
    return this.http.get<EstoqueResponseDTO[]>(
      `${this.apiUrl}/produto`,
      { params: { idProduto: idProduto.toString() } }
    );
  }

  buscarPorId(id: number): Observable<EstoqueResponseDTO> {
    return this.http.get<EstoqueResponseDTO>(
      `${this.apiUrl}/${id}`
    );
  }

  cadastrar(estoque: EstoqueDTO): Observable<EstoqueResponseDTO> {
    return this.http.post<EstoqueResponseDTO>(
      this.apiUrl,
      estoque
    );
  }

  atualizar(id: number, estoque: EstoqueDTO): Observable<EstoqueResponseDTO> {
    return this.http.put<EstoqueResponseDTO>(
      `${this.apiUrl}/${id}`,
      estoque
    );
  }

  darBaixa(id: number, baixa: EstoqueBaixaDTO): Observable<EstoqueResponseDTO> {
    return this.http.patch<EstoqueResponseDTO>(
      `${this.apiUrl}/${id}/baixa`,
      baixa
    );
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}