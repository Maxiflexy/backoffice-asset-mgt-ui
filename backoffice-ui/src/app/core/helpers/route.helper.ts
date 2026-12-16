import { Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map, Observable } from 'rxjs';

export class RouteHelper {

  // Static function to retrieve the parent route
  static getParentRoute(route: ActivatedRoute): string | null {
    let parentRoute = route.parent;

    // Traverse up to the parent route
    while (parentRoute && parentRoute.routeConfig) {
      // If a parent route is found, return its path
      if (parentRoute.routeConfig.path) {
        return parentRoute.routeConfig.path;
      }
      parentRoute = parentRoute.parent;
    }

    // Return null if no parent route is found
    return null;
  }

  static updateTitle(router: Router, activatedRoute: ActivatedRoute, titleService: Title): Observable<string> {
    return router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => {
        const rt = this.getChild(activatedRoute);
        let pageTitle = rt.snapshot.data['title'] || history.state.data?.title || '';

        titleService.setTitle(pageTitle);
        return pageTitle;
      })
    );
  }

  private static getChild(activatedRoute: ActivatedRoute): ActivatedRoute {
    if (activatedRoute.firstChild) {
      return this.getChild(activatedRoute.firstChild);
    } else {
      return activatedRoute;
    }
  }
}
