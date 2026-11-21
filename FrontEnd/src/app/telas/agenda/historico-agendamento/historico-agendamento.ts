import { Component, OnInit } from '@angular/core';
import { Menu } from '../../../components/menu/menu';
import { Table, TableColumn } from '../../../components/table/table';
import { HistoricoAgendamentoResponseDTO } from '../../../models/historico/historico.agendamento.response.dto';
import { HistoricoAgendamentoService } from '../../../services/historico/historico.agendamento.service';
import { FormsModule } from '@angular/forms';
import { TitleFilter } from '../../../components/title-filter/title-filter';
import { mostrarErro } from '../../../services/notificacao/error-popup.service';

@Component({
  selector: 'app-historico-agendamento',
  imports: [Menu, Table, FormsModule, TitleFilter],
  templateUrl: './historico-agendamento.html',
  styleUrl: './historico-agendamento.css',
})
export class HistoricoAgendamento implements OnInit {

  historico: HistoricoAgendamentoResponseDTO[] = [];
  historicoFiltrado: HistoricoAgendamentoResponseDTO[] = [];

  colunasHistorico: TableColumn[] = [
    { title: 'Data', field: 'dataAgendamento', type: 'date' },
    { title: 'Cliente', field: 'cliente' },
    { title: 'Serviço', field: 'servico' },
    { title: 'Valor', field: 'valor', type: 'currency' },
    { title: 'Desconto', field: 'desconto', type: 'currency' },
    { title: 'Valor final', field: 'valorComDesconto', type: 'currency' },
    { title: 'Pago', field: 'pago', type: 'boolean' },
    { title: 'Finalizado', field: 'finalizado', type: 'boolean' },
    { title: 'Modificação', field: 'dataModificacao', type: 'datetime', sortable: true },
    { title: 'Ação', field: 'tipoAlteracao' }
  ];

  constructor(private historicoAgendamentoService: HistoricoAgendamentoService) {}
  ngOnInit(): void {
    this.historicoAgendamentoService.listarHistoricoAgendamento().subscribe({
      next: (dados) => {
        this.historico = dados;
        this.historicoFiltrado = dados;
        
        console.log('Histórico filtrado:', this.historicoFiltrado);
      },
      error: (erro) => {
        mostrarErro('Erro ao carregar histórico:', erro);
      }
    });
  }
  
  buscar(termo: string): void {
    const pesquisa = (termo ?? '').trim().toLowerCase();
      if (!pesquisa) {
        this.historicoFiltrado = [...this.historico];
        return;
      }
    this.historicoFiltrado = this.historico.filter(item =>
      item.cliente?.toLowerCase().includes(pesquisa) ||
      item.servico?.toLowerCase().includes(pesquisa)
    );
  }
}