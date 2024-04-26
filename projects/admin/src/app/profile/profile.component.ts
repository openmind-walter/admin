import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChangePasswordComponent } from '../../../../shared/src/lib/change-password/change-password.component';

@Component({
  selector: 'profile',
  standalone: true,
  imports: [RouterOutlet, ChangePasswordComponent],
  template: `<change-password />`,
})
export class ProfileComponent {

}