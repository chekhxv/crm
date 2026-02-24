import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { HttpService } from '../../../services/http.service';
import { catchError, forkJoin, of, ReplaySubject, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { FetchedFieldsParserPipe } from '../../../pipes/fetched-fields-parser.pipe';
import { CheckboxListDialogComponent } from '../../../components/checkbox-list-dialog/checkbox-list-dialog.component';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { DynamicFieldsFormComponent } from '../../../components/dynamic-fields-form/dynamic-fields-form.component';
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component';
import { User } from '../../../types';
import { normalizeDate } from '../../../functions/date';
import { AuthService } from '../../../services/auth.service';
import { PermissionService } from '../../../services/permission.service';
import { ActionSelect, ActionSelectInterface } from '../../../components/action-select/action-select';
import { DocumentsTemplatesListComponent } from '../../documents/templates/templates-list/templates-list.component';
import { UploadTemplateFileDialogComponent } from '../../documents/templates/template-upload/dialogs/upload-template-file-dialog/upload-template-file-dialog.component'; 

type ViewMode = 'form' | 'documents';

@Component({
  selector: 'app-persons-form',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatTabsModule,
    MatCardModule,
    MatMenuModule,
    DynamicFieldsFormComponent,
    ActionSelect,
    MatIconModule,
    DocumentsTemplatesListComponent,
  ],
  templateUrl: './persons-form.component.html',
  styleUrl: './persons-form.component.css',
  providers: [FetchedFieldsParserPipe],
})
export class PersonsFormComponent implements OnInit, OnDestroy {
  readonly perm = inject(PermissionService);
  private auth = inject(AuthService);
  readonly dialog = inject(MatDialog);

  selected = new FormControl(0);
  id: string;
  person: any;
  fields: any[];
  sections: any[] = [];
  flatFields: any[] = [];
  structuredFields: any[][] = [];
  structuredSections: any = [];
  personTypeLinks: string[] = [];
  personTypes: any[] = [];

  viewMode: ViewMode = 'form';
  documentsSearchQuery = 'person_collection';

  userSections: any[] = [
    {
      name: 'Пользователь',
      fields: [
        [
          {
            id: 'login',
            name: 'Логин',
            type: 'text',
            is_required: true,
            col: 0,
            row: 0,
          },
          {
            id: 'password',
            name: 'Пароль',
            type: 'text',
            is_required: false,
            col: 0,
            row: 1,
          },
          {
            id: 'role',
            name: 'Роль',
            type: 'list',
            is_required: true,
            col: 0,
            row: 2,
            options: [],
          },
        ],
      ],
    },
  ];

  user: User | null;

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor(
    private http: HttpService,
    private route: ActivatedRoute,
    private parserPipe: FetchedFieldsParserPipe,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.perm.refresh(this.auth.currentRoleId);

    this.route.queryParamMap.pipe(takeUntil(this.destroyed$)).subscribe((q) => {
      const tab = q.get('tab');
      this.viewMode = tab === 'documents' ? 'documents' : 'form';
    });

    this.route.paramMap.pipe(takeUntil(this.destroyed$)).subscribe({
      next: (params) => {
        const id = params.get('id');
        if (id) {
          this.id = id;
          this.loadData();
        } else {
          this.router.navigate(['/persons']);
        }
      },
    });
  }

  get tabs() {
    return this.personTypes.reduce(
      (acc: any, curr: any) => {
        if (this.personTypeLinks.includes(curr.id)) acc.push(curr.name);
        return acc;
      },
      ['Основная информация']
    );
  }

  loadData() {
    const obs = {
      fields: this.http.fetch('person_fields').pipe(catchError(() => of([]))),
      sections: this.http.fetch('person_sections').pipe(catchError(() => of([]))),
      data: this.http.fetchById('persons', this.id).pipe(catchError(() => of(null))),
      personTypeLinks: this.http.fetch('person_type_links', { person_id: this.id }).pipe(catchError(() => of([]))),
      personTypes: this.http.fetch('person_types').pipe(catchError(() => of([]))),
      user: this.http.fetchById('users', this.id).pipe(
        catchError((err) => {
          console.log(err);
          return of(null);
        })
      ),
      roles: this.http.fetch('roles').pipe(catchError(() => of([]))),
    };

    forkJoin(obs)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: ({ data, fields, personTypeLinks, personTypes, sections, user, roles }) => {
          try {
            data.birthdate = normalizeDate(data.birthdate);
          } catch (e) {
            console.error('normalizeDate', e);
          }

          this.person = data;
          this.fields = fields;
          this.sections = sections;
          this.user = user;

          this.userSections[0].fields[0][2].options = roles;

          this.flatFields = this.fields.filter((field) => !field.person_type_id);
          this.structuredFields = this.parserPipe.transform(this.flatFields.filter((field) => !field.section_id));

          this.structuredSections = this.sections.reduce((prev, curr) => {
            if (this.flatFields.find((field) => field.section_id == curr.id)) {
              curr.fields = this.parserPipe.transform(this.fields.filter((field) => field.section_id == curr.id));
              prev.push(curr);
            }
            return prev;
          }, []);

          personTypeLinks.reduce((prev: any, curr: any) => {
            prev.push(curr.type_id);
            return prev;
          }, this.personTypeLinks);

          this.personTypes = personTypes;
        },
        error: (error) => {
          console.log(error.error.message || error.message);
          this.router.navigate(['/persons']);
        },
      });
  }

  changeTab(index: number) {
    this.selected.setValue(index);

    const person_type_id = index ? this.personTypes.find((item) => item.name === this.tabs[index]).id : null;

    this.flatFields = this.fields.filter((field) => field.person_type_id == person_type_id);
    this.structuredFields = this.parserPipe.transform(this.flatFields.filter((field) => !field.section_id));

    this.structuredSections = this.sections.reduce((prev, curr) => {
      if (this.flatFields.find((field) => field.section_id == curr.id)) {
        curr.fields = this.parserPipe.transform(this.fields.filter((field) => field.section_id == curr.id));
        prev.push(curr);
      }
      return prev;
    }, []);
  }

  openTypesDialog() {
    const dialogRef = this.dialog.open(CheckboxListDialogComponent, {
      data: { links: this.personTypeLinks, list: this.personTypes, title: 'Выберите роли' },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        for (const type of this.personTypes) {
          if (this.personTypeLinks.includes(type.id) && !result.includes(type.id)) {
            this.removeType(type.id);
          } else if (!this.personTypeLinks.includes(type.id) && result.includes(type.id)) {
            this.addType(type.id);
          }
        }
      }
    });
  }

  addType(id: string) {
    this.http
      .create(`person_type_links/${this.id}/${id}`, {})
      .pipe(takeUntil(this.destroyed$))
      .subscribe({ next: () => this.personTypeLinks.push(id) });
  }

  removeType(id: string) {
    this.http
      .delete('person_type_links', `${this.id}/${id}`)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({ next: () => (this.personTypeLinks = this.personTypeLinks.filter((item) => item !== id)) });
  }

  openSettingsForm() {
    const type = !this.selected.value ? 'null' : this.personTypes.find((item) => item.name === this.tabs[this.selected.value as number]).id;
    this.router.navigate(['/settings/forms/person', type]);
  }

  updatePerson(data: { id: string; value: any }) {
    const value = Object.assign({}, this.person, this.person.data);
    value[data.id] = data.value;
    delete value.data;

    this.person[data.id] = this.person.data[data.id] = data.value;

    this.http.update('persons', this.id, value).pipe(takeUntil(this.destroyed$)).subscribe();
  }

  createUser() {
    if (!this.perm.canWriteUsers()) return;
    this.user = { id: 'new', data: {} } as any;
  }

  deleteUser() {
    if (!this.user) return;

    if (this.user.id == 'new') {
      this.user = null;
      return;
    }

    const dialogRef = this.dialog.open(ConditionDialogComponent, {
      data: {
        title: 'Удаление аккаунта',
        body: `Вы уверены, что хотите удалить аккаунт?`,
        accept: 'Удалить',
      },
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: boolean) => {
        if (result) {
          this.http
            .delete('users', this.person.id)
            .pipe(takeUntil(this.destroyed$))
            .subscribe({ next: () => (this.user = null) });
        }
      });
  }

  updateUser(data: { id: string; value: string }) {
    if (!this.user || !this.perm.canWriteUsers()) return;

    const value: any = this.user;
    value[data.id] = data.value;

    if (!value.role || !value.login) return;

    if (this.user.id == 'new') {
      value.person_id = this.id;
      this.http
        .create('users', value)
        .pipe(takeUntil(this.destroyed$))
        .subscribe(() => ((this.user as User).id = this.id));
    } else {
      this.http.update('users', this.id, value).pipe(takeUntil(this.destroyed$)).subscribe();
    }
  }

  openPersonGroups(): void {
    if (!this.id) return;
    this.router.navigate(['/persons', this.id, 'groups']);
  }

  openPersonActivities(): void {
    if (!this.id) return;
    this.router.navigate(['/persons', this.id, 'activities']);
  }

  openPersonPeriods(): void {
    if (!this.id) return;
    this.router.navigate(['/persons', this.id, 'periods']);
  }

  openDocumentsList(): void {
    this.viewMode = 'documents';
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab: 'documents' }, queryParamsHandling: 'merge' });
  }

  closeDocumentsList(): void {
    this.viewMode = 'form';
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab: null }, queryParamsHandling: 'merge' });
  }

  openDocumentsUpload(): void {
    const dialogRef = this.dialog.open(UploadTemplateFileDialogComponent, {
      panelClass: 'dc-dialog-panel',
      backdropClass: 'dc-dialog-backdrop',
      disableClose: false, // можно true если хочешь запретить закрывать кликом по фону
    });

    dialogRef.afterClosed().pipe(takeUntil(this.destroyed$)).subscribe((file: File | null) => {
      if (!file) return;

      this.router.navigate(['/documents/templates/new'], {
        state: { file },
        queryParams: {
          entityTypeId: 1,
          entityId: this.id,
          searchQuery: this.documentsSearchQuery,
          returnUrl: this.router.url,
        },
      });
    });
  }

  get documentActions(): ActionSelectInterface[] {
    return [
      { text: 'Список шаблонов', callback: () => this.openDocumentsList() },
      { text: 'Добавить новый шаблон', callback: () => this.openDocumentsUpload() },
    ];
  }

  

  get formActions(): ActionSelectInterface[] {
    const result: ActionSelectInterface[] = [{ icon: 'edit', text: 'Редактировать роли', callback: () => this.openTypesDialog() }];

    if (this.perm.canWriteUsers()) {
      if (this.user) result.push({ icon: 'person_remove', text: 'Удалить аккаунт', callback: () => this.deleteUser() });
      else result.push({ icon: 'add', text: 'Создать аккаунт', callback: () => this.createUser() });
    }

    if (this.perm.canManagePersonForms()) {
      result.push({ icon: 'settings', text: 'Настроить форму', callback: () => this.openSettingsForm() });
    }

    return result;
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
