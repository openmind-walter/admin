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
import { User } from '../../users/users.component';
import { WhiteLabel } from '../white-label.component';

@Component({
  selector: 'add',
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
  templateUrl: './add.component.html',
})
export class AddComponent implements OnInit{

    requestEP = 'white_label';
    userEP = 'users'
    data: WhiteLabel[] = [];
    users: User[] = [];
    error: boolean=false
    wlFG = new FormGroup({
        name: new FormControl('', [Validators.required, this.customValidator()]),
        user_id: new FormControl('', [Validators.required, this.validateUser()]),
    })

    customValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
          const forbidden = this.data.filter((d) => d.DOMAIN_NAME == control.value).length > 0; 
          return forbidden ? { 'forbiddenValue': { value: control.value } } : null;
        };
      }
      validateUser(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
          return this.error ? { 'noValues': true } : null;
        };
      }

    constructor(private apiService: ApiService, private router: Router) {}

    ngOnInit(): void {
      this.fetchData(); 
      this.fetchUsers();
    }

      async fetchData() {
        let resp = this.apiService.send2ServerRelative(this.requestEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.data = data.result;
          }
        });
      }

     fetchUsers() {
        let resp = this.apiService.send2ServerRelative(this.userEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            let users = data.result.filter((user: User) => 
              user.ROLE_NAME == 'admin' && user.IS_ACTIVE && 
            this.data.findIndex(wl => wl.USER_ID == user.ID && wl.IS_ACTIVE) == -1);

            this.users = users;
            if(users.length == 0) {
              this.error = true;
            }
          }
        });
      }

      add() {
        if(this.wlFG.valid) {
            let formValues = this.wlFG.value;
            let body = {
                DOMAIN_NAME: formValues.name,
                USER_ID: formValues.user_id,
                IS_ACTIVE: true
            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}`, true, body
              );
              resp.subscribe((data) => {
                if (data.status == 'ok') {
                    this.router.navigate(['/home/white-label'])
                } else {
                  //Display error message
                }
              });
        }
      }
}