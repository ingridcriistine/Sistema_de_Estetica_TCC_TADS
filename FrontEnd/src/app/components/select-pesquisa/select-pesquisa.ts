import { Component, ElementRef, EventEmitter, forwardRef, HostListener, Input, Output } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export interface SelectPesquisaOption {
  label: string;
  value: any;
}

@Component({
  selector: 'app-select-pesquisa',
  imports: [MatIconModule],
  templateUrl: './select-pesquisa.html',
  styleUrl: './select-pesquisa.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectPesquisa),
      multi: true
    }
  ]
})
export class SelectPesquisa implements ControlValueAccessor {

  @Input() options: SelectPesquisaOption[] = [];
  @Input() placeholder = 'Selecione';
  @Input() searchPlaceholder = 'Pesquisar...';
  @Input() invalid = false;
  @Input() disabled = false;

  @Output() selecionado = new EventEmitter<any>();

  aberto = false;
  termo = '';
  valor: any = null;

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  @HostListener('document:click', ['$event'])
  fecharAoClicarFora(event: MouseEvent): void {
    if (this.aberto && !this.elementRef.nativeElement.contains(event.target as Node)) {
      this.aberto = false;
      this.termo = '';
    }
  }

  get opcoesFiltradas(): SelectPesquisaOption[] {
    const termo = this.termo.trim().toLowerCase();

    if (!termo) {
      return this.options;
    }

    return this.options.filter(opcao =>
      String(opcao.label ?? '').toLowerCase().includes(termo)
    );
  }

  get labelSelecionado(): string {
    if (this.valor === null || this.valor === undefined || this.valor === '') {
      return this.placeholder;
    }

    return this.options.find(opcao => this.valoresIguais(opcao.value, this.valor))?.label ?? this.placeholder;
  }

  valoresIguais(a: any, b: any): boolean {
    return a === b || String(a) === String(b);
  }

  alternar(): void {
    if (this.disabled) {
      return;
    }

    this.aberto = !this.aberto;
    this.termo = '';
  }

  selecionar(valor: any): void {
    if (this.disabled) {
      return;
    }

    this.valor = valor;
    this.onChange(valor);
    this.onTouched();
    this.selecionado.emit(valor);

    this.aberto = false;
    this.termo = '';
  }

  writeValue(value: any): void {
    this.valor = value ?? null;
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(estaDesabilitado: boolean): void {
    this.disabled = estaDesabilitado;
  }
}
