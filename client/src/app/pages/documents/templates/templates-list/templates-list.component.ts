import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild, inject } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReplaySubject, takeUntil } from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { DocumentsApiService } from '../../../../features/documents/documents.api.service';
import { DocumentTemplate, EntityTypeId } from '../../../../features/documents/documents.types';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

type TemplateAny = DocumentTemplate;

@Component({
  selector: 'app-documents-templates-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatCheckboxModule,
    MatInputModule,
    MatFormFieldModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSnackBarModule,
  ],
  templateUrl: './templates-list.component.html',
  styleUrls: ['./templates-list.component.css'],
})
export class DocumentsTemplatesListComponent implements OnInit, OnDestroy {
  private destroyed$ = new ReplaySubject<boolean>(1);

  private documentsApi = inject(DocumentsApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  @Input() embedded = false;
  @Input() entityTypeIdInput: EntityTypeId | null = null;
  @Input() entityIdInput: string | null = null;
  @Input() searchQueryInput: string | null = null;
  @Input() returnUrlInput: string | null = null;

  @Output() back = new EventEmitter<void>();

  @ViewChild('filterTrigger') filterTrigger?: MatMenuTrigger;

  isLoading = false;

  entityTypeId: EntityTypeId | null = null;
  entityId: string | null = null;
  searchQuery: string | null = null;
  returnUrl: string | null = null;

  searchCtrl = new FormControl<string>('', { nonNullable: true });

  filterAvailable = true;
  filterUnavailable = true;

  templates: TemplateAny[] = [];
  filteredTemplates: TemplateAny[] = [];
  pagedTemplates: TemplateAny[] = [];

  selectedIds = new Set<string>();

  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [10, 20, 50];

  activeRow: TemplateAny | null = null;
  activeReasonRow: TemplateAny | null = null;

  maxTags = 4;

  ngOnInit(): void {
    if (this.embedded) {
      this.entityTypeId = this.entityTypeIdInput;
      this.entityId = this.entityIdInput;
      this.searchQuery = this.canonSearchQuery(this.searchQueryInput);
      this.returnUrl = this.returnUrlInput;

      this.load();
      this.searchCtrl.valueChanges.pipe(takeUntil(this.destroyed$)).subscribe(() => this.applyFilters());
      return;
    }

    this.route.queryParamMap.pipe(takeUntil(this.destroyed$)).subscribe((params) => {
      const rawType = params.get('entityTypeId') ?? params.get('entityType');
      const parsed = rawType ? Number(rawType) : NaN;
      this.entityTypeId = Number.isFinite(parsed) ? (parsed as EntityTypeId) : null;

      this.entityId = params.get('entityId');
      this.searchQuery = this.canonSearchQuery(params.get('searchQuery'));
      this.returnUrl = params.get('returnUrl');

      this.load();
    });

    this.searchCtrl.valueChanges.pipe(takeUntil(this.destroyed$)).subscribe(() => this.applyFilters());
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  load(): void {
    this.isLoading = true;

    const q = this.searchQuery;

    if (!q) {
      this.documentsApi.getTemplates()
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (all) => {
            this.templates = all;
            this.applyFilters();
            this.isLoading = false;
          },
          error: (err) => {
            console.error(err);
            this.isLoading = false;
          },
        });
      return;
    }

    forkJoin({
      all: this.documentsApi.getTemplates(),
      okNames: this.documentsApi.getTemplateNamesForWithFallback(q),
    })
      .pipe(
        map(({ all, okNames }) => this.mergeAvailability(all, okNames, q)),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: (arr) => {
          this.templates = arr;
          this.applyFilters();
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          this.snackBar.open('Не удалось загрузить список шаблонов', 'OK', { duration: 3500 });
        },
      });
  }

  private mergeAvailability(all: TemplateAny[], okNames: string[], q: string): TemplateAny[] {
    const okSet = new Set(okNames.map((n) => String(n).toLowerCase().trim()));
    const reason = this.reasonByContext(q);

    return all.map((t) => {
      const nameKey = String((t as any)?.name ?? '').toLowerCase().trim();
      const isOk = okSet.has(nameKey);

      return {
        ...t,
        is_available: isOk,
        unavailable_reason: isOk ? null : ((t as any).unavailable_reason ?? reason),
      };
    });
  }

  private reasonByContext(q: string): string {
    const s = q.toLowerCase();
    if (s.includes('group')) return 'Шаблон не применим к группам.';
    if (s.includes('person')) return 'Шаблон не применим к людям.';
    return 'Шаблон недоступен в текущем контексте.';
  }

  applyFilters(): void {
    const source = Array.isArray(this.templates) ? this.templates : [];
    const q = (this.searchCtrl.value || '').toLowerCase().trim();

    this.filteredTemplates = source.filter((t: any) => {
      const name = String(t?.name ?? '').toLowerCase();
      const matchesSearch = !q || name.includes(q);

      const available = this.isTemplateAvailable(t);
      const matchesAvail =
        (available && this.filterAvailable) || (!available && this.filterUnavailable);

      return matchesSearch && matchesAvail;
    });

    const pages = this.pagesCount;
    if (this.pageIndex > pages - 1) this.pageIndex = Math.max(0, pages - 1);

    this.refreshPage();
  }

  onToggleAvailabilityFilters(): void {
    this.applyFilters();
  }

  refreshPage(): void {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    this.pagedTemplates = this.filteredTemplates.slice(start, end);
  }

  onPageSizeChange(e: MatSelectChange): void {
    const v = Number(e.value);
    if (!Number.isFinite(v) || v <= 0) return;
    this.pageSize = v;
    this.pageIndex = 0;
    this.refreshPage();
  }

  isSelected(t: TemplateAny): boolean {
    return this.selectedIds.has(t.id);
  }

  toggleRow(t: TemplateAny, checked: boolean): void {
    if (checked) this.selectedIds.add(t.id);
    else this.selectedIds.delete(t.id);
  }

  toggleAllOnPage(checked: boolean): void {
    for (const t of this.pagedTemplates) {
      if (checked) this.selectedIds.add(t.id);
      else this.selectedIds.delete(t.id);
    }
  }

  get selectedCount(): number {
    return this.selectedIds.size;
  }

  areAllOnPageSelected(): boolean {
    return !!this.pagedTemplates.length && this.pagedTemplates.every((t) => this.isSelected(t));
  }

  areSomeOnPageSelected(): boolean {
    return this.pagedTemplates.some((t) => this.isSelected(t));
  }

  isMasterIndeterminate(): boolean {
    return this.areSomeOnPageSelected() && !this.areAllOnPageSelected();
  }

  goBack(): void {
    if (this.embedded) {
      this.back.emit();
      return;
    }

    if (this.returnUrl) {
      this.router.navigateByUrl(this.returnUrl);
      return;
    }

    history.back();
  }

  openUpload(): void {
    this.router.navigate(['/documents/templates/new'], {
      queryParams: {
        entityTypeId: this.entityTypeId,
        entityId: this.entityId,
        searchQuery: this.searchQuery,
        returnUrl: this.returnUrl ?? this.router.url,
      },
    });
  }

  openRowMenu(row: TemplateAny): void {
    this.activeRow = row;
  }

  openReasonMenu(row: TemplateAny): void {
    this.activeReasonRow = row;
  }

  createFromTemplate(t: TemplateAny): void {
    if (!this.isTemplateAvailable(t)) return;

    this.router.navigate(['/documents/generate'], {
      queryParams: {
        template: t.name,              // или t.id — как у бэка
        entityTypeId: this.entityTypeId,
        entityId: this.entityId,
        returnUrl: this.returnUrl ?? this.router.url,
      },
    });
  }

  editActive(): void {
    const t = this.activeRow ?? this.activeReasonRow;
    if (!t) return;
    this.snackBar.open(`Редактирование "${t.name}" — подключим маршрут/модуль`, 'OK', { duration: 2500 });
  }

  downloadActive(): void {
    const t = this.activeRow;
    if (!t) return;

    this.documentsApi.downloadTemplate(t.id).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${t.name}.docx`; // или x.objectName если есть
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.snackBar.open('Не удалось скачать шаблон', 'OK', { duration: 2500 }),
    });
  }

  deleteActive(): void {
    const t = this.activeRow;
    if (!t) return;

    const ok = confirm(`Удалить шаблон "${t.name}"?`);
    if (!ok) return;

    this.documentsApi.deleteTemplate(t.id).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.snackBar.open('Шаблон удалён', 'OK', { duration: 2000 });
        this.selectedIds.delete(t.id);
        this.load();
      },
      error: () => this.snackBar.open('Не удалось удалить шаблон', 'OK', { duration: 2500 }),
    });
  }

  deleteSelected(): void {
    if (!this.selectedCount) return;
    const ok = confirm(`Удалить выбранные шаблоны: ${this.selectedCount}?`);
    if (!ok) return;
    this.snackBar.open('Удаление — подключим API (bulk delete)', 'OK', { duration: 2500 });
  }

  isTemplateAvailable(t: TemplateAny): boolean {
    const v: any = (t as any).is_available ?? (t as any).available;
    if (typeof v === 'boolean') return v;
    return true;
  }

  getUnavailableReason(t: TemplateAny): string | null {
    return ((t as any).unavailable_reason || null) as string | null;
  }

  getTags(t: TemplateAny): string[] {
    const tags = ((t as any).tags || []) as string[];
    return Array.isArray(tags) ? tags : [];
  }

  getUpdatedAt(t: TemplateAny): string | null {
    const raw = ((t as any).updatedAt || (t as any).updated_at || null) as string | null;
    return this.formatDateTime(raw);
  }

  private formatDateTime(raw: string | null): string | null {
    if (!raw) return null;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  private canonSearchQuery(raw: string | null): string | null {
    if (!raw) return null;
    return String(raw).trim();
  }

  get totalCount(): number {
    return this.filteredTemplates.length;
  }

  get pagesCount(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }


}