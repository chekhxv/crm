import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';

import { TagEditDialogComponent, TagEditDialogResult, TemplateTag } from './dialogs/tag-edit-dialog/tag-edit-dialog.component'

type ExportFormat = 'pdf' | 'docx';

@Component({
  selector: 'app-template-upload',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,

    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatDividerModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
  ],
  templateUrl: './template-upload.component.html',
  styleUrl: './template-upload.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateUploadComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);

  // файл шаблона
  file: File | null = null;
  isDragOver = false;

  // мок — найденные теги после парсинга docx/pdf (потом заменим на API)
  tags: TemplateTag[] = [
    { id: 't1', name: 'Фамилия', source: 'db', required: true },
    { id: 't2', name: 'Имя', source: 'db', required: true },
    { id: 't3', name: 'Отчество', source: 'db', required: false },
    { id: 't4', name: 'Дата рождения', source: 'db', required: false },
  ];

  // форма страницы
  form = this.fb.group({
    title: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),

    export: this.fb.group({
      pdf: this.fb.nonNullable.control(false),
      docx: this.fb.nonNullable.control(true),
    }),

    applicability: this.fb.group({
      persons: this.fb.nonNullable.control(true),
      groups: this.fb.nonNullable.control(false),
      activities: this.fb.nonNullable.control(false),
    }),
  });

  get exportValue(): ExportFormat[] {
    const v = this.form.controls.export.getRawValue();
    const out: ExportFormat[] = [];
    if (v.pdf) out.push('pdf');
    if (v.docx) out.push('docx');
    return out;
  }

  // ---------- FILE UPLOAD UI ----------

  onBrowse(fileInput: HTMLInputElement) {
    fileInput.click();
  }

  onFilePicked(e: Event) {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0] ?? null;
    if (!f) return;

    this.setFile(f);
    input.value = ''; // чтобы повторно выбрать тот же файл
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(e: DragEvent) {
    e.preventDefault();
    this.isDragOver = false;
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragOver = false;

    const f = e.dataTransfer?.files?.[0] ?? null;
    if (!f) return;

    this.setFile(f);
  }

  removeFile() {
    this.file = null;
  }

  private setFile(f: File) {
    // тут можно добавить валидацию расширений
    // по макету: docx, pdf
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    const allowed = ['docx', 'pdf'];

    if (!allowed.includes(ext)) {
      // по-честному: показываем потом snack-bar
      alert('Нужен файл .docx или .pdf');
      return;
    }

    this.file = f;

    // TODO: после подключения API:
    // 1) отправить файл
    // 2) получить список найденных тегов
  }

  formatBytes(bytes: number): string {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const val = bytes / Math.pow(k, i);
    return `${val.toFixed(val >= 10 || i === 0 ? 0 : 1)} ${sizes[i]}`;
  }

  // ---------- TAG EDIT DIALOG ----------

  editTag(tag: TemplateTag) {
    const ref = this.dialog.open<TagEditDialogComponent, TemplateTag, TagEditDialogResult>(TagEditDialogComponent, {
      width: '640px',
      maxWidth: '92vw',
      autoFocus: false,
      data: { ...tag },
      panelClass: 'documents-dialog', // если хочешь глобально управлять стилем контейнера
    });

    ref.afterClosed().subscribe((res) => {
      if (!res) return;
      this.tags = this.tags.map((t) => (t.id === res.tag.id ? res.tag : t));
    });
  }

  // ---------- ACTIONS ----------

  save() {
    if (!this.file) {
      alert('Сначала загрузи файл шаблона');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.exportValue.length === 0) {
      alert('Выбери хотя бы один формат экспорта');
      return;
    }

    // TODO: тут будет реальный payload на API
    const payload = {
      title: this.form.controls.title.value,
      export: this.exportValue,
      applicability: this.form.controls.applicability.getRawValue(),
      tags: this.tags,
      fileName: this.file.name,
    };

    console.log('SAVE payload:', payload);
    alert('Ок, payload в консоли. Дальше подключаем API.');
  }

  cancel() {
    // TODO: router back / navigate
    history.back();
  }
}