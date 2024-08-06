import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class SessionTimeoutService {
  private lastActivity: number = Date.now();
  private readonly sessionTimeout: number = 900000; // 15 minutes in milliseconds

  constructor(private router: Router, private apiService: ApiService) {
    this.setupSessionTimeout();
  }

  private setupSessionTimeout() {
    setInterval(() => {
      const currentTime = Date.now();
      if (currentTime - this.lastActivity > this.sessionTimeout) {
        this.logout();
      }
    }, 1000);
  }

  updateLastActivity() {
    this.lastActivity = Date.now();
  }

  private logout() {
    this.apiService.clearUserToken();
    this.router.navigate(['authentication/login']);
  }
}