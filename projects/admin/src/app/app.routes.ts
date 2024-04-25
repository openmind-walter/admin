import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { authGuard } from '../../../shared/src/auth/auth.guard';
import { UserLoginComponent } from './user-login/user-login.component';

export const routes: Routes = [
    { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
    { path: 'user-login', component: UserLoginComponent },
    { path: '', redirectTo: '/user-login', pathMatch: 'full' }
];
