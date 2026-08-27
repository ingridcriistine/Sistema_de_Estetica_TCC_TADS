import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MenuActions } from './components/menu-actions/menu-actions';

@Component({
  selector: 'app-menu',
  imports: [CommonModule, MenuActions],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {

  constructor(private router: Router) {}
}