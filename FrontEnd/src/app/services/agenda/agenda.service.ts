import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

import { AgendaDTO } from '../../models/agenda/agenda.dto';
import { AgendaResponseDTO } from '../../models/agenda/agenda-response.dto';

@Injectable({
    providedIn: 'root'
})
export class AgendaService {

    private apiUrl = `${environment.apiUrl}/agendamentos`;

    constructor(private http: HttpClient) { }

    listar(): Observable<AgendaResponseDTO[]> {
        return this.http.get<AgendaResponseDTO[]>(this.apiUrl);
    }

    buscarPorId(id: number): Observable<AgendaResponseDTO> {
        return this.http.get<AgendaResponseDTO>(`${this.apiUrl}/${id}`);
    }

    buscarPorCLiente(idCliente: number): Observable<AgendaResponseDTO> {
        return this.http.get<AgendaResponseDTO>(
            `${this.apiUrl}/cliente/${idCliente}`,
            {
                params: {
                    idCliente: idCliente
                }
            }
        );
    }

    buscarPorServico(idServico: number): Observable<AgendaResponseDTO> {
        return this.http.get<AgendaResponseDTO>(
            `${this.apiUrl}/servico/${idServico}`,
            {
                params: {
                    idServico: idServico
                }
            }
        );
    }

    buscarPorData(data: string): Observable<AgendaResponseDTO> {
        return this.http.get<AgendaResponseDTO>(
            `${this.apiUrl}/data`,
            {
                params: {
                    data: data
                }
            }
        );
    }

    buscarPorPeriodo(dataInicio: string, dataFim: string): Observable<AgendaResponseDTO> {
        return this.http.get<AgendaResponseDTO>(
            `${this.apiUrl}/periodo`,
            {
                params: {
                    dataInicio: dataInicio,
                    dataFim: dataFim
                }
            }
        );
    }

    cadastrar(agendamento: AgendaDTO): Observable<AgendaResponseDTO> {
        return this.http.post<AgendaResponseDTO>(
            this.apiUrl,
            agendamento
        );
    }

    atualizar(
        id: number,
        agendamento: AgendaDTO
    ): Observable<AgendaResponseDTO> {
        return this.http.put<AgendaResponseDTO>(
            `${this.apiUrl}/${id}`,
            agendamento
        );
    }

    excluir(id: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${id}`
        );
    }
}