import { Routes } from "@angular/router";
import { UsersComponent } from "./users/users.component";
import { AddUserComponent } from "./users/add-user/add-user.component";
import { EditUserComponent } from "./users/edit-user/edit-user.component";
import { WhiteLabelComponent } from "./white-label/white-label.component";
import { AddComponent } from "./white-label/add/add.component";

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
          }
        ]
    }

] 

