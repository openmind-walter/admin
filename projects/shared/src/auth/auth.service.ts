import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
  })

export class AuthService {
    isLoggedIn = false;
    private logoutSignal = new Subject<void>();

    constructor(private http: HttpClient) {}
    private httpOptions = {  headers: new HttpHeaders({ 'Content-Type': 'application/json' })};
    private loginUrl = "http://localhost:8000/auth/login";

    // async authenticate(user: User) : Promise<Observable<User>> {
    //    this.isLoggedIn = true
    //    return this.http.post<User>(this.loginUrl, user, this.httpOptions);
    // }

    authenticate(user: User) : Observable<User> {
      this.isLoggedIn = true
      return this.http.post<User>(this.loginUrl, user, this.httpOptions);
   }

  triggerLogout() {
    this.logoutSignal.next();
  }

  //observe logout event
  onLogout () {
    return this.logoutSignal.asObservable();

  }

  logout(): void {
      this.isLoggedIn = false;
  }
  
  changePassword() {
    //implement change password
    console.log('password changed')
  }  
}

export interface User {
    email: any,
    password: any,
}

export interface passwordObject {
  password: any,
  newPassword: any,
  confirmNewPassword: any
}
