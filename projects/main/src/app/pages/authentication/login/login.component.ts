import { Component, OnInit, inject } from '@angular/core';
import { CoreService } from '../../../../../../shared/src/lib/services/core.service';
import {
  FormGroup,
  FormControl,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { FeatherModule } from 'angular-feather';
// import { LoginService } from 'src/app/login.service';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../shared/src/lib/services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    RouterModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    FeatherModule,
  ],
  templateUrl: './login.component.html',
  providers: [ApiService],
})
export class AppLoginComponent implements OnInit{
  options = this.settings.getOptions();
  msg = '';
  hidePassword = true;

  oApiService = inject(ApiService);
  constructor(
    private settings: CoreService,
    private routes: Router,
  ) {
    this.oApiService.clearUserToken();
  }

  ngOnInit(): void {
    this.getCountryCode();
  }

  getCountryCode(): any {
    this.oApiService.send2ServerRelative('ip').subscribe((data) => {
      localStorage.setItem('countryCode', data.country);
    }
    );
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }


  async check(uname: string, p: string) {
    const isAuthenticated = await this.oApiService.performLogin(uname, p);
    if (isAuthenticated){
      this.routes.navigate(['home/users']);
    }
    else this.msg = 'Invalid Username or Password';
  }
}
