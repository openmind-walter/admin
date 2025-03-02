import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../../../src/app/material.module';
import { User } from '../users.component';
import { RoleList } from '../../../../../../src/app/pages/settings/roles/roles.component';
import { Currency } from '../../../configuration/betfair-accounts/add-account/add-account.component';
import { environment } from '../../../../../../../shared/src/lib/environments/environment';

@Component({
  selector: 'add-user',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatPaginator,
    MatSortModule,
    MatTableModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    RouterLink
  ],
  providers: [ApiService],
  templateUrl: './add-user.component.html',
})
export class AddUserComponent implements OnInit{

    requestEP = 'users';
    currencyEP = 'currency';
    countryEP = 'country';
    walletEP = 'wallet';
    roleEP = 'roles'
    data: User[] = [];
    user: User;
    roles: RoleList[] = [];
    currencies: Currency[] = [];
    countries: any[] = [];
    selectedTabIndex: number = 0;
    enableSetRCsubaccount: boolean=environment.enableSetRCsubaccount;

  passwordMatchValidiator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    return password && confirmPassword && password.value !== confirmPassword.value ? {passwordNoMatch: true} : null;
  };

    userFG = new FormGroup({
      email: new FormControl(),
      phone: new FormControl(),
      name: new FormControl('', [Validators.required, this.customValidator()]),
      firstName: new FormControl(),
      lastName: new FormControl(),
      password: new FormControl('', [Validators.required]),
      confirmPassword: new FormControl('', [Validators.required]),
      role: new FormControl('', Validators.required),
      currency: new FormControl(),
      selectedCountry: new FormControl(),
      city: new FormControl(),
      addressLine1: new FormControl(),
      addressLine2: new FormControl(),
      postalCode: new FormControl(),
      enableLossLimit: new FormControl(false),
      lossLimit: new FormControl(0)
    }, { validators: this.passwordMatchValidiator })

    onTabChange(index: number) {
      this.selectedTabIndex = index;
    }

    customValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
          const forbidden = this.data.filter((d) => d.NAME == control.value).length > 0;
          return forbidden ? { 'forbiddenValue': { value: control.value } } : null;
        };
      }

      emailValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
          const forbidden = this.data.filter((d) => d.EMAIL == control.value).length > 0;
          return forbidden ? { 'forbiddenValue': { value: control.value } } : null;
        };
      }

    constructor(private apiService: ApiService, private router: Router) {}

    ngOnInit(): void {
      this.fetchData();
      this.fetchRoles();
      this.fetchCurrencies();
      this.fetchCountries();
    }

      async fetchData() {
        let resp = this.apiService.send2ServerRelative(this.requestEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.data = data.result;
          }
        });
      }

     fetchRoles() {
        let resp = this.apiService.send2ServerRelative(this.roleEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.filterRoles(data.result)
            // this.roles = data.result;
          }
        });
      }

      filterRoles(roles: RoleList[]) {
        let uData = this.apiService.getUserData();
        let permissions = uData.PERMISSIONS.split(',')
        let items: RoleList[] = [];

        if(permissions.includes('canCreateSuperMaster')) {
          let role = roles.filter(role => role.NAME == 'super_master')
          items = [...items, ...role]
        } if(permissions.includes('canCreateAdmin')) {
          let role = roles.filter(role => role.NAME == 'admin')
          items = [...items, ...role]
        } if (permissions.includes('canCreateMaster')) {
          let role = roles.filter(role => role.NAME == 'master')
          items = [...items, ...role]
        } if(permissions.includes('canCreateSub')) {
          let role = roles.filter(role => role.NAME == 'sub_account')
          items = [...items, ...role]
        }

        this.roles = items;
        this.userFG.get('role')?.setValue(this.roles[0].NAME)
      }

      fetchCurrencies() {
        let resp = this.apiService.send2ServerRelative(this.currencyEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.currencies = data.result;

          }
        });
      }
   fetchCountries() {
    let resp = this.apiService.send2ServerRelative(this.countryEP);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.countries = data.result;
      }
    });
  }

      addUser() {
        if(this.userFG.valid) {
            let formValues = this.userFG.value;
            let body = {
              NAME: formValues.name,
              PASSWORD: formValues.password,
              EMAIL: formValues.email,
              ROLE: formValues.role,
              CURRENCY: formValues.currency,
              ENABLE_LOSS_LIMIT: formValues.enableLossLimit,
              LOSS_LIMIT: formValues.lossLimit,
              FIRST_NAME: formValues.firstName,
              LAST_NAME: formValues.lastName,
              PHONE: formValues.phone,
              COUNTRY_CODE: formValues.selectedCountry,
              CITY: formValues.city,
              ADDRESS_LINE1: formValues.addressLine1,
              ADDRESS_LINE2: formValues.addressLine2,
              POSTAL_CODE: formValues.postalCode,

            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}`, true, body
              );
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                  this.router.navigate(['/home/users'])
                } else {
                  //Display error message
                }
              });
        }
      }
}
