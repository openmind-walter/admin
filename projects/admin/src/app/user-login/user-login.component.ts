import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoginComponent } from '../../../../shared/src/lib/login/login.component';

@Component({
  selector: 'user-login',
  standalone: true,
  imports: [RouterOutlet, LoginComponent],
  template: `<login />`,
})

export class UserLoginComponent {

}