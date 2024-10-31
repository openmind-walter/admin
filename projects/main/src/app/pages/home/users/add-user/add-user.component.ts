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
import { BetfairAccount } from '../../../configuration/betfair-accounts/betfair-accounts.component';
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
    bfEp = 'bf_account';
    walletEP = 'wallet';
    commissionEP = 'commission';
    riskEP = 'risk';
    roleEP = 'roles'
    data: User[] = [];
    user: User;
    roles: RoleList[] = [];
    uDataFields: any;
    isSubAccount = false;
    currencies: Currency[] = [];
    selectedTabIndex: number = 0;
    totalCommission: number;
    enableSetRCsubaccount: boolean=environment.enableSetRCsubaccount;
    userFG = new FormGroup({
        email: new FormControl('',[Validators.required, this.emailValidator()]),
        name: new FormControl('', [Validators.required, this.customValidator()]),
        password: new FormControl('', [Validators.required]),
    })
    roleFG = new FormGroup({
      role: new FormControl('', Validators.required),
      commission: new FormControl(''),
      risk: new FormControl(''),
      currency: new FormControl(''),
      enableLossLimit: new FormControl(false),
      lossLimit: new FormControl()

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
      this.fetchUser();
      this.fetchData(); 
      this.fetchRoles();
    }

    fetchUser() {
      let uDataFields = this.apiService.getUserData();
      this.uDataFields = uDataFields;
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
      }

      onSelectRole(role: any) {
        if(role == 'admin') {
          this.fetchCurrencies();
        }
      }

      fetchCurrencies() {
        let resp = this.apiService.send2ServerRelative(this.currencyEP);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.currencies = data.result;
            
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
                  let name = formValues.name
                  let resp = this.apiService.send2ServerRelative(`${this.requestEP}/${name}`);
                  resp.subscribe((data) => {
                  if (data.status == 'ok') {
                    console.log(data.result[0])
                    this.user = data.result[0];
                    this.selectedTabIndex++;
                  }
                });
                } else {
                  //Display error message
                }
              });
        }
      }

      async addRole() {
        if(this.roleFG.valid && this.user) {
          let formValues = this.roleFG.value;
          let body = {
            USER_ID: this.user.ID,
            ROLE_NAME: formValues.role,
          }

          let resp = this.apiService.send2ServerRelative(
              `${this.requestEP}/add_role`, true, body
            );

            resp.subscribe(async (data) => {
              if (data.status == 'ok') {
                debugger
                if(formValues.role == 'admin') {
                  this.addWallet(formValues.currency as string)
                }
                if(formValues.role == 'sub_account') {
                  await this.addLossLimit();
                  await this.addCommission();
                  await this.addRisk();
                }
                this.router.navigate(['/home/users'])
              } else {
                //Show error
              }
            })
        } else {
          console.log('unable to create user role')
          this.router.navigate(['/home/users'])
        }
        
      }

      async addWallet(currency: string) {
        let body = {
          USER_ID: this.user.ID,
          CURRENCY_CODE: currency,
          IS_FALLBACK: true
        }

        let resp = this.apiService.send2ServerRelative(
            `${this.walletEP}/add`, true, body
          );

          resp.subscribe((data) => {
            if (data.status == 'ok') {
              this.router.navigate(['/home/users'])
            } else {
              //Show error
            }
          })
        }

      async addCommission() {
        let formValues = this.roleFG.value;
        let rate = formValues.commission? Number(formValues.commission) : 0 ;
        
        let body = {
          USER_ID: this.user.ID,
          PARENT_ID: this.uDataFields.ID,
          RATE: rate,
        }

        let resp = this.apiService.send2ServerRelative(
            `${this.commissionEP}/sub_account`, true, body
          );

          resp.subscribe((data) => {
            if (data.status == 'ok') {
              this.router.navigate(['/home/users'])
            } else {
              //Show error
            }
          })
      }

      async addRisk() {
        let formValues = this.roleFG.value;
        let risk = formValues.risk? Number(formValues.risk) : 0 ;
        
        let body = {
          SPORT_ID: 0,
          RATE: risk,
          USER_ID: this.user.ID,
        }

        let resp = this.apiService.send2ServerRelative(
            `${this.riskEP}/sub_account`, true, body
          );

          resp.subscribe((data) => {
            if (data.status == 'ok') {
              this.router.navigate(['/home/users'])
            } else {
              //Show error
            }
          })
      }

      async addLossLimit() {
        let formValues = this.roleFG.value;
        let body = {
          USER_ID: this.user.ID,
          LOSS_LIMIT_ENABLED: formValues.enableLossLimit,
          LOSS_LIMIT: formValues.lossLimit
        }

        let resp = this.apiService.send2ServerRelative(
            `${this.requestEP}/update`, true, body
          );

          resp.subscribe((data) => {
            if (data.status == 'ok') {
              this.router.navigate(['/home/users'])
            } else {
              //Show error
            }
          })
      }

      goToCommission() {
        this.router.navigate([`/home/edit-user/${this.user.ID}/commission`]);
    
      }
    goToRiskTaking() {
      this.router.navigate([`/home/edit-user/${this.user.ID}/risk`]);
  }
}