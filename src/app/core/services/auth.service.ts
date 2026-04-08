import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
 
  private isAuthenticated = signal<boolean>(localStorage.getItem('isAuthenticated') === 'true');

  login(pin: string): boolean {
    const ValidPin = 'AnayFran2026';
    if (pin === ValidPin) {
      this.isAuthenticated.set(true);
      localStorage.setItem('isAuthenticated', 'true');
      return true;
    }
    return false;
  }
  isLoggedIn() {
    return this.isAuthenticated();
  }

  logout() {
    this.isAuthenticated.set(false);
    localStorage.removeItem('isAuthenticated');
  }

 
}
