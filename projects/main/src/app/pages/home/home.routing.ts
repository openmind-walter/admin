import { Routes } from "@angular/router";
import { UsersComponent } from "./users/users.component";
import { AddUserComponent } from "./users/add-user/add-user.component";
import { EditUserComponent } from "./users/edit-user/edit-user.component";
import { WhiteLabelComponent } from "./white-label/white-label.component";
import { AddComponent } from "./white-label/add/add.component";
import { AccountsComponent } from "./white-label/accounts/accounts.component";
import { CountriesComponent } from "./white-label/countries/countries.component";
import { SportsComponent } from "./white-label/sports/sports.component";

export const HomeRoutes: Routes = [
    {
        path: '',
        children: [
          {
            path: 'users',
            component: UsersComponent,
          },
          {
            path: 'add-user',
            component: AddUserComponent,
          },
          {
            path: 'edit-user',
            component: EditUserComponent,
          },
          {
            path: 'white-label',
            component: WhiteLabelComponent
          },
          {
            path: 'add',
            component: AddComponent
          },
          {
            path: 'accounts/:ID',
            component: AccountsComponent
          },
          {
            path: 'countries/:ID',
            component: CountriesComponent
          },
          {
            path: 'sports/:ID',
            component: SportsComponent
          }
        ]
    }

] 

