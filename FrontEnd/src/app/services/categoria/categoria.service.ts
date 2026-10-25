import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

import { CategoriaDTO } from '../../models/categoria/categoria.dto';
import { CategoriaResponseDTO } from '../../models/categoria/categoria-response.dto';

@Injectable({
    providedIn: 'root'
})
export class CategoriaService {

    private apiUrl = `${environment.apiUrl}/servicos/categorias`;

    constructor(private http: HttpClient) { }

    listar(): Observable<CategoriaResponseDTO[]> {
        return this.http.get<CategoriaResponseDTO[]>(this.apiUrl);
    }

    buscarPorId(id: number): Observable<CategoriaResponseDTO> {
        return this.http.get<CategoriaResponseDTO>(`${this.apiUrl}/${id}`);
    }

    buscarPorDescricao(descricao: string): Observable<CategoriaResponseDTO> {
        return this.http.get<CategoriaResponseDTO>(
            `${this.apiUrl}/buscar`,
            {
                params: {
                    descricao: descricao
                }
            }
        );
    }

    cadastrar(categoria: CategoriaDTO): Observable<CategoriaResponseDTO> {
        return this.http.post<CategoriaResponseDTO>(
            this.apiUrl,
            categoria
        );
    }

    atualizar(
        id: number,
        categoria: CategoriaDTO
    ): Observable<CategoriaResponseDTO> {
        return this.http.put<CategoriaResponseDTO>(
            `${this.apiUrl}/${id}`,
            categoria
        );
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${id}`
        );
    }
}