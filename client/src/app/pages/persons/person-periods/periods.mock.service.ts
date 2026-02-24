import { Injectable } from '@angular/core';
import { BehaviorSubject, map, of } from 'rxjs';
import { Period, PeriodField, PeriodType } from '../../../types';

function uid() {
  return (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2));
}

@Injectable({ providedIn: 'root' })
export class PeriodsMockService {
  private types$ = new BehaviorSubject<PeriodType[]>([
    { id: 't-edu',   name: 'Обучение',     scope: 'person' },
    { id: 't-job',   name: 'Занятость',    scope: 'person' },
    { id: 't-seas',  name: 'Сезон работ',  scope: 'group' },
    { id: 't-role',  name: 'Назначение',   scope: 'person_group' },
  ]);

  private fieldsByType = new Map<string, BehaviorSubject<PeriodField[]>>([
    ['t-edu', new BehaviorSubject<PeriodField[]>([
      { id: 'org',   name: 'Учреждение', type: 'text',  column: 0, row: 0, period_type_id: 't-edu' },
      { id: 'prog',  name: 'Программа',  type: 'text',  column: 1, row: 0, period_type_id: 't-edu' },
      { id: 'format',name: 'Формат',     type: 'list',  list_id: 'list-format', column: 0, row: 1, period_type_id: 't-edu',
        options: [{ id: 'full', name: 'Очная' }, { id: 'part', name: 'Заочная' }] },
    ])],
    ['t-job', new BehaviorSubject<PeriodField[]>([
      { id: 'company', name: 'Организация', type: 'text', column: 0, row: 0, period_type_id: 't-job' },
      { id: 'role',    name: 'Должность',   type: 'text', column: 1, row: 0, period_type_id: 't-job' },
      { id: 'rate',    name: 'Занятость',   type: 'list', list_id: 'list-rate', column: 0, row: 1, period_type_id: 't-job',
        options: [{ id: 'full', name: 'Полная' }, { id: 'half', name: 'Частичная' }] },
    ])],
    ['t-seas', new BehaviorSubject<PeriodField[]>([
      { id: 'season', name: 'Сезон',    type: 'list', list_id: 'list-season', column: 0, row: 0, period_type_id: 't-seas',
        options: [{ id: 'spring', name: 'Весна' }, { id: 'summer', name: 'Лето' }, { id: 'autumn', name: 'Осень' }, { id: 'winter', name: 'Зима' }] },
      { id: 'desc',   name: 'Описание', type: 'text', column: 1, row: 0, period_type_id: 't-seas' },
    ])],
    ['t-role', new BehaviorSubject<PeriodField[]>([
      { id: 'assign', name: 'Роль/задача', type: 'text', column: 0, row: 0, period_type_id: 't-role' },
      { id: 'hours',  name: 'Часы/нед.',   type: 'number', column: 1, row: 0, period_type_id: 't-role' },
    ])],
  ]);

  private periods$ = new BehaviorSubject<Period[]>([
    { id: uid(), type_id: 't-edu', person_id: 'DEMO-PER', start_date: '2024-09-01', end_date: '2025-06-01',
      data: { org: 'Колледж №1', prog: 'Повар-кондитер', format: 'full' } },
    { id: uid(), type_id: 't-job', person_id: 'DEMO-PER', start_date: '2025-07-01', end_date: null,
      data: { company: 'ООО «Ромашка»', role: 'Кладовщик', rate: 'half' } },
    { id: uid(), type_id: 't-seas', group_id: 'DEMO-GRP', start_date: '2025-05-01', end_date: '2025-09-01',
      data: { season: 'summer', desc: 'Летний поток' } },
    { id: uid(), type_id: 't-role', person_id: 'DEMO-PER', group_id: 'DEMO-GRP', start_date: '2025-06-01', end_date: null,
      data: { assign: 'Бригадир', hours: 20 } },
  ]);

  getTypes(scope: 'person'|'group'|'person_group' = 'person') {
    return this.types$.pipe(map(arr => arr.filter(t => t.scope === scope)));
  }

  getFields(type_id: string) {
    const subj = this.fieldsByType.get(type_id);
    return subj ? subj.asObservable() : of([]);
  }

  listByPerson(person_id: string, params?: { type_id?: string; start_from?: string; start_to?: string; end_from?: string; end_to?: string; }) {
    return this.filterList({ person_id }, params);
  }

  listByGroup(group_id: string, params?: { type_id?: string; start_from?: string; start_to?: string; end_from?: string; end_to?: string; }) {
    return this.filterList({ group_id }, params);
  }

  listByPersonGroup(person_id: string, group_id: string, params?: { type_id?: string; start_from?: string; start_to?: string; end_from?: string; end_to?: string; }) {
    return this.filterList({ person_id, group_id }, params);
  }

  create(data: Omit<Period,'id'>) {
    const item: Period = { ...data, id: uid() };
    this.periods$.next([item, ...this.periods$.value]);
    return of(item);
  }

  update(id: string, patch: Partial<Period>) {
    const next = this.periods$.value.map(p => p.id === id ? { ...p, ...patch } : p);
    this.periods$.next(next);
    return of(null);
  }

  delete(id: string) {
    this.periods$.next(this.periods$.value.filter(p => p.id !== id));
    return of(null);
  }

  private filterList(by: Partial<Pick<Period,'person_id'|'group_id'>>, params?: { type_id?: string; start_from?: string; start_to?: string; end_from?: string; end_to?: string; }) {
    return this.periods$.pipe(
      map(list => list.filter(p =>
        (!by.person_id || p.person_id === by.person_id) &&
        (!by.group_id  || p.group_id  === by.group_id)
      )),
      map(list => {
        if (params?.type_id)   list = list.filter(p => p.type_id === params.type_id);
        if (params?.start_from) list = list.filter(p => !p.start_date || p.start_date >= params.start_from!);
        if (params?.start_to)   list = list.filter(p => !p.start_date || p.start_date <= params.start_to!);
        if (params?.end_from)   list = list.filter(p => !p.end_date   || p.end_date   >= params.end_from!);
        if (params?.end_to)     list = list.filter(p => !p.end_date   || p.end_date   <= params.end_to!);
        return list.sort((a,b) => (String(b.start_date||'') + String(b.end_date||''))
                               .localeCompare(String(a.start_date||'') + String(a.end_date||'')));
      })
    );
  }
}
