import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { DynamicFieldsFormComponent } from '../../../components/dynamic-fields-form/dynamic-fields-form.component';
import { Group } from '../../../types';
import { HttpService } from '../../../services/http.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ReplaySubject, catchError, forkJoin, of, takeUntil } from 'rxjs';
import { FetchedFieldsParserPipe } from '../../../pipes/fetched-fields-parser.pipe';

@Component({
  selector: 'app-persons-groups-form',
  imports: [
    DynamicFieldsFormComponent,
    MatCardModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule
  ],
  templateUrl: './persons-groups-form.component.html',
  styleUrl: './persons-groups-form.component.css',
  providers: [FetchedFieldsParserPipe]
})
export class PersonsGroupsFormComponent implements OnInit, OnDestroy {
  person: any;
  group: Group;
  groupId: string;
  personId: string;

  fields: any[] = [];
  sections: any[] = [];
  structuredFields: any[][] = [];
  structuredSections: any = [];

  private destroyed$ = new ReplaySubject<boolean>(1);

  constructor(
    private http: HttpService,
    private route: ActivatedRoute,
    private parserPipe: FetchedFieldsParserPipe,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroyed$)).subscribe(params => {
      const personId = params.get('personId');
      const groupId = params.get('groupId');
      if (personId && groupId) {
        this.personId = personId;
        this.groupId = groupId;
        this.loadGroup();
      } else if (groupId) {
        this.groupId = groupId;
        this.openGroup();
      } else {
        this.router.navigate(['/groups']);
      }
    });
  }

  loadGroup(): void {
    this.http
      .fetchById('groups', this.groupId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: g => {
          this.group = g;
          this.loadData();
        },
        error: () => this.router.navigate(['/groups'])
      });
  }

  loadData(): void {
    forkJoin({
      fields: this.http
        .fetch('person_group_fields', { group_type_id: this.group.type_id, is_field: true })
        .pipe(catchError(() => of([]))),
      sections: this.http.fetch('person_group_sections').pipe(catchError(() => of([]))),
      person: this.http
        .fetch('person_group_links', { group_id: this.groupId, person_id: this.personId })
        .pipe(catchError(() => of(null)))
    })
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: ({ fields, sections, person }) => {
          if (!person) {
            this.router.navigate(['/groups', this.groupId]);
            return;
          }
          this.person = person[0];
          this.fields = fields;
          this.sections = sections;

          this.structuredFields = this.parserPipe.transform(this.fields.filter(f => !f.section_id));
          this.structuredSections = this.sections.reduce((prev, curr) => {
            if (this.fields.find(f => f.section_id === curr.id)) {
              curr.fields = this.parserPipe.transform(this.fields.filter(f => f.section_id === curr.id));
              prev.push(curr);
            }
            return prev;
          }, []);
        },
        error: () => this.router.navigate(['/groups'])
      });
  }

  updateParticipation(data: any): void {
    const payload: any = {};
    payload[data.id] = data.value;
    this.http
      .update('person_group_links', `${this.personId}/${this.groupId}`, payload)
      .pipe(takeUntil(this.destroyed$))
      .subscribe();
  }

  openSettingsForm(): void {
    this.router.navigate(['/settings/forms/person_group', this.group.type_id]);
  }

  openGroup(): void {
    this.router.navigate(['/groups', this.groupId]);
  }

  openPerson(): void {
    this.router.navigate(['/persons', this.personId]);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  openPersonGroupPeriods() {
    if (!this.groupId || !this.personId) return;
    this.router.navigate(['/groups', this.groupId, this.personId, 'periods']);
  }
}
