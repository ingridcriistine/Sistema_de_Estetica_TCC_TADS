import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Menu } from '../../components/menu/menu';
import { Table } from "../../components/table/table";


@Component({
  selector: 'app-home',
  imports: [CommonModule, Menu, Table],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  columns = [
  {
    title: 'Nome',
    field: 'nome'
  },
  {
    title: 'CPF',
    field: 'cpf'
  },
  {
    title: 'Telefone',
    field: 'telefone'
  }
];

  clientes = [
    { nome: 'Cliente 1', cpf: '123.456.789-00', telefone: '(11) 1234-5678' },
    { nome: 'Cliente 2', cpf: '987.654.321-00', telefone: '(22) 9876-5432' },
    { nome: 'Cliente 3', cpf: '456.789.123-00', telefone: '(33) 4567-8901' },
    { nome: 'Cliente 4', cpf: '321.654.987-00', telefone: '(44) 3210-9876' },
    { nome: 'Cliente 5', cpf: '789.123.456-00', telefone: '(55) 7890-1234' },
    { nome: 'Cliente 6', cpf: '654.987.321-00', telefone: '(66) 6543-2109' },
    { nome: 'Cliente 7', cpf: '987.321.654-00', telefone: '(77) 9876-5432' },
    { nome: 'Cliente 8', cpf: '123.456.789-00', telefone: '(88) 1234-5678' },
    { nome: 'Cliente 9', cpf: '456.789.123-00', telefone: '(99) 4567-8901' },
    { nome: 'Cliente 10', cpf: '321.654.987-00', telefone: '(00) 3210-9876' },
    { nome: 'Cliente 11', cpf: '789.123.456-00', telefone: '(11) 7890-1234' },
    { nome: 'Cliente 12', cpf: '654.987.321-00', telefone: '(22) 6543-2109' }
  ];
}
