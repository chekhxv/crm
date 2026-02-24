import { Component, EventEmitter, OnDestroy, inject } from '@angular/core';
import { HttpService } from '../../../services/http.service';

import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { Person } from '../../../types';
import { MatDialog } from '@angular/material/dialog';
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component';
import { DynamicFieldsTableComponent, HeaderMenuInterface } from '../../../components/dynamic-fields-table/dynamic-fields-table.component';

@Component({
  selector: 'app-persons-list',
  imports: [
    DynamicFieldsTableComponent
  ],
  templateUrl: './persons-list.component.html',
  styleUrl: './persons-list.component.css'
})
export class PersonsListComponent implements OnDestroy {

  readonly dialog = inject(MatDialog);
  tableUpdater = new EventEmitter<boolean>();

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  manageMenu: { icon: string, text: string, func: string }[] = [
    {
      icon: 'edit',
      text: 'Редактировать',
      func: 'editPerson'
    },
    {
      icon: 'delete',
      text: 'Удалить',
      func: 'deletePerson'
    }
  ]

  get headerMenu(): HeaderMenuInterface {
    return [
      { 
        name: 'Форма',
        grey: true,
        actions: [
          { text: 'Создать', icon: 'add', callback: () => this.createPerson() }
        ]
      },
      {
        name: 'Документы',
        actions: [
          { text: 'Список шаблонов', callback: () => alert('not implemented') },
          { text: 'Добавить новый шаблон', callback: () => alert('not implemented') }
        ]
      }
    ]
  }

  constructor(
    private http: HttpService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  childFunction(event: any) {
    switch (event.type) {
      case 'editPerson':
        this.openPerson(event.data.id)
        break
      case 'deletePerson':
        this.deletePerson(event.data)
        break
      case 'createPerson':
        this.createPerson()
        break
    }
  }

  openPerson(id: string) {
    this.router.navigate([id], { relativeTo: this.route })
  }

  createPerson() {
    this.http.create('persons', {})
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: Person) => {
        this.openPerson(result.id)
      })
  }

  deletePerson(person: Person) {

    const dialogRef = this.dialog.open(ConditionDialogComponent, {
      data: {
        title: "Удаление человека",
        body: `Вы уверены, что хотите удалить ${person.name ?? 'человека'}?`,
        accept: "Удалить"
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: boolean) => {
        if (result) {
          this.http.delete('persons', person.id)
            .pipe(takeUntil(this.destroyed$))
            .subscribe(() => {
              this.tableUpdater.emit(true);
            })
        }
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

}
