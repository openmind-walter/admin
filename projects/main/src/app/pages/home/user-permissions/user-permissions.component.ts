import {AfterViewInit, Component, OnInit} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {ApiService} from '../../../../../../shared/src/lib/services/api.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {MaterialModule} from '../../../material.module';
import {MatListModule} from '@angular/material/list';
import { CountryList } from "../../settings/supported-countries/supported-countries.component";
import {TablerIconsModule} from 'angular-tabler-icons';
import {NgIf} from "@angular/common";

@Component({
  selector: 'user-permissions',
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
    TablerIconsModule,
    MaterialModule,
    MatListModule,
    RouterLink,
    NgIf
  ],
  providers: [ApiService],
  templateUrl: './user-permissions.component.html',
})
export class UserPermissionsComponent implements  AfterViewInit{

    requestEP = 'white_label/permissions';
    username: any;
    userRole: any;
    userId : any;
    uData: any;
    addNew = false;
    wlPermissions:WhiteLabelPermissions[] = [];
    countries:CountryList[]=[];
    data:CountryList[]=[];
    isAllSelected: boolean=false;
    isLoadingResults = true;
    isRateLimitReached = false;
    canConfigurePermission = false
    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {
      this.userId = localStorage.getItem('userId');
      this.username = localStorage.getItem('userName');
      this.userRole = localStorage.getItem('userRole') ? localStorage.getItem('userRole') : '';
      this.uData = this.apiService.getUserData();
    }

    ngAfterViewInit() {
      this.fetch();
    }

      async fetch() {
        this.isLoadingResults = true;
        this.isRateLimitReached = false;


        let resp = this.apiService.send2ServerRelative(`${this.requestEP}/child/${this.userId}`);
        resp.subscribe((data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            this.wlPermissions = data.result;
          } else {
            this.isLoadingResults = false;
            this.isRateLimitReached = true;
          }
        });
      }


  getPermissionConfigurationMessage(): string {
    const { userId, uData, userRole } = this;

    // Case 1: No user selected AND current user is Admin or Super Master
    if (!userId ) {
      return 'Please select a user from Home page to configure permissions.';
    }

    // Case 3: User selected, but role mismatch for Admin
    if (userId && userRole !== 'super_master' && uData.ROLE === 'admin') {
      return 'You can only configure permission for super master';
    }

    // Case 4: User selected, but role mismatch for Super Master
    if (userId && userRole !== 'master' && uData.ROLE === 'super_master') {
      return 'You can only configure permission for master';
    }

    this.canConfigurePermission = true;
    return '';
  }
  onCheckBoxClick(permissionName: string, isOverride: boolean, event: any) {

    let body = {
      USER_ID: this.userId,
      PERMISSION_NAME: permissionName,
      IS_OVERRIDE: isOverride,
      IS_ACTIVE: event.checked,
    };

    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    let resp = this.apiService.send2ServerRelative(
      this.requestEP,
      true,
      body,
    );
    resp.subscribe((data) => {
      this.isLoadingResults = false;
      if (data.status == 'ok'){
        this.fetch();
      } else {
        this.isLoadingResults = false;
        this.isRateLimitReached = true;
      }
    });
  }

  convertCamelCase(str: string) {
    const spacedStr = str.replace(/([A-Z])/g, ' $1');
    return spacedStr.charAt(0).toUpperCase() + spacedStr.slice(1);
  }

}

export interface WhiteLabelPermissions {
  PERMISSION_NAME: string,
  IS_OVERRIDE: boolean,
  IS_ACTIVE: boolean,
}
