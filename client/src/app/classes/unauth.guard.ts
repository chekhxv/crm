import { Injectable } from '@angular/core';
import {
  CanActivate, Router,
  ActivatedRouteSnapshot, RouterStateSnapshot
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Location } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class UnauthGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router,
    private location: Location
  ) { }

  canActivate(
    _route: ActivatedRouteSnapshot,
    _state: RouterStateSnapshot
  ): boolean {

    if (!this.auth.isAuthenticated()) {
      return true;
    }

    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigateByUrl('/', { replaceUrl: true });// fallback
    }

    return false;
  }
}
