import { ErrorHandler, Injectable, inject, signal } from '@angular/core';

const MENSAGEM_PADRAO = 'Ocorreu um erro inesperado. Tente novamente.';
const MENSAGEM_SUCESSO_PADRAO = 'Operação realizada com sucesso.';
const DURACAO_TOAST_MS = 5000;

const MENSAGENS_POR_STATUS: Record<number, string> = {
  400: 'Verifique os dados informados e tente novamente.',
  401: 'Sua sessão expirou. Faça login novamente.',
  403: 'Você não tem permissão para acessar este recurso.',
  404: 'O registro solicitado não foi encontrado.',
  500: 'Erro interno do servidor. Tente novamente mais tarde.',
  502: 'O servidor está indisponível no momento. Tente novamente mais tarde.',
  503: 'O servidor está indisponível no momento. Tente novamente mais tarde.'
};

export type TipoToast = 'erro' | 'sucesso';

export interface ToastNotificacao {
  id: number;
  tipo: TipoToast;
  mensagem: string;
}

const toastErro = signal<ToastNotificacao | null>(null);
const toastSucesso = signal<ToastNotificacao | null>(null);

const timers: Record<TipoToast, ReturnType<typeof setTimeout> | undefined> = {
  erro: undefined,
  sucesso: undefined
};

const proximosIds: Record<TipoToast, number> = { erro: 0, sucesso: 0 };

function signalDoTipo(tipo: TipoToast) {
  return tipo === 'erro' ? toastErro : toastSucesso;
}

function mensagemPadrao(tipo: TipoToast): string {
  return tipo === 'erro' ? MENSAGEM_PADRAO : MENSAGEM_SUCESSO_PADRAO;
}

function agendarFechamento(tipo: TipoToast): void {
  const timer = timers[tipo];
  if (timer !== undefined) {
    clearTimeout(timer);
  }
  timers[tipo] = setTimeout(() => {
    signalDoTipo(tipo).set(null);
    timers[tipo] = undefined;
  }, DURACAO_TOAST_MS);
}

function exibir(tipo: TipoToast, mensagem: string): void {
  signalDoTipo(tipo).set({
    id: ++proximosIds[tipo],
    tipo,
    mensagem: mensagem.trim() || mensagemPadrao(tipo)
  });
  agendarFechamento(tipo);
}

function fechar(tipo: TipoToast): void {
  const timer = timers[tipo];
  if (timer !== undefined) {
    clearTimeout(timer);
  }
  timers[tipo] = undefined;
  signalDoTipo(tipo).set(null);
}

export function mostrarErro(erro: unknown, fallback?: string): void {
  exibir('erro', extrairMensagem(erro, fallback));
}

export function mostrarSucesso(mensagem: string): void {
  exibir('sucesso', mensagem);
}

export function fecharErro(): void {
  fechar('erro');
}

export function fecharSucesso(): void {
  fechar('sucesso');
}

@Injectable({ providedIn: 'root' })
export class ErrorPopupService {

  readonly toastErro = toastErro;
  readonly toastSucesso = toastSucesso;
  readonly duracao = DURACAO_TOAST_MS;

  mostrarErro(erro: unknown, fallback?: string): void {
    exibir('erro', extrairMensagem(erro, fallback));
  }

  mostrarSucesso(mensagem: string): void {
    exibir('sucesso', mensagem);
  }

  fechar(): void {
    fechar('erro');
  }

  fecharErro(): void {
    fechar('erro');
  }

  fecharSucesso(): void {
    fechar('sucesso');
  }
}

@Injectable()
export class PopupErrorHandler extends ErrorHandler {

  private readonly popup = inject(ErrorPopupService);

  override handleError(erro: unknown): void {
    super.handleError(erro);
    this.popup.mostrarErro(erro);
  }
}

function extrairMensagem(erro: unknown, fallback = MENSAGEM_PADRAO): string {
  if (typeof erro === 'string' && erro.trim()) {
    return erro.trim();
  }

  if (!erro || typeof erro !== 'object') {
    return fallback;
  }

  const e = erro as {
    status?: number;
    error?: unknown;
    message?: unknown;
    mensagem?: unknown;
  };

  if (e.error && typeof e.error === 'object') {
    const corpo = e.error as {
      message?: unknown;
      mensagem?: unknown;
      error?: unknown;
      error_description?: unknown;
    };
    if (typeof corpo.message === 'string' && corpo.message.trim()) {
      return corpo.message.trim();
    }
    if (typeof corpo.mensagem === 'string' && corpo.mensagem.trim()) {
      return corpo.mensagem.trim();
    }
    if (typeof corpo.error_description === 'string' && corpo.error_description.trim()) {
      return corpo.error_description.trim();
    }
    if (typeof corpo.error === 'string' && corpo.error.trim()) {
      const mensagemStatus = e.status === undefined
        ? undefined
        : MENSAGENS_POR_STATUS[e.status];
      return mensagemStatus ?? corpo.error.trim();
    }
  }

  if (typeof e.error === 'string' && e.error.trim()) {
    return e.error.trim();
  }

  if (e.status === 0) {
    return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
  }

  if (typeof e.message === 'string' && e.message.trim() && !e.message.startsWith('Http failure response')) {
    return e.message.trim();
  }

  if (typeof e.mensagem === 'string' && e.mensagem.trim()) {
    return e.mensagem.trim();
  }

  return fallback;
}
