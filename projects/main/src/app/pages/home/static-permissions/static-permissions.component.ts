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
import {TablerIconsModule} from 'angular-tabler-icons';

@Component({
  selector: 'static-permissions',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatPaginator,
    MatSortModule,
    MatTableModule,
    MatInputModule,
    MatButton,
    TablerIconsModule,
    MaterialModule,
    MatListModule,
    RouterLink
  ],
  providers: [ApiService],
  templateUrl: './static-permissions.component.html',
})
export class StaticPermissionsComponent implements  AfterViewInit{

    requestEP = 'permissions';
    data: Permission[];
    adminList: Permission[];
    desktopList: Permission[];
    isLoadingResults = true;
    isRateLimitReached = false;
    constructor(private apiService: ApiService, private router: Router,  private activatedRoute: ActivatedRoute) {
    }

    ngAfterViewInit() {
      this.fetch();
    }

      async fetch() {
        this.isLoadingResults = true;
        this.isRateLimitReached = false;

        let resp = this.apiService.send2ServerRelative(this.requestEP);
        resp.subscribe((data) => {
          this.isLoadingResults = false;
          if (data.status == 'ok') {
            this.data = data.result;
            this.adminList = this.data.filter((r) => r.CHANNEL == 'ADMIN');
            this.desktopList = this.data.filter((r) => r.CHANNEL == 'DESKTOP');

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

export interface Permission {
  NAME: string;
  DESCRIPTION: string;
  IS_ENABLED: boolean;
  CHANNEL: string;
}
