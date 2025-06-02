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
  requestEP = 'users';
  permissionEP = 'user_permissions';
  data: User[] = [];
  columnsToDisplay = ['NAME'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement: RoleList | null = null;
  permissionsUnderUser: UserPermissionList[] = [];
  permissions: PermissionList[] = [];

  isLoadingResults = true;
  isRateLimitReached = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.fetchData();
    this.fetchPermissions();
  }

  // Validate existing role name
  customValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const forbidden =
        this.data.filter((d) => d.NAME == control.value).length > 0;
      return forbidden ? { forbiddenValue: { value: control.value } } : null;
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
        this.data = data.filter(d => d.ROLE_NAME == 'operator');
      });
  }

  fetch(url: string): Observable<ApiResponse> {
    return this.apiService.send2ServerRelative(url);
  }

  fetchPermissions() {
    let uData = this.apiService.getUserData();
    this.permissions = uData.PERMISSIONS.split(',').map((name: any) => {
      return {
        NAME: name,
        IS_ENABLED: true
      }
    });

  }

  getPermissions(id: string) {
    let resp = this.apiService.send2ServerRelative(`permissions/get_by_user/${id}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.permissionsUnderUser = data.result;
        let updatedPermissions = this.updatePermissionList(data.result);
        this.permissions = updatedPermissions;
      }
    });
  }

  updatePermissionList(rolePermissions: UserPermissionList[]) {
    let permissions = this.permissions.reduce(
      (perms: PermissionList[], currentItem1) => {
        let matchingItem = rolePermissions.find(
          (item) => item.PERMISSION_NAME === currentItem1.NAME,
        );
        if (matchingItem) {
          perms.push({ ...currentItem1, IS_ENABLED: true });
        } else {
          perms.push({ ...currentItem1, IS_ENABLED: false });
        }
        return perms;
      },
      [],
    );

    return permissions;
  }

  onCheckBoxClick(permissionName: string, event: any) {
    let body = {
      PERMISSION_NAME: permissionName,
      USER_ID: this.expandedElement?.ID,
    };

    let path = '';
    if (event.checked) {
      path = 'add';
    } else {
      path = 'delete';
    }

    this.isLoadingResults = true;
    let resp = this.apiService.send2ServerRelative(
      `${this.permissionEP}/${path}`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.isLoadingResults = false;
        this.router.navigate([this.router.url]);
    });
  }
}

export interface UserPermissionList {
  PERMISSION_NAME: string;
  USER_ID: string;
}

export interface RoleList {
  ID: string;
  NAME: string;
}

export interface PermissionList {
  NAME: string;
  DESCRIPTION: string;
  IS_ENABLED: boolean;
}
