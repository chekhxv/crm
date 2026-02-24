import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import ruLocale from '@angular/common/locales/ru';
import ruLocaleExtra from '@angular/common/locales/extra/ru';
import { registerLocaleData } from '@angular/common';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { ru } from 'date-fns/locale';

import { routes } from './app.routes';
import { TokenInterceptor } from './classes/token.interceptor';



registerLocaleData(ruLocale, 'ru', ruLocaleExtra);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideHttpClient(
      withInterceptorsFromDi()
    ),
    {
      provide: HTTP_INTERCEPTORS,
      multi: true,
      useClass: TokenInterceptor
    },
    { provide: MAT_DATE_LOCALE, useValue: ru },
    provideDateFnsAdapter(),
  ]
};
