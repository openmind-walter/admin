import {Component, inject} from '@angular/core';

import {provideNativeDateAdapter} from '@angular/material/core';
import { CommonModule } from '@angular/common';
import {UsersComponent} from "../home/users/users.component";

@Component({
  selector: 'app-starter',
  standalone: true,
  imports: [
    CommonModule,
    UsersComponent
  ],
  providers: [provideNativeDateAdapter()],
  template: `
    <ng-container>
      <users></users>
    </ng-container>
  `,
})
export class StarterComponent{

}
