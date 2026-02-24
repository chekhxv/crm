import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  imports: [
    RouterOutlet,
    MatListModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    CommonModule,
    MatMenuModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  menuItems = [
    {
      name: "Люди",
      icon: "person",
      onClick: () => this.goToPage('/persons')
    },
    {
      name: "Группы",
      icon: "group",
      onClick: () => this.goToPage('/groups')
    },
    {
      name: "Мероприятия",
      icon: "event",
      onClick: () => this.goToPage('/activities')
    },
    // {
    //   name: "Мониторинг",
    //   icon: "auto_graph",
    //   onClick: () => this.goToPage('/')
    // },
    {
      name: "Настройки",
      icon: "settings",
      isMenu: true,
      menuItems: [
        {
          name: 'Роли',
          onClick: () => this.goToPage('/settings/roles')
        },
        {
          name: 'Списки',
          onClick: () => this.goToPage('/settings/lists')
        },
        {
          name: 'Формы',
          children: [
            { name: 'Человек', onClick: () => this.goToPage('/settings/forms/person/null') },
            // { name: 'Периоды', onClick: () => this.goToPage('/settings/forms/period/null') },
          ]
        },
        // {
        //   name: 'Типы периодов',
        //   onClick: () => this.goToPage('/settings/period-types')
        // },
      ],
      onClick: () => null
    },
  ]


  constructor(
    private router: Router,
    private auth: AuthService
  ) { }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  // TODO: выход с удалением токина
  bottomItems = [
    {
      name: 'Выход',
      icon: 'exit_to_app',
      onClick: () => this.logout()
    }
  ];


  goToPage(path: string) {
    this.router.navigate([path])
  }
}
