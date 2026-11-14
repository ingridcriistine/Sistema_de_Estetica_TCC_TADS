import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HistoricoAgendamentoResponseDTO } from '../../models/historico/historico.agendamento.response.dto';

@Injectable({
  providedIn: 'root'
})
export class HistoricoAgendamentoService {

  private apiUrl = 'http://localhost:8080/historico';

  constructor(private http: HttpClient) {}

  listarHistoricoAgendamento(): Observable<HistoricoAgendamentoResponseDTO[]> {
    return this.http.get<HistoricoAgendamentoResponseDTO[]>(
      `${this.apiUrl}/agendamentos`
    );
  }
}