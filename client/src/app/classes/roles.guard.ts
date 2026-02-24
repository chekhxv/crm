import { Injectable } from "@angular/core";
import { PermissionService } from "../services/permission.service";
import { CanActivate, Router, UrlTree } from "@angular/router";

@Injectable({ providedIn: 'root' })
export class RoleBuilderGuard implements CanActivate {
  constructor(private perm: PermissionService, private router: Router) {}

 canActivate(): boolean | UrlTree {
  return this.perm.canAccessRoleConstructor() ? true : this.router.parseUrl('/403');
}
}
