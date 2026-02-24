import { Injectable } from '@angular/core';
import { BehaviorSubject, of } from 'rxjs';
import { PeriodType } from '../../../types';

@Injectable({ providedIn: 'root' })
export class PeriodsAdminMockService {
  private types$ = new BehaviorSubject<PeriodType[]>([
    { id: crypto.randomUUID(), name: 'Обучение', scope: 'person' },
    { id: crypto.randomUUID(), name: 'Занятость', scope: 'person' },
    { id: crypto.randomUUID(), name: 'Сезон работ', scope: 'group' },
  ]);

  list(scope?: PeriodType['scope']) {
    return this.types$.asObservable();
  }

  create(data: Omit<PeriodType, 'id'>) {
    const item: PeriodType = { ...data, id: crypto.randomUUID() };
    this.types$.next([item, ...this.types$.value]);
    return of(item);
  }

  update(id: string, patch: Partial<Omit<PeriodType, 'id'>>) {
    const next = this.types$.value.map(t => t.id === id ? { ...t, ...patch } : t);
    this.types$.next(next);
    return of(null);
  }

  delete(id: string) {
    this.types$.next(this.types$.value.filter(t => t.id !== id));
    return of(null);
  }
}
