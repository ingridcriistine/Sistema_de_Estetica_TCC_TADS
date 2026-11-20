import { Component, HostListener, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  ErrorPopupService,
  ToastNotificacao
} from '../../services/notificacao/error-popup.service';

@Component({
  selector: 'app-error-popup',
  imports: [MatIconModule],
  templateUrl: './error-popup.html',
  styleUrl: './error-popup.css'
})
export class ErrorPopup {

  readonly popup = inject(ErrorPopupService);

  get erros(): ToastNotificacao[] {
    const toast = this.popup.toastErro();
    return toast ? [toast] : [];
  }

  get sucessos(): ToastNotificacao[] {
    const toast = this.popup.toastSucesso();
    return toast ? [toast] : [];
  }

  @HostListener('document:keydown.escape')
  fecharComEscape(): void {
    this.popup.fecharErro();
    this.popup.fecharSucesso();
  }
}
