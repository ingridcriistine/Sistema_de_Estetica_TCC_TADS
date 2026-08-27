import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Menu } from '../../components/menu/menu';

@Component({
  selector: 'app-home',
  imports: [CommonModule, Menu],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

}
