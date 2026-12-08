import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardCategoriaDTO } from '../../models/financeiro/dashboard.categoria.dto';
import { DashboardServicoDTO } from '../../models/financeiro/dashboard.servico.dto';
import { environment } from '../../../environments/environment';
import { DashboardMensalCategoriaDTO } from '../../models/financeiro/dashboard.mensal.categoria.dto';
import { DashboardPeriodoDTO } from '../../models/financeiro/dashboard.periodo.dto';

@Injectable({
  providedIn: 'root'
})
export class DashboardFinanceiroService {

  private http = inject(HttpClient);

private apiUrl = `${environment.apiUrl}/dashboard-financeiro`;

  buscarPeriodoPadrao(): Observable<DashboardPeriodoDTO> {
    return this.http.get<DashboardPeriodoDTO>(`${this.apiUrl}/periodo-padrao`);
  }

  buscarPorCategoria(dataInicial: string, dataFim: string): Observable<DashboardCategoriaDTO[]> {

    const params = new HttpParams()
      .set('dataInicial', dataInicial)
      .set('dataFim', dataFim);

    return this.http.get<DashboardCategoriaDTO[]>(
      `${this.apiUrl}/categorias`,
      { params }
    );
  }

  buscarPorServico(dataInicial: string, dataFim: string): Observable<DashboardServicoDTO[]> {
    const params = new HttpParams()
      .set('dataInicial', dataInicial)
      .set('dataFim', dataFim);

    return this.http.get<DashboardServicoDTO[]>(
      `${this.apiUrl}/servicos`,
      { params }
    );
  }

  buscarMensalPorCategoria(dataInicial: string,dataFim: string): Observable<DashboardMensalCategoriaDTO[]> {
    return this.http.get<DashboardMensalCategoriaDTO[]>(
      `${this.apiUrl}/mensal-categorias`,
      {
        params: {
          dataInicial,
          dataFim
        }
      }
    );
  }
}