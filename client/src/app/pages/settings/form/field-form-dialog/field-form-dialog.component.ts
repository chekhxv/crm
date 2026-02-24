import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogModule,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { Field, List } from '../../../../types';
import { conditionalRequiredValidator } from '../../../../functions/conditional-required.validator';
import { HttpService } from '../../../../services/http.service';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
    selector: 'app-field-form-dialog',
    imports: [
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatCheckboxModule,
        MatSelectModule
    ],
    templateUrl: './field-form-dialog.component.html',
    styleUrl: './field-form-dialog.component.css'
})
export class FieldFormDialogComponent implements OnInit, OnDestroy {
  readonly dialogRef = inject(MatDialogRef<FieldFormDialogComponent>);
  readonly field = inject<Field>(MAT_DIALOG_DATA);
  form: FormGroup
  lists: List[] = []

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor(private http: HttpService) {

  }

  ngOnInit(): void {
    this.form = new FormGroup({
      name: new FormControl(this.field.name, Validators.required),
      placeholder: new FormControl(this.field.placeholder),
      help: new FormControl(this.field.help),
      is_hidden: new FormControl(this.field.is_hidden),
      is_auto: new FormControl(this.field.is_auto),
      is_multi: new FormControl(this.field.is_multi),
      type: new FormControl(this.field.type || "text"),
      auto: new FormControl(this.field.auto),
      list_id: new FormControl(this.field.list_id),
      is_required: new FormControl(this.field.is_required),
    })

          

    this.form.get('auto')?.setValidators(conditionalRequiredValidator('is_auto', true));
    this.form.get('list_id')?.setValidators(conditionalRequiredValidator('type', 'list'));

    this.form.get('is_auto')?.valueChanges.subscribe(() => {
      this.form.get('auto')?.updateValueAndValidity();
    });

    this.form.get('type')?.valueChanges.subscribe(() => {
      this.form.get('list_id')?.updateValueAndValidity();
      this.form.get('type')?.updateValueAndValidity({ emitEvent: false });
    });

    this.fetchLists()
    this.form.enable()
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // возвращаем ТОЛЬКО значения формы (без id)
    this.dialogRef.close(this.form.getRawValue());
  }

  fetchLists() {
    this.http.fetch("lists")
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: lists => {
          this.lists = lists
        }
      })
  }

  close() {
    this.dialogRef.close();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
