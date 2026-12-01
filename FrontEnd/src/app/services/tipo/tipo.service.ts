import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TipoResponseDTO } from '../../models/tipo/tipo-response.dto';
import { TipoDTO } from '../../models/tipo/tipo.dto';


@Injectable({
  providedIn: 'root'
})
export class TipoService {

  private apiUrl = `${environment.apiUrl}/produtos/tipos`;

  constructor(private http: HttpClient) {}

  listar(): Observable<TipoResponseDTO[]> {
    return this.http.get<TipoResponseDTO[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<TipoResponseDTO> {
    return this.http.get<TipoResponseDTO>(`${this.apiUrl}/${id}`);
  }

  buscarPorDescricao(descricao: string): Observable<TipoResponseDTO> {
    return this.http.get<TipoResponseDTO>(
      `${this.apiUrl}/buscar`,
      {
        params: {
          descricao: descricao
        }
      }
    );
  }

  cadastrar(tipo: TipoDTO): Observable<TipoResponseDTO> {
    return this.http.post<TipoResponseDTO>(
      this.apiUrl,
      tipo
    );
  }

  atualizar(
    id: number,
    tipo: TipoDTO
  ): Observable<TipoResponseDTO> {
    return this.http.put<TipoResponseDTO>(
      `${this.apiUrl}/${id}`,
      tipo
    );
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}