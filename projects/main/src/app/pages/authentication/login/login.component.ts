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
import { SessionTimeoutService } from '../../../../../../shared/src/lib/services/session-timeout.service';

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

  oApiService = inject(ApiService);
  constructor(
    private settings: CoreService,
    private routes: Router,
    private sessionTimeoutService: SessionTimeoutService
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


  async check(uname: string, p: string) {
    const isAuthenticated = await this.oApiService.performLogin(uname, p);
    if (isAuthenticated){
      this.routes.navigate(['/starter']);
      this.sessionTimeoutService.updateLastActivity();

    } 
    else this.msg = 'Invalid Username or Password';
  }
}
