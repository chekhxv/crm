import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, Router, RouterStateSnapshot } from '@angular/router'
import { Injectable } from '@angular/core'
import { AuthService } from '../services/auth.service'
import { PermissionService } from '../services/permission.service'

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {

  constructor(
    private auth: AuthService,
    private router: Router,
    private permission: PermissionService
  ) { }

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(
        ['/login'],
        { queryParams: { redirectTo: encodeURIComponent(state.url) } }
      );
      return false;
    }

    if (route.routeConfig?.path === 'settings/roles' && !this.permission.canAccessRoleConstructor()) {
      this.router.navigate(['/']);
      return false;
    }

    return true;
  }

  canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    return this.canActivate(route, state);
  }
}
