import {AfterViewInit, Component, OnInit} from '@angular/core';
import {animate, state, style, transition, trigger,} from '@angular/animations';
import {MaterialModule} from '../../../material.module';
import {CommonModule} from '@angular/common';
import {merge, Observable, of as observableOf} from 'rxjs';
import {catchError, map, startWith, switchMap} from 'rxjs/operators';
import {ApiResponse, ApiService,} from '../../../../../../shared/src/lib/services/api.service';
import {Router, RouterLink} from '@angular/router';
import {MatFormFieldModule} from '@angular/material/form-field';
import {AbstractControl, FormBuilder, ReactiveFormsModule, ValidatorFn,} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {User} from "../users/users.component";
import {WhiteLabelPermissions} from "../white-label/wl-permissions/wl-permissions.component";

@Component({
  selector: 'operators',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    RouterLink,
  ],
  templateUrl: './operators.component.html',
  styleUrls: ['./operators.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition(
        'expanded <=> collapsed',
        animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
      ),
    ]),
  ],
})
export class OperatorsComponent implements AfterViewInit, OnInit {
  requestEP = 'operators';
  permissionEP = 'white_label/permissions';
  data: User[] = [];
  columnsToDisplay = ['NAME'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement: Operator | null = null;
  permissionsUnderUser: UserPermissionList[] = [];
  permissions: WhiteLabelPermissions[] = [];
  uData: any;
  isLoadingResults = true;
  isRateLimitReached = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private fb: FormBuilder,
  ) {
  }

  ngOnInit(): void {
    this.uData = this.apiService.getUserData();
  }

  ngAfterViewInit(): void {
    this.fetchData();
    // this.fetchPermissions();
  }

  // Validate existing role name
  customValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const forbidden =
        this.data.filter((d) => d.NAME == control.value).length > 0;
      return forbidden ? {forbiddenValue: {value: control.value}} : null;
    };
  }

  async fetchData() {
    merge()
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          return this.fetch(this.requestEP);
        }),
        map((data) => {
          // Flip flag to show that loading has finished.
          this.isLoadingResults = false;
          this.isRateLimitReached = false;
          // this.resultsLength = data.result.length;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        }),
      )
      .subscribe((data) => {
        this.data = data;
      });
  }

  fetch(url: string): Observable<ApiResponse> {
    return this.apiService.send2ServerRelative(url);
  }

  // fetchPermissions() {
  //   let uData = this.apiService.getUserData();
  //   this.permissions = uData.PERMISSIONS.split(',').map((name: any) => {
  //     return {
  //       NAME: name,
  //       IS_ENABLED: true
  //     }
  //   });
  //
  // }

  async getPermissions(id: string) {
    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    let ep = this.uData.ROLE == 'super_admin' ?  `${this.permissionEP}/${id}`: `${this.permissionEP}/child/${id}`
    let resp = this.apiService.send2ServerRelative(ep);
    resp.subscribe((data) => {
      this.isLoadingResults = false;
      if (data.status == 'ok') {
        this.permissions = data.result;
      } else {
         this.isLoadingResults = false;
        this.isRateLimitReached = true;
      }
    });
  }

  // getPermissions(id: string) {
  //   let resp = this.apiService.send2ServerRelative(`permissions/get_by_user/${id}`);
  //   resp.subscribe((data) => {
  //     if (data.status == 'ok') {
  //       this.permissionsUnderUser = data.result;
  //       let updatedPermissions = this.updatePermissionList(data.result);
  //       this.permissions = updatedPermissions;
  //     }
  //   });
  // }

  // updatePermissionList(rolePermissions: UserPermissionList[]) {
  //   let permissions = this.permissions.reduce(
  //     (perms: PermissionList[], currentItem1) => {
  //       let matchingItem = rolePermissions.find(
  //         (item) => item.PERMISSION_NAME === currentItem1.NAME,
  //       );
  //       if (matchingItem) {
  //         perms.push({ ...currentItem1, IS_ENABLED: true });
  //       } else {
  //         perms.push({ ...currentItem1, IS_ENABLED: false });
  //       }
  //       return perms;
  //     },
  //     [],
  //   );
  //
  //   return permissions;
  // }

  onCheckBoxClick(permissionName: string, isOverride:boolean, event: any) {

    let body = {
      PERMISSION_NAME: permissionName,
      USER_ID: this.expandedElement?.ID,
      IS_OVERRIDE: isOverride,
      IS_ACTIVE: event.checked,
    };

    this.isLoadingResults = true;
    this.isRateLimitReached = false;
    let resp = this.apiService.send2ServerRelative(
      this.permissionEP,
      true,
      body,
    );
    resp.subscribe((data) => {
      this.isLoadingResults = false;
      if (data.status == 'ok') {
        this.getPermissions(<string>this.expandedElement?.ID);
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

export interface UserPermissionList {
  PERMISSION_NAME: string;
  USER_ID: string;
}

export interface Operator {
  ID: string;
  NAME: string;
}

export interface PermissionList {
  NAME: string;
  DESCRIPTION: string;
  IS_ENABLED: boolean;
}
