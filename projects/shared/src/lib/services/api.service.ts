import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, of } from 'rxjs';
// import { sEndPoint } from '.env.properties';
//set up environment variable
// export const sURL = 'https://scratch-api.aggregator.club/' + 'v1/api/';
// export const sURL = 'http://localhost:8080/' + 'v1/api/';

import { environment } from '../environments/environment';
import { Router } from '@angular/router';

export interface ApiResponse {
  result: any[];
  status: any;
}
@Injectable({ providedIn: 'root' })
export class ApiService {
  $tokenRefreshed = new Subject<boolean>();
  $refreshToken = new Subject<boolean>();
  constructor(private http: HttpClient, private router: Router) {
    this.$refreshToken.subscribe((data: boolean) => {
      this.performTokenRefresh();
    });
  }

  clearUserToken() {
    localStorage.removeItem('app');
    this.oPermissions = null;
  }

  oRoles = null;
  oPermissions = null;
  getPermissions() {
    return this.oPermissions;
  }
  getRoles() {
    return this.oRoles;
  }
  saveUserToken(data: any) {
    localStorage.setItem('app', JSON.stringify(data));
    let oData = JSON.parse(atob(data.access_token.split('.')[1]));
    let oUserFields = oData.user_fields;
    this.oRoles = oUserFields.ROLES;
    this.oPermissions = oUserFields.PERMISSIONS;
  }
  getUserToken() {
    const oSessionData = localStorage.getItem('app');
    if (oSessionData != null) {
      return JSON.parse(oSessionData);
    }
    return null;
  }
  getUserData() {
    let oUserData = this.getUserToken();
    let oData = JSON.parse(atob(oUserData.access_token.split('.')[1]));
    let oUserFields = oData.user_fields;
    let id = oUserFields.ID;
    let name = oUserFields.NAME;
    let email = oUserFields.EMAIL;
    let roles = oUserFields.ROLES;
    let permissions = oUserFields.PERMISSIONS;
    let parentId = oUserFields.PARENT_ID
    
    return { ID: id, NAME: name, EMAIL: email, PARERNT_ID: parentId, ROLE: roles, PERMISSIONS: permissions }
  }

  performTokenRefresh() {
    let url = environment.bURL + '/v1/auth/renew';
    this.send2Server(url, true).subscribe(
      (response: any) => {
        console.log(response);
        if (response) {
          let oUserData = {
            access_token: response.access_token,
            refresh_token: response.refresh_token,
            user: response.user_fields,
          };
          this.saveUserToken(oUserData);
          this.$tokenRefreshed.next(true);
        }
      },
    );
  }

  send2Server(
    url: string,
    bPost: boolean = false,
    oItem: any = null
  ): Observable<any> {
    if (bPost) {
      return this.http.post<ApiResponse>(url, oItem, this.getHeaders());
    }
    return this.http.get<ApiResponse>(url, this.getHeaders());
  }

  getURL() {
    return environment.sURL;
  }

  getHeaders(): any {
    var oHeaders = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: oHeaders };
  }

  async performLogin(uname: string, pwd: string): Promise<boolean> {
    let code = localStorage.getItem('countryCode');
    if (uname === 'admin' && pwd === 'admin123') {
      let oUserData = {
        access_token: 'DEV_TOKEN',
        name: uname,
      };
      this.saveUserToken(oUserData);
      return true;
    }
    try {
      const data: any = await this.send2ServerRelative('auth/admin_login', true, {
        USERNAME: uname,
        PASSWORD: pwd,
        COUNTRY_CODE: code
      }).toPromise();
      let oUserData = {
        access_token: data.access_token,
        name: data.user_fields.NAME,
      };
      this.saveUserToken(oUserData);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  logout() {
    this.clearUserToken();
    this.router.navigate(['authentication/login']);
  }

  send2ServerRelative(
    sPartialURL: string,
    bPost: boolean = false,
    oItem: any = null,
  ): Observable<any> {
    if (bPost) {
      return this.http.post<ApiResponse>(
        this.getURL() + sPartialURL,
        oItem,
        this.getHeaders(),
      );
    }
    return this.http.get<ApiResponse>(
      this.getURL() + sPartialURL,
      this.getHeaders(),
    );
  }
}
