import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { ChangeDetectionStrategy, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms'; //1
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; //1
import { MatFormFieldModule } from '@angular/material/form-field';  //1
import { MatInputModule } from '@angular/material/input'; //1
import { merge, switchMap } from 'rxjs'; //1
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute ,Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    ReactiveFormsModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})


export class LoginComponent implements OnInit {

  hide = signal(true);
  form: FormGroup

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute          // 👈 добавили
  ) { }

  ngOnInit(): void {
    this.form = new FormGroup({
      login: new FormControl(null, Validators.required),
      password: new FormControl(null, Validators.required)
    })
  }

  passwordClickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  login() {
    this.form.disable();
    this.authService.login(this.form.value).pipe(
      switchMap(() => this.authService.fetchMyRole())  // ← теперь здесь
    ).subscribe({
      next: () => {
        const raw = this.route.snapshot.queryParamMap.get('redirectTo');
        const target = raw ? decodeURIComponent(raw) : '/';
        this.router.navigateByUrl(target, { replaceUrl: true });
        this.form.enable();
      },
      error: () => this.form.enable()
    });
  }

}

