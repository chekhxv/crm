import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ReplaySubject, Subscription, takeUntil } from 'rxjs';
import { HttpService } from '../../../../services/http.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SYSTEM_LISTS } from '../../../../constants';
import { List, Option } from '../../../../types';
import { LoaderComponent } from '../../../../components/loader/loader.component';
import { FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ConditionDialogComponent } from '../../../../components/condition-dialog/condition-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-list-form',
  imports: [
    LoaderComponent, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCheckboxModule
  ],
  templateUrl: './list-form.component.html',
  styleUrl: './list-form.component.css'
})
export class ListFormComponent implements OnInit, OnDestroy {

  params$: Subscription;
  id: string
  isSys: boolean
  form: FormGroup
  list: List
  options: Option[] = []
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  readonly dialog = inject(MatDialog);

  constructor(
    private http: HttpService,
    private route: ActivatedRoute,
    private router: Router) { }

  ngOnInit(): void {
    this.params$ = this.route.paramMap
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: params => {
          let id = params.get('id')
          if (id) {
            this.id = id;
            this.isSys = !!SYSTEM_LISTS.find(el => el.id == this.id)
            this.initForm()
            this.fetchList()
          } else {
            this.router.navigate(['/settings/lists'])
          }
        }
      })
  }

  initForm() {
    this.form = new FormGroup({
      list: new FormGroup({
        name: new FormControl(),
        is_scale: new FormControl(false)
      }),
      options: new FormArray([])
    })
  }

  get httpUrl() {
    return this.isSys ? this.list.id : `options`
  }

  get httpParams() {
    return this.isSys ? {} : { list_id: this.id }
  }

  fetchList() {
    if (this.isSys) {
      this.list = SYSTEM_LISTS.find(el => el.id == this.id) as List
    } else {
      this.http.fetchById('lists', this.id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: list => {
            this.list = list
            this.form.controls['list'].patchValue(list)
          }
        })
    }

    this.http.fetch(this.httpUrl, this.httpParams)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: options => {
          this.options = options
          this.options.forEach(ops => {
            this.addOptionFormGroup(ops)
          })
        }
      })
  }

  get optionControls() {
    if (!this.form) return []
    return (this.form.get('options') as FormArray).controls
  }

  addOptionFormGroup(ops?: Option): void {
    (this.form.controls['options'] as FormArray).push(this.createOptionFormGroup(ops))
  }

  private createOptionFormGroup(ops?: Option): FormGroup {
    return new FormGroup({
      id: new FormControl(ops?.id),
      name: new FormControl(ops?.name),
      score: new FormControl(ops?.score)
    })
  }

  deleteOption(i: number) {
    if (this.optionControls[i].value.id) {
      this.http.delete(this.httpUrl, this.optionControls[i].value.id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (message: any) => {
            this.optionControls.splice(i, 1)
          }
        })
    } else {
      this.optionControls.splice(i, 1)
    }
  }

  deleteList() {
    if (this.isSys) return

    const dialogRef = this.dialog.open(ConditionDialogComponent, {
      data: {
        title: "Удаление списка",
        body: `Вы уверены, что хотите удалить список "${this.list.name}"?`,
        accept: "Удалить"
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: boolean) => {
        if (result) {
          this.http.delete('lists', this.id)
            .pipe(takeUntil(this.destroyed$))
            .subscribe({
              next: _ => {
                this.router.navigate(['settings', 'lists'])
              }
            })
        }
      });
  }

  saveOption(ctrl: any) {
    let $obs
    let ops: Option = ctrl.value
    if (ops.name) {
      if (!ops.id)
        $obs = this.http.create(this.httpUrl, Object.assign({}, ops, this.httpParams))
      else
        $obs = this.http.update(this.httpUrl, ops.id as string, ops)

      $obs.pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (option: any) => {
            if (option && option.id) {
              ctrl.patchValue({ id: option.id })
            }
          }
        })
    }
  }

  saveList() {
    let $obs
    let value = (this.form.get('list') as FormControl).value

    if (!this.id)
      $obs = this.http.create("lists", value)
    else
      $obs = this.http.update("lists", this.id, value)

    $obs.pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (list: List) => {
          this.list = value
          if (list && list.id) {
            this.list.id = list.id
          }
        }
      })
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
