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
import { environment } from '../../../../../../../shared/src/lib/environments/environment';

@Component({
  selector: 'edit-user/:ID',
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
    riskEP='risk';
    data: User[] = [];
    user: User;
    roles: RoleList[] = [];
    username: any;
    userFG: FormGroup;
    ID:String

    enableSetRCsubaccount: boolean=environment.enableSetRCsubaccount;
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

         let userId  = this.activatedRoute.snapshot.params['ID'];
         this.ID=userId
        this.activatedRoute.queryParamMap.subscribe(p => {
          this.username = p.get('name');
        });

      

        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${this.username}`);
        resp.subscribe(async (data) => {
          if (data.status == 'ok') {
            let account = data.result[0];
            this.user = account;
            if(account.ROLE_NAME == 'sub_account') {
              await this.fetchRisk(userId);
            }
            this.userFG.patchValue({
              role: account.ROLE_NAME,
              enableLossLimit: account.LOSS_LIMIT_ENABLED,
              lossLimit: account.LOSS_LIMIT < 0 ? -account.LOSS_LIMIT : account.LOSS_LIMIT,
            })            
          }
        })
        
    }

    initForm() {
      this.userFG = this.fb.group({
        role: ['', Validators.required],
        enableLossLimit: [false],
        lossLimit: [],
        risk: []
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

    async fetchRisk(userId:string) {
      let resp = this.apiService.send2ServerRelative(`${this.riskEP}/${userId}`);
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.userFG.patchValue({
            risk: data.result[0]['RATE']
          })      
          // this.risk = Number(data.result[0]['RATE'])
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
    }


    ngAfterViewInit(): void {

    }

    //Currently no fields to be updated
      updateUser() {
        if(this.userFG.valid) {
            let formValues = this.userFG.value;
            let lossLimit = formValues.enableLossLimit ? formValues.lossLimit : 
            this.user.LOSS_LIMIT !=null ? -this.user.LOSS_LIMIT : undefined;
            let body = {
              USER_ID: this.user.ID,
              LOSS_LIMIT_ENABLED: formValues.enableLossLimit,
              LOSS_LIMIT: lossLimit
            }

            let resp = this.apiService.send2ServerRelative(
                `${this.requestEP}/update`, true, body
              );

              resp.subscribe((data) => {
                if (data.status == 'ok') {
                  console.log(data.status)
                  //show success msg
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

          resp.subscribe(async (data) => {
            if (data.status == 'ok') {
              if(formValues.role == 'sub_account') {
                await this.updateRisk();
              }
              this.router.navigate(['/home/users'])
            }
          });

      }

      async updateRisk() {
        let formValues = this.userFG.value;
        let body = {
          USER_ID: this.user.ID,
          RATE: formValues.risk,
        }

        let resp = this.apiService.send2ServerRelative(
            `${this.riskEP}/update/sub_account`, true, body
          );

          resp.subscribe(async (data) => {
            if (data.status == 'ok') {
              this.router.navigate(['/home/users'])
            }
          });

      }




    goToCommission() {
      this.router.navigate([`/home/edit-user/${this.ID}/commission`]);
  
    }
  goToRiskTaking() {
    this.router.navigate([`/home/edit-user/${this.ID}/risk`]);
}
  
}