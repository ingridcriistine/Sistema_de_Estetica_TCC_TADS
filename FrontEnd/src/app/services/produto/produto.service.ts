import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ProdutoDTO } from '../../models/produto/produto.dto';
import { ProdutoResponseDTO } from '../../models/produto/produto.response.dto';

@Injectable({
  providedIn: 'root'
})
export class ProdutoService {

  private apiUrl = `${environment.apiUrl}/produtos`;

  constructor(private http: HttpClient) {}

  listar(): Observable<ProdutoResponseDTO[]> {
    return this.http.get<ProdutoResponseDTO[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<ProdutoResponseDTO> {
    return this.http.get<ProdutoResponseDTO>(`${this.apiUrl}/${id}`);
  }

  buscarPorNome(nome: string): Observable<ProdutoResponseDTO> {
    return this.http.get<ProdutoResponseDTO>(`${this.apiUrl}/buscar`, {
      params: { nome }
    });
  }

  cadastrar(produto: ProdutoDTO): Observable<ProdutoResponseDTO> {
    return this.http.post<ProdutoResponseDTO>(this.apiUrl, produto);
  }

  atualizar(id: number, produto: ProdutoDTO): Observable<ProdutoResponseDTO> {
    return this.http.put<ProdutoResponseDTO>(`${this.apiUrl}/${id}`, produto);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}