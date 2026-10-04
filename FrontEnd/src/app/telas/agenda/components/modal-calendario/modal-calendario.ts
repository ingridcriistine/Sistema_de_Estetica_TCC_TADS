import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

interface CalendarDay {
  date: Date;
  day: number;
  currentMonth: boolean;
}

@Component({
  selector: 'app-modal-calendario',
  imports: [CommonModule, MatIconModule],
  templateUrl: './modal-calendario.html',
  styleUrl: './modal-calendario.css'
})
export class ModalCalendario {

  @Input() dataSelecionada: Date = new Date();

  @Output() selecionar = new EventEmitter<Date>();

  @Output() fechar = new EventEmitter<void>();

  mesAtual = new Date();

  semanas: CalendarDay[][] = [];

  ngOnInit() {
    this.mesAtual = new Date(this.dataSelecionada);
    this.gerarCalendario();
  }

  gerarCalendario() {

    const primeiroDia = new Date(
      this.mesAtual.getFullYear(),
      this.mesAtual.getMonth(),
      1
    );

    const ultimoDia = new Date(
      this.mesAtual.getFullYear(),
      this.mesAtual.getMonth() + 1,
      0
    );

    let primeiroDiaSemana = primeiroDia.getDay();

    primeiroDiaSemana = primeiroDiaSemana === 0
      ? 6
      : primeiroDiaSemana - 1;

    const dias: CalendarDay[] = [];

    for (let i = primeiroDiaSemana; i > 0; i--) {

      const data = new Date(
        this.mesAtual.getFullYear(),
        this.mesAtual.getMonth(),
        1 - i
      );

      dias.push({
        date: data,
        day: data.getDate(),
        currentMonth: false
      });
    }

    for (let i = 1; i <= ultimoDia.getDate(); i++) {

      const data = new Date(
        this.mesAtual.getFullYear(),
        this.mesAtual.getMonth(),
        i
      );

      dias.push({
        date: data,
        day: i,
        currentMonth: true
      });
    }

    const diasRestantes = 42 - dias.length;

    for (let i = 1; i <= diasRestantes; i++) {

      const data = new Date(
        this.mesAtual.getFullYear(),
        this.mesAtual.getMonth() + 1,
        i
      );

      dias.push({
        date: data,
        day: data.getDate(),
        currentMonth: false
      });
    }

    this.semanas = [];

    for (let i = 0; i < dias.length; i += 7) {
      this.semanas.push(dias.slice(i, i + 7));
    }
  }

  mesAnterior() {

    this.mesAtual = new Date(
      this.mesAtual.getFullYear(),
      this.mesAtual.getMonth() - 1,
      1
    );

    this.gerarCalendario();
  }

  proximoMes() {

    this.mesAtual = new Date(
      this.mesAtual.getFullYear(),
      this.mesAtual.getMonth() + 1,
      1
    );

    this.gerarCalendario();
  }

  selecionarSemana(semana: CalendarDay[]) {

    const primeiroDia = semana[0].date;

    const segunda = new Date(primeiroDia);

    const dia = segunda.getDay();

    const diferenca = dia === 0
      ? -6
      : 1 - dia;

    segunda.setDate(segunda.getDate() + diferenca);

    segunda.setHours(0, 0, 0, 0);

    this.selecionar.emit(segunda);
  }

  semanaSelecionada(semana: CalendarDay[]): boolean {

    const inicioSelecionado = this.inicioDaSemana(
      this.dataSelecionada
    );

    const inicioSemana = this.inicioDaSemana(
      semana[0].date
    );

    return this.mesmaData(
      inicioSelecionado,
      inicioSemana
    );
  }

  hoje(data: Date): boolean {

    const agora = new Date();

    return this.mesmaData(data, agora);
  }

  mesmaData(data1: Date, data2: Date): boolean {

    return data1.getFullYear() === data2.getFullYear() &&
      data1.getMonth() === data2.getMonth() &&
      data1.getDate() === data2.getDate();
  }

  inicioDaSemana(data: Date): Date {

    const resultado = new Date(data);

    const dia = resultado.getDay();

    const diferenca = dia === 0
      ? -6
      : 1 - dia;

    resultado.setDate(
      resultado.getDate() + diferenca
    );

    resultado.setHours(0, 0, 0, 0);

    return resultado;
  }

  nomeMes(): string {

    return this.mesAtual.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  }

  fecharModal() {
    this.fechar.emit();
  }
}