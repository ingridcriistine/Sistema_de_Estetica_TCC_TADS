import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClienteResponseDTO } from '../../models/cliente/cliente-response.dto';
import { ClienteDTO } from '../../models/cliente/cliente.dto';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {

  private apiUrl = `${environment.apiUrl}/clientes`;

  constructor(private http: HttpClient) {}

  listar(): Observable<ClienteResponseDTO[]> {
    return this.http.get<ClienteResponseDTO[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<ClienteResponseDTO> {
    return this.http.get<ClienteResponseDTO>(
      `${this.apiUrl}/${id}`
    );
  }

  buscarPorNome(nome: string): Observable<ClienteResponseDTO[]> {
    return this.http.get<ClienteResponseDTO[]>(
      `${this.apiUrl}/buscar`,
      {
        params: {
          nome: nome
        }
      }
    );
  }

  buscarPorCpf(cpf: string): Observable<ClienteResponseDTO> {
    return this.http.get<ClienteResponseDTO>(
      `${this.apiUrl}/buscar/cpf`,
      {
        params: {
          cpf: cpf
        }
      }
    );
  }

  cadastrar(cliente: ClienteDTO): Observable<ClienteResponseDTO> {
    return this.http.post<ClienteResponseDTO>(
      this.apiUrl,
      cliente
    );
  }

  atualizar(
    id: number,
    cliente: ClienteDTO
  ): Observable<ClienteResponseDTO> {
    return this.http.put<ClienteResponseDTO>(
      `${this.apiUrl}/${id}`,
      cliente
    );
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}