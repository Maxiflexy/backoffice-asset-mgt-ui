import { inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router, NavigationEnd, Route } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class RouteService {
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  private currentUrl = this.router.url;
  private previousUrl?: string;

  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.previousUrl = this.currentUrl;
        this.currentUrl = event.urlAfterRedirects;
      }
    });
  }

  getCurrentRoute(): string {
    return this.router.url;
  }

  getRouteParameter(param: string): string | null {
    return this.activatedRoute.snapshot.paramMap.get(param);
  }

  getQueryParam(param: string): string | null {
    return this.activatedRoute.snapshot.queryParamMap.get(param);
  }

  getPreviousRoute(): string | undefined {
    if (this.previousUrl === '/login' || this.previousUrl === '/') {
      return '/app/profile';
    }
    return this.previousUrl;
  }
}
