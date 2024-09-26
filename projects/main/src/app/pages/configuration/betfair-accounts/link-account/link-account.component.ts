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
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MaterialModule } from '../../../../material.module';
import {MatListModule} from '@angular/material/list';
import { User } from '../../../home/users/users.component';
import { BetfairAccount } from '../betfair-accounts.component';

@Component({
  selector: 'link-account/:ID',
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
    MatListModule,
    RouterLink
  ],
  providers: [ApiService],
  templateUrl: './link-account.component.html',
})
export class LinkAccountComponent implements OnInit, AfterViewInit{

    requestEP = 'bf_account';
    userEP = 'users';
    bf_id: number;
    bf_username: any;
    addNew = false;
    accountUsers: BetfairAccount[] = [];
    users: User[]=[];
    usersList: User[]=[];
    name = new FormControl('', Validators.required)
    linkToAdmin: any;
    error: boolean=false;
    errorMsg:string;
    

    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {}

    ngOnInit(): void {
      this.bf_id = this.activatedRoute.snapshot.params['ID'];
      this.activatedRoute.queryParamMap.subscribe(p => {
        this.bf_username = p.get('name');
        this.linkToAdmin = p.get('linkToAdmin');
      });
      this.fetch();
      this.fetchAccountUsers();
    }

    ngAfterViewInit(): void {
      this.fetchAccountUsers();
    }

      async fetch() {
        let resp = this.apiService.send2ServerRelative(`${this.userEP}/getByParent`);
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.users = data.result;
          }
        });
      }

       async fetchAccountUsers() {
         //fetch users from bf account link where is active
         let resp = this.apiService.send2ServerRelative(`${this.requestEP}/get/${this.bf_id}`);
         resp.subscribe(async (data) => {
           if (data.status == 'ok') {
             this.accountUsers = data.result;
             this.filterUserList();
           }
         });
      }

       filterUserList() {
        const activeUsersMap = new Map(
          this.accountUsers?.map(item => [item.USER_ID, item.IS_LINKED])
        );
        // Map through users and determine if they are linked
        const mapedUsers = this.users.map(currentItem1 => ({
          ...currentItem1,
          IS_LINKED: activeUsersMap.get(currentItem1.ID) || false,
        }));
      
        this.usersList=mapedUsers;
      }

      onCheckBoxClick(userId: string, event: any) {
        let path = '';
        if (event.checked) {
          path = `${this.requestEP}/add_link`;
        } else {
          path = `${this.requestEP}/unlink`;
        }
    
        let body = {
          REF_ID: this.bf_id,
          USER_ID: userId,
          IS_ACTIVE: false,     
        };    
    
        let resp = this.apiService.send2ServerRelative(
          path,
          true,
          body,
        );  
        resp.subscribe((data) => {
          if (data.status == 'ok') {
             window.location.reload();
          }
        });

      }

      linkAccount() {
        let body = {
          REF_ID: this.bf_id,
          USERNAME: this.name.value,
          IS_ACTIVE: false,     
        };   
        let resp = this.apiService.send2ServerRelative(
          `${this.requestEP}/link_account`,
          true,
          body,
        );  
        resp.subscribe((data) => {
          if (data.status == 'ok') {
            this.router.navigate(['/configuration/betfair-accounts']);
          } else {
            this.error = true;
            this.errorMsg = data.result[0];
          }
        });
      }
}

export interface BFUser {
  BF_ACCOUNT_ID: number,
  OWNER_USER_ID: string,
  USER_ID: string,
  USER_PARENT_ID: string,
  IS_ACTIVE: boolean,
  CREATED_ON: string

}