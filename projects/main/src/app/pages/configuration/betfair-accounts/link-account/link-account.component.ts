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
import { ReactiveFormsModule } from '@angular/forms';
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
    

    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {}

    ngOnInit(): void {
      this.bf_id = this.activatedRoute.snapshot.params['ID'];
      this.activatedRoute.queryParamMap.subscribe(p => {
        this.bf_username = p.get('name');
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
        const activeUserIds = new Set(this.accountUsers?.map(item => item.USER_ID));
        // Map through users and determine if they are linked
        const mapedUsers = this.users.map(currentItem1 => ({
          ...currentItem1,
          IS_LINKED: activeUserIds?.has(currentItem1.ID),
        }));
      
        this.usersList=mapedUsers;
      }

      // onCheckBoxClick(userId: string, event: any) {
      //   let body = {
      //     BF_ACCOUNT_ID: this.bf_id,
      //     USER_ID: userId,
      //   };
    
      //   let path = '';
      //   if (event.checked) {
      //     path = `${this.requestEP}`;
      //   } else {
      //     path = `${this.requestEP}/unlink`;
      //   }
    
      //   let resp = this.apiService.send2ServerRelative(
      //     path,
      //     true,
      //     body,
      //   );
      //   resp.subscribe((data) => {
      //     if (data.status == 'ok')
      //        this.fetchAccountUsers();

      //   });
      // }


      onCheckBoxClick(userId: string, event: any) {
        if(event.checked) {
            let body = {
            REF_ID: this.bf_id,
            USER_ID: userId,
            IS_ACTIVE: false,     
          };
    
          let resp = this.apiService.send2ServerRelative(
            `${this.requestEP}/add_link`,
            true,
            body,
          );
          resp.subscribe((data) => {
            if (data.status == 'ok') {
              this.router.navigate(['/configuration/betfair-accounts']);
            }
          });
        }
       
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