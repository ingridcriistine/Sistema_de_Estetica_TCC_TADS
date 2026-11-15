
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

import { ServicoDTO } from '../../models/servico/servico.dto';
import { ServicoResponseDTO } from '../../models/servico/servico-response.dto';

@Injectable({
  providedIn: 'root'
})
export class ServicoService {

  private apiUrl = `${environment.apiUrl}/servicos`;

  constructor(private http: HttpClient) {}

  listar(): Observable<ServicoResponseDTO[]> {
    return this.http.get<ServicoResponseDTO[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<ServicoResponseDTO> {
    return this.http.get<ServicoResponseDTO>(`${this.apiUrl}/${id}`);
  }

  buscarPorNome(nome: string): Observable<ServicoResponseDTO> {
    return this.http.get<ServicoResponseDTO>(
      `${this.apiUrl}/buscar`,
      { params: { nome } }
    );
  }

  cadastrar(servico: ServicoDTO): Observable<ServicoResponseDTO> {
    return this.http.post<ServicoResponseDTO>(this.apiUrl, servico);
  }

  atualizar(id: number, servico: ServicoDTO): Observable<ServicoResponseDTO> {
    return this.http.put<ServicoResponseDTO>(
      `${this.apiUrl}/${id}`,
      servico
    );
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
