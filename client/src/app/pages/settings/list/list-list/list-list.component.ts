import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { Router } from '@angular/router';
import { SYSTEM_LISTS } from '../../../../constants';
import { List } from '../../../../types';
import { HttpService } from '../../../../services/http.service';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-list-list',
  imports: [
    MatGridListModule,
    MatButtonModule,
    MatTabsModule,
    MatListModule
  ],
  templateUrl: './list-list.component.html',
  styleUrl: './list-list.component.css'
})
export class ListListComponent implements OnInit, OnDestroy {
  systemLinks = SYSTEM_LISTS
  userLists: List[] = []

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor(
    private http: HttpService,
    private router: Router) { }


  ngOnInit() {
    this.http.fetch("lists")
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: lists => {
          this.userLists = lists
        }
      })
  }

  openList(id: string) {
    this.router.navigate(['settings', 'lists', id])
  }

  addList() {
    this.http.create("lists", { name: "Новый список" })
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: list => {
          if (list && list.id) this.openList(list.id)
        }
      })
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
