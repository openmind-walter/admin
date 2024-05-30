import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { ApiService, ApiResponse } from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, FormGroup, Validators, AbstractControl, ValidatorFn, FormBuilder } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../../../src/app/material.module';
import { User } from '../users.component';
import { RoleList } from '../../../../../../src/app/pages/settings/roles/roles.component';

@Component({
  selector: 'edit-user',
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
  templateUrl: './edit-user.component.html',
})
export class EditUserComponent implements OnInit, AfterViewInit{
    requestEP = 'users';
    roleEP='roles';
    data: User[] = [];
    user: User;
    roles: RoleList[] = [];
    username: any;
    userFG: FormGroup;
    roleFG: FormGroup;

    customValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
          const forbidden = this.data.filter((d) => d.NAME == control.value).length > 0; 
          return forbidden ? { 'forbiddenValue': { value: control.value } } : null;
        };
      }

    constructor(private apiService: ApiService, private router: Router, private activatedRoute: ActivatedRoute, private fb: FormBuilder) {
      
    }

    ngOnInit(): void {
        this.initForm();
        this.fetchRoles();

        this.activatedRoute.queryParamMap.subscribe(p => {
          this.username = p.get('name');
        });

        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${this.username}`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            let account = data.result[0];
            this.user = account;
            this.userFG.patchValue({
              role: account.ROLE_NAME
            })
            
          }
        })
        
    }

    initForm() {
      this.userFG = this.fb.group({
        email: ['', Validators.required],
        password: ['', Validators.required],
        role: ['', Validators.required],
      
      })
    }

    fetchRoles() {
      let resp = this.apiService.send2ServerRelative(this.roleEP);
      resp.subscribe((data) => {
        if (data.status == 'ok') {
            this.filterRoles(data.result)
        }
      });
    }

    filterRoles(roles: RoleList[]) {
      let uData = this.apiService.getUserData();
      if(uData.ROLE == 'admin') {
        this.roles = roles;
      } else if(uData.ROLE == 'super_master') {
        let sm = ['master', 'sub_account']
        let items = roles.filter(role => {
          return sm.some(sm => role.NAME == sm)
        })
        this.roles = items
      } else if (uData.ROLE == 'master') {
        this.roles = roles.filter(role => role.NAME == 'sub_account')
      } else {
        this.roles = roles;
      }

    }

    ngAfterViewInit(): void {

    }

      updateUser() {
        if(this.userFG.valid) {
            let formValues = this.userFG.value;
            let body = {
                NAME: this.username,
                PASSWORD: formValues.password,
                EMAIL: formValues.email
            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}/update`, true, body
              );

              resp.subscribe((data) => {
                if (data.status == 'ok') {
                  this.updateRole();
                }
              });
        }
      }

      updateRole() {
        let formValues = this.userFG.value;
        let requestUrl = this.user.ROLE_NAME ? `${this.requestEP}/update_role` : `${this.requestEP}/add_role`
        let body = {
          USER_ID: this.user.ID,
          ROLE_NAME: formValues.role,
        }

        let resp = this.apiService.send2ServerRelative(
            requestUrl, true, body
          );

          resp.subscribe((data) => {
            if (data.status == 'ok') {
              this.router.navigate(['/home/users'])
            }
          });

      }
}