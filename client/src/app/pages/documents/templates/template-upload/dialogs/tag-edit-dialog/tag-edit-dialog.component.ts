import { CommonModule } from '@angular/common';
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export type TagSource = 'const' | 'user_input' | 'db' | 'default';

export interface TemplateTag {
  id: string;
  name: string;
  source: TagSource;
  required: boolean;

  // расширения под модалку (потом пригодятся для API)
  inputType?: 'text' | 'textarea' | 'date';
  outputFormat?: string;

  dbObject?: 'persons' | 'groups' | 'activities';
  dbField?: string;

  canChangeOnGenerate?: boolean;

  // морфология
  gender?: 'female' | 'male' | 'any';
  gramCase?: 'nom' | 'gen' | 'dat' | 'acc' | 'ins' | 'pre' | 'any';
  gramNumber?: 'single' | 'plural' | 'any';

  value?: string; // const/default
}

export interface TagEditDialogResult {
  tag: TemplateTag;
}

@Component({
  selector: 'app-tag-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,

    MatDialogModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './tag-edit-dialog.component.html',
  styleUrl: './tag-edit-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagEditDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<TagEditDialogComponent, TagEditDialogResult | null>);
  readonly data = inject<TemplateTag>(MAT_DIALOG_DATA);

  sourceOptions: { value: TagSource; label: string }[] = [
    { value: 'const', label: 'Константа' },
    { value: 'user_input', label: 'Пользовательский ввод' },
    { value: 'db', label: 'Из базы данных' },
    { value: 'default', label: 'Значение по умолчанию' },
  ];

  inputTypeOptions = [
    { value: 'text', label: 'Строка' },
    { value: 'textarea', label: 'Многострочный текст' },
    { value: 'date', label: 'Выбор даты' },
  ] as const;

  outputFormatOptions = [
    { value: 'DD.MM.YYYY', label: 'DD.MM.YYYY' },
    { value: 'roman', label: 'Римские' },
    { value: 'raw', label: 'Как есть' },
  ];

  dbObjectOptions = [
    { value: 'persons', label: 'Основной объект' },
    { value: 'groups', label: 'Группы' },
    { value: 'activities', label: 'Мероприятия' },
  ] as const;

  genderOptions = [
    { value: 'female', label: 'Женский' },
    { value: 'male', label: 'Мужской' },
    { value: 'any', label: 'Не имеет значения' },
  ] as const;

  numberOptions = [
    { value: 'single', label: 'Единственное' },
    { value: 'plural', label: 'Множественное' },
    { value: 'any', label: 'Не имеет значения' },
  ] as const;

  caseOptions = [
    { value: 'nom', label: 'Именительный' },
    { value: 'gen', label: 'Родительный' },
    { value: 'dat', label: 'Дательный' },
    { value: 'acc', label: 'Винительный' },
    { value: 'ins', label: 'Творительный' },
    { value: 'pre', label: 'Предложный' },
    { value: 'any', label: 'Не имеет значения' },
  ] as const;

  form = this.fb.group({
    source: this.fb.nonNullable.control<TagSource>(this.data.source ?? 'user_input'),

    tagName: this.fb.nonNullable.control(this.data.name ?? '', [Validators.required, Validators.minLength(1)]),

    required: this.fb.nonNullable.control(!!this.data.required),
    canChangeOnGenerate: this.fb.nonNullable.control(!!this.data.canChangeOnGenerate),

    inputType: this.fb.nonNullable.control<'text' | 'textarea' | 'date'>(this.data.inputType ?? 'text'),
    outputFormat: this.fb.nonNullable.control(this.data.outputFormat ?? ''),

    dbObject: this.fb.nonNullable.control<'persons' | 'groups' | 'activities'>(this.data.dbObject ?? 'persons'),
    dbField: this.fb.nonNullable.control(this.data.dbField ?? ''),

    gender: this.fb.nonNullable.control<'female' | 'male' | 'any'>(this.data.gender ?? 'any'),
    gramNumber: this.fb.nonNullable.control<'single' | 'plural' | 'any'>(this.data.gramNumber ?? 'any'),
    gramCase: this.fb.nonNullable.control<'nom' | 'gen' | 'dat' | 'acc' | 'ins' | 'pre' | 'any'>(this.data.gramCase ?? 'any'),

    value: this.fb.nonNullable.control(this.data.value ?? ''),
  });

  get mode(): TagSource {
    return this.form.controls.source.value;
  }

  close() {
    this.ref.close(null);
  }

  apply() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const tag: TemplateTag = {
      ...this.data,
      name: v.tagName.trim(),
      source: v.source,
      required: v.required,

      inputType: v.source === 'user_input' ? v.inputType : undefined,
      outputFormat: v.source === 'user_input' || v.source === 'db' ? v.outputFormat : undefined,

      dbObject: v.source === 'db' ? v.dbObject : undefined,
      dbField: v.source === 'db' ? v.dbField : undefined,

      canChangeOnGenerate: v.source === 'db' ? v.canChangeOnGenerate : undefined,

      gender: v.source === 'db' ? v.gender : undefined,
      gramNumber: v.source === 'db' ? v.gramNumber : undefined,
      gramCase: v.source === 'db' ? v.gramCase : undefined,

      value: v.source === 'const' || v.source === 'default' ? v.value : undefined,
    };

    this.ref.close({ tag });
  }
}