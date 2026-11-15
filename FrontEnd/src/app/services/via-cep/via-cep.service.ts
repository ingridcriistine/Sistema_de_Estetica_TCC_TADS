
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ViaCepResponseDTO } from '../../models/via-cep/via-cep-response.dto';

@Injectable({
  providedIn: 'root'
})
export class ViaCepService {

  private apiUrl = `${environment.apiUrl}/cep`;

  constructor(private http: HttpClient) {}

  buscarPorCep(cep: string): Observable<ViaCepResponseDTO> {
    const cepLimpo = cep.replace(/\D/g, '');

    return this.http.get<ViaCepResponseDTO>(
      `${this.apiUrl}/${cepLimpo}`
    );
  }
}
