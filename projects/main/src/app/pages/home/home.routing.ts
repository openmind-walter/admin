import { Routes } from "@angular/router";
import { UsersComponent } from "./users/users.component";
import { AddUserComponent } from "./users/add-user/add-user.component";
import { EditUserComponent } from "./users/edit-user/edit-user.component";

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
        ]
    }

] 

