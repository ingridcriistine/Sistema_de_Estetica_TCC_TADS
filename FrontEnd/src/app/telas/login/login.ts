import { mostrarErro, mostrarSucesso } from '../../services/notificacao/error-popup.service';

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/login/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  carregando = false;
  mostrarSenha = false;
  erroLogin: string | null = null;

  form = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    senha: new FormControl('', [
      Validators.required,
      Validators.minLength(6)
    ])
  });

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.carregando) return;

    this.carregando = true;
    this.erroLogin = null;

    const email = this.form.controls.email.value!;
    const senha = this.form.controls.senha.value!;

    this.authService.login({ email, senha }).subscribe({
      next: () => {
        mostrarSucesso('Login realizado com sucesso.');
        this.carregando = false;
        this.router.navigate(['/home']);
      },
      error: (erro) => {
        mostrarErro('Erro ao realizar login');

        this.carregando = false;
        this.erroLogin =
          erro.error?.message ??
          'E-mail ou senha inválidos. Verifique seus dados e tente novamente.';
      }
    });
  }

  alternarVisibilidadeSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }
}
