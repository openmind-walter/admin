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
import {User} from "../../users/users.component";

@Component({
  selector: 'add-operator',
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
  templateUrl: './add-operator.component.html',
})
export class AddOperatorComponent implements OnInit{

    requestEP = 'users';
    data: User[] = [];
    user: User;
    uData: any;

  passwordMatchValidiator: ValidatorFn = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    return password && confirmPassword && password.value !== confirmPassword.value ? {passwordNoMatch: true} : null;
  };

    userFG = new FormGroup({
      name: new FormControl('', [Validators.required, this.customValidator()]),
      password: new FormControl('', [Validators.required]),
      confirmPassword: new FormControl('', [Validators.required]),
      role: new FormControl('operator', Validators.required),
    }, { validators: this.passwordMatchValidiator })

    customValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
          const forbidden = this.data.filter((d) => d.NAME == control.value).length > 0;
          return forbidden ? { 'forbiddenValue': { value: control.value } } : null;
        };
      }

    constructor(private apiService: ApiService, private router: Router) {}

    ngOnInit(): void {
      this.fetchData();
      this.uData = this.apiService.getUserData();
    }

    get role(): string {
      if (this.uData.ROLE == 'super_admin') {
        return 'super_admin_operator';
      } else if (this.uData.ROLE == 'admin') {
        return 'admin_operator';
      } else if (this.uData.ROLE == 'super_master') {
        return 'super_master_operator';
      } else {
        return 'master_operator';
      }
    }
      async fetchData() {
        let resp = this.apiService.send2ServerRelative(this.requestEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.data = data.result;
          }
        });
      }

      addUser() {
        if(this.userFG.valid) {
            let formValues = this.userFG.value;
          let body = {
            PARENT_ID: this.uData.ID,
            NAME: formValues.name,
            PASSWORD: formValues.password,
            EMAIL: '',
            ROLE: this.role,
            CURRENCY: null,
            ENABLE_LOSS_LIMIT: false,
            LOSS_LIMIT: 0,
            FIRST_NAME: '',
            LAST_NAME: '',
            PHONE: '',
            COUNTRY_CODE: '',
            CITY: '',
            ADDRESS_LINE1: '',
            ADDRESS_LINE2: '',
            POSTAL_CODE: '',

          }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}`, true, body
              );
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                  this.router.navigate(['/home/operators'])
                } else {
                  //Display error message
                }
              });
        }
      }
}
