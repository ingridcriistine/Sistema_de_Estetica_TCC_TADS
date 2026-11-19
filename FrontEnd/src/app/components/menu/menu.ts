import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MenuActions } from './components/menu-actions/menu-actions';
import { AuthService } from '../../services/login/auth.service';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-menu',
  imports: [CommonModule, MenuActions, MatIcon],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {

  constructor(private router: Router, private authService: AuthService,) { }

  menuPerfilAberto = false;
  modalPerfilAberto = false;

  alternarMenuPerfil(): void {
    this.menuPerfilAberto = !this.menuPerfilAberto;
  }

  abrirModalPerfil(): void {
    this.menuPerfilAberto = false;
    this.modalPerfilAberto = true;
  }

  sair(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}