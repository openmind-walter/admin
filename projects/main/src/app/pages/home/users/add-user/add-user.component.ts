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
  templateUrl: './users-tab.component.html',
})
export class AddUserComponent implements OnInit{

    requestEP = 'users';
    roleEP = 'roles'
    data: User[] = [];
    user: User;
    roles: RoleList[] = [];
    selectedTabIndex: number = 0;
    userFG = new FormGroup({
        email: new FormControl('',[Validators.required, this.emailValidator()]),
        name: new FormControl('', [Validators.required, this.customValidator()]),
        password: new FormControl('', [Validators.required]),
    })
    roleFG = new FormGroup({
      role: new FormControl('', Validators.required)
    })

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
            this.roles = data.result;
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
            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}`, true, body
              );
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                  this.selectedTabIndex++;
                  let name = formValues.name
                  let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${name}`);
                  resp.subscribe((data) => {
                  if (data.status == 'ok') {
                    this.user = data.result[0];
                  }
                });
                } else {
                  //Display error message
                }
              });
        }
      }

      addRole() {
        if(this.roleFG.valid) {
          let formValues = this.roleFG.value;
          let body = {
            USER_ID: this.user.ID,
            ROLE_NAME: formValues.role,
          }

          let resp = this.apiService.send2ServerRelative(
              `${this.requestEP}/add_role`, true, body
            );

            resp.subscribe((data) => {
              if (data.status == 'ok') {
                this.router.navigate(['/home/users'])
              } else {
                //Show error
              }
            })
        }
        
      }
}