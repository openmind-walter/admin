import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { HomeRoutes } from './home.routing';
import { UsersComponent } from './users/users.component';
import { AddUserComponent } from './users/add-user/add-user.component';
import { EditUserComponent } from './users/edit-user/edit-user.component';
import { WhiteLabelComponent } from './white-label/white-label.component';
import { AccountsComponent } from './white-label/accounts/accounts.component';

@NgModule({
    imports: [
      RouterModule.forChild(HomeRoutes),
      UsersComponent,
      AddUserComponent,
      EditUserComponent,
      WhiteLabelComponent,
      AccountsComponent
    ],
    declarations: [],
  })
export class HomeModule {

}