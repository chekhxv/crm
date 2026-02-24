import { AfterViewInit, Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { Person, PersonField } from '../../types';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { ReplaySubject, catchError, merge, of, startWith, switchMap, takeUntil } from 'rxjs';
import { HttpService } from '../../services/http.service';
import { DynamicTypeFieldComponent } from '../dynamic-type-field/dynamic-type-field.component';

@Component({
  selector: 'app-find-person-dialog',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatAutocompleteModule,
    MatInputModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatButtonModule,
    DynamicTypeFieldComponent
  ],
  templateUrl: './find-person-dialog.component.html',
  styleUrl: './find-person-dialog.component.css'
})
export class FindPersonDialogComponent implements OnInit, AfterViewInit, OnDestroy {

  readonly dialogRef = inject(MatDialogRef<FindPersonDialogComponent>);
  readonly data = inject<{ title?: string, reject?: string, accept?: string, form?: PersonField[], values?: any }>(MAT_DIALOG_DATA);

  form: FormGroup
  persons: Person[] = []
  selectedPerson: Person | null

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor(private http: HttpService) { }

  ngOnInit(): void {
    this.form = new FormGroup({
      field: new FormControl(null, Validators.required),
      surname: new FormControl(null),
      name: new FormControl(null),
      patronymic: new FormControl(null),
    })

    if (!this.data.values) {
      this.data.values = {}
    }

    if (!this.data.form) {
      this.data.values = []
    }

    if (this.data.form) {
      let form = this.data.form.reduce((acc: any, curr: PersonField) => {
        let ctrl = new FormControl(this.data.values[curr.id])
        if (curr.is_required) {
          ctrl.addValidators([Validators.required])
        }
        acc[curr.id] = ctrl
        return acc
      }, {})

      let formGroup = new FormGroup(form)

      this.form.addControl('data', formGroup)
    }
  }

  ngAfterViewInit() {
    merge(this.form.controls['field'].valueChanges, this.form.controls['surname'].valueChanges, this.form.controls['name'].valueChanges, this.form.controls['patronymic'].valueChanges)
      .pipe(
        startWith({}),
        switchMap(() => {
          this.selectedPerson = null
          let value = this.form.value
          let params: any = { limit: 20 }
          let isId = false
          if (value.field) {
            isId = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.test(value.field.toLocaleLowerCase())
            params.fts = value.field
          }
          if (value.name) params.name = value.name
          if (value.surname) params.surname = value.surname
          if (value.patronymic) params.patronymic = value.patronymic

          return isId ? this.http.fetchById('persons', value)
            .pipe(catchError(() => of(null))) : this.http.fetch('persons', params)
              .pipe(catchError(() => of(null)))
        })
      )
      .pipe(takeUntil(this.destroyed$))
      .subscribe((data: any) => {
        if (data) {
          if (!Array.isArray(data))
            this.persons = [data]
          else
            this.persons = data
        }
      });
  }

  get selectedData() {
    return { person: this.selectedPerson, data: this.form.value.data ? this.form.value.data : {} }
  }

  updateField(value: any, id: string) {
    let formGroup = this.form.get('data') as FormGroup
    let obj: any = {}
    obj[id] = value
    formGroup.patchValue(obj)
  }

  personSelected(person: Person) {
    this.selectedPerson = { ...person }

    this.form.patchValue({
      name: this.selectedPerson.name,
      surname: this.selectedPerson.surname,
      patronymic: this.selectedPerson.patronymic,
      field: `${this.selectedPerson.surname} ${this.selectedPerson.name} ${this.selectedPerson.patronymic}`
    }, { onlySelf: true, emitEvent: false })

  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
