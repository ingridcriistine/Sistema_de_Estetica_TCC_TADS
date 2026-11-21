import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { mostrarErro } from './app/services/notificacao/error-popup.service';

bootstrapApplication(App, appConfig)
  .catch((err) => mostrarErro(err));
