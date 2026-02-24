import { Routes } from '@angular/router';
import { PersonsListComponent } from './pages/persons/persons-list/persons-list.component';
import { PersonsFormComponent } from './pages/persons/persons-form/persons-form.component';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { FormComponent } from './pages/settings/form/form.component';
import { AuthGuard } from './classes/auth.guard';
import { UnauthGuard } from './classes/unauth.guard';   // 👈 новый импорт
import { ListListComponent } from './pages/settings/list/list-list/list-list.component';
import { ListFormComponent } from './pages/settings/list/list-form/list-form.component';
import { ActivitiesListComponent } from './pages/activities/activities-list/activities-list.component';
import { ActivitiesFormComponent } from './pages/activities/activities-form/activities-form.component';
import { GroupsListComponent } from './pages/groups/groups-list/groups-list.component';
import { GroupsFormComponent } from './pages/groups/groups-form/groups-form.component';
import { PersonsGroupsFormComponent } from './pages/groups/persons-groups-form/persons-groups-form.component';
import { RolesComponent } from './pages/settings/roles/roles.component';
import { PersonGroupsComponent } from './pages/persons/person-groups/person-groups.component';
import { PersonActivitiesListComponent } from './pages/persons/person-activities/person-activities.component';
import { PersonPeriodsComponent } from './pages/persons/person-periods/person-periods.component';
import { PeriodTypesListComponent } from './pages/settings/periods/period-types-list.component';
import { GroupPeriodsComponent } from './pages/groups/group-periods/group-periods.component';
import { PersonGroupPeriodsComponent } from './pages/groups/person-group-periods/person-group-periods.component';

export const routes: Routes = [
    {
        path: 'login',
        component: LoginComponent,
        canActivate: [UnauthGuard]
    },
    {
        path: '',
        canActivate: [AuthGuard],
        component: HomeComponent,
        children: [
            { path: '', redirectTo: 'persons', pathMatch: 'full' },

            // Люди
            { path: 'persons', component: PersonsListComponent },
            { path: 'persons/:id/periods', component: PersonPeriodsComponent },
            { path: 'persons/:id/groups', component: PersonGroupsComponent },
            { path: 'persons/:id/activities', component: PersonActivitiesListComponent },
            { path: 'persons/:id', component: PersonsFormComponent },

            // Группы
            { path: 'groups', component: GroupsListComponent },
            { path: 'groups/:id/periods', component: GroupPeriodsComponent },               
            { path: 'groups/:groupId/:personId/periods', component: PersonGroupPeriodsComponent }, 
            { path: 'groups/:id', component: GroupsFormComponent },
            { path: 'groups/:groupId/:personId', component: PersonsGroupsFormComponent },

            // Мероприятия
            { path: 'activities', component: ActivitiesListComponent },
            { path: 'activities/:id', component: ActivitiesFormComponent },

            // Настройки
            { path: 'settings/period-types', component: PeriodTypesListComponent },
            { path: 'settings/lists/:id', component: ListFormComponent },
            { path: 'settings/lists', component: ListListComponent },
            { path: 'settings/roles', component: RolesComponent },
            { path: 'settings/forms/:code/:type', component: FormComponent },
        
            // docs
            
            {
                path: 'documents/templates',
                loadComponent: () =>
                    import('./pages/documents/templates/templates-list/templates-list.component').then((m) => m.DocumentsTemplatesListComponent),
                },
                {
                path: 'documents/templates/new',
                loadComponent: () =>
                    import('./pages/documents/templates/template-upload/template-upload.component').then((m) => m.TemplateUploadComponent),
                },


            
        ]
    },
    { path: '**', redirectTo: '' }

];
