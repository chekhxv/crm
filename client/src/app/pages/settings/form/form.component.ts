import {
  Component,
  OnInit,
  OnDestroy,
  inject
} from '@angular/core';
import {
  catchError,
  forkJoin,
  of,
  ReplaySubject,
  takeUntil
} from 'rxjs';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDropList,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog } from '@angular/material/dialog';

import { HttpService } from '../../../services/http.service';
import { FieldFormDialogComponent } from './field-form-dialog/field-form-dialog.component';
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component';

import { Field, FormCode } from '../../../types';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [
    CdkDropList,
    CdkDrag,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './form.component.html',
  styleUrl: './form.component.css'
})

export class FormComponent implements OnInit, OnDestroy {
  private readonly http = inject(HttpService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly loc = inject(Location);
  readonly dialog = inject(MatDialog);
  private static readonly MAX_COLS = 5;
  private readonly cdr = inject(ChangeDetectorRef);

  private destroyed$ = new ReplaySubject<boolean>(1);

  code!: FormCode;
  typeId: string | null = null;
  type: any = null;

  sections: any[] = [];
  fieldsAll: any[] = [];
  fieldsNull: any[] = [];

  /** для навигации «назад» */
  private readonly canGoBack = !!this.router.getCurrentNavigation()?.previousNavigation;

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntil(this.destroyed$))
      .subscribe((p) => {
        const c = p.get('code');
        const t = p.get('type');
        if (!c || t === null) { this.goBack(); return; }
        this.code = c as FormCode;
        this.typeId = t === 'null' ? null : t;
        this.loadData();
      });
  }
  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  get paramCode(): 'person' | 'group' | 'period' {
    if (this.code === 'person') return 'person';
    if (this.code === 'period') return 'period';
    return 'group';
  }
  get codeName(): string {
    return ({ person: 'Люди', group: 'Группы', person_group: 'Член группы', period: 'Периоды' } as const)[this.code] ?? '';
  }
  get typeName(): string { return this.typeId ? (this.type?.name ?? '') : 'Основная информация'; }

  private loadData(): void {
    const params: any = { is_field: true };
    params[`${this.paramCode}_type_id`] = String(this.typeId);

    forkJoin({
      fields: this.http.fetch(`${this.code}_fields`, params).pipe(catchError(() => of([]))),
      sections: this.http.fetch(`${this.code}_sections`).pipe(catchError(() => of([]))),
      type: this.typeId
        ? this.http.fetchById(`${this.code}_types`, this.typeId).pipe(catchError(() => of(null)))
        : of(null)
    })
      .pipe(takeUntil(this.destroyed$))
      .subscribe(({ sections, fields, type }) => {
        this.type = type;
        this.fieldsAll = fields;

        /* секции, в которых реально есть поля */
        this.sections = sections
          .filter((s: any) => fields.find((f: any) => f.section_id === s.id))
          .sort(this.fieldsSort);

        this.sections.forEach((s) =>
          s.fields = this.getFieldsBySection(s.id).sort(this.fieldsSort)
        );

        this.fieldsNull = this.getFieldsBySection().sort(this.fieldsSort);
      });
  }

  private fieldsSort(a: Field, b: Field): number {
    return a.row === b.row ? (a.col ?? 0) - (b.col ?? 0) : (a.row ?? 0) - (b.row ?? 0);
  }
  private getFieldsBySection(sectionId?: string): Field[] {
    return !sectionId
      ? this.fieldsAll.filter((f) => !f.section_id)
      : this.fieldsAll.filter((f) => f.section_id === sectionId);
  }

  getConnectTo(i: number): string[] {
    return Array.from({ length: this.sections.length + 1 }, (_, idx) => `list-${idx}`)
      .filter((id) => id !== `list-${i}`);
  }

  drop(ev: CdkDragDrop<any[]>): void {
    if (ev.previousContainer === ev.container) {
      moveItemInArray(ev.container.data, ev.previousIndex, ev.currentIndex);
    } else {
      transferArrayItem(
        ev.previousContainer.data,
        ev.container.data,
        ev.previousIndex,
        ev.currentIndex
      );
    }
    this.updateFieldRowsAndCols(this.fieldsNull, null);
    this.sections.forEach((s) => this.updateFieldRowsAndCols(s.fields, s.id));
  }

  sectionsDrop(ev: CdkDragDrop<any[][]>): void {
    moveItemInArray(this.sections, ev.previousIndex, ev.currentIndex);
    this.sections.forEach((s, idx) => { s.row = idx; this.updateSection(s); });
  }

  private updateFieldRowsAndCols(fields: Field[], sectionId: string | null): void {
    fields.forEach((fld, idx) => {
      fld.col = (idx % 5) as 0 | 1 | 2 | 3 | 4;
      fld.row = Math.floor(idx / 5);
      fld.section_id = sectionId;

      if (fld.id) this.updateField(fld);
    });
  }


  addSection(): void {
    const sec = { row: this.sections.length, name: '' };
    this.http.create(`${this.code}_sections`, sec)
      .pipe(takeUntil(this.destroyed$))
      .subscribe((v) => this.sections.push({ ...sec, ...v, fields: [] }));
  }
  editSection(ev: Event, sec: any): void {
    sec.name = (ev.target as HTMLInputElement).value;
    this.updateSection(sec);
  }
  deleteSection(sec: any): void {
    this.http.delete(`${this.code}_sections`, sec.id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe(() => {
        this.fieldsNull.push(...sec.fields);
        sec.fields.forEach((f: any) => (f.section_id = null));
        this.sections = this.sections.filter((s) => s !== sec);
      });
  }
  private updateSection(sec: any): void {
    this.http.update(`${this.code}_sections`, sec.id, sec)
      .pipe(takeUntil(this.destroyed$))
      .subscribe();
  }

  addField(sectionIdx: number | null): void {
    const target = sectionIdx === null
      ? this.fieldsNull
      : this.sections[sectionIdx].fields;



    const idx = target.length;
    const row = Math.floor(idx / 5);
    const col = (idx % 5) as 0 | 1 | 2 | 3 | 4;

    const f: any = {
      name: '',
      type: 'text',
      is_required: false,
      is_auto: false,
      is_multi: false,
      is_hidden: false,
      is_field: true,
      row,
      col,
      section_id: sectionIdx === null ? null : this.sections[sectionIdx].id
    };
    f[`${this.paramCode}_type_id`] = this.typeId;

    this.http.create(`${this.code}_fields`, f)
      .pipe(takeUntil(this.destroyed$))
      .subscribe((res) => {
        f.id = res.id;                    // ← настоящий id

        target.push(f);                   // кладём в UI

        this.updateFieldRowsAndCols(
          target,
          sectionIdx === null ? null : this.sections[sectionIdx].id
        );
      });
  }


  editField(f: Field): void {
      const dlg = this.dialog.open(FieldFormDialogComponent, { data: { ...f } });

      dlg.afterClosed()
        .pipe(takeUntil(this.destroyed$))
        .subscribe((res: Partial<Field> | undefined) => {
        if (!res) return;
        

      const { id, ...patch } = res as any;   // выкинули id из патча
      Object.assign(f, patch);

      // дальше как было
      if (f.section_id) {
        const sec = this.sections.find(s => s.id === f.section_id);
        if (sec) sec.fields = [...sec.fields];
      } else {
        this.fieldsNull = [...this.fieldsNull];
      }

      this.cdr.detectChanges();
      this.updateField(f);
    });
  }

  

  deleteField(f: Field): void {
    console.log('DELETE CLICK', f?.id);
    if (!f?.id) return;
    const dlg = this.dialog.open(ConditionDialogComponent, {
      data: { title: 'Удаление поля', body: `Удалить «${f.name || 'Без названия'}»?`, accept: 'Удалить' }
    });
    dlg.afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;
      this.http.delete(`${this.code}_fields`, f.id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe(() => {
          if (f.section_id) {
            const sec = this.sections.find((s) => s.id === f.section_id);
            if (sec) sec.fields = sec.fields.filter((x: any) => x.id !== f.id);
          } else {
            this.fieldsNull = this.fieldsNull.filter((x) => x.id !== f.id);
          }
        });
    });
  }



  private updateField(f: Field): void {
    if (!f?.id) return; // 🔥 стоп если id нет
    this.http.update(`${this.code}_fields`, f.id, f)
      .pipe(takeUntil(this.destroyed$))
      .subscribe();
  }

  goBack(): void {
    this.canGoBack ? this.loc.back() : this.router.navigate(['..'], { relativeTo: this.route });
  }
}
