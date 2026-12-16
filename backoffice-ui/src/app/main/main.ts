import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer, Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { RouteHelper } from '../core/helpers/route.helper';
import { SidebarComponent } from '../shared/components/sidebar/sidebar';
import { HeaderComponent } from '../shared/components/header/header';

@Component({
  selector: 'app-main',
  imports: [MatSidenavModule, RouterOutlet, SidebarComponent, HeaderComponent, MatIconModule],
  templateUrl: './main.html',
  styleUrl: './main.scss',
})
export class Main implements OnInit, AfterViewInit {
  readonly sidenavWidth = 270;
  readonly sidenavCollapsedWidth = 80;

  icons = [
    'back-arrow',
    'arrow-down',
    'arrow-right',
    'arrow-left',
    'bell',
    'calendar',
    'minimizer',
    'filter',
    'download',
    'eye',
    'more',
    'close',
    'eye-white',
    'more-white',
    'close-circle',
    'search',
    'pdf',
    'jpeg',
    'logout',
    'password',
    'mail',
    'phone',
    'facebook',
    'twitter',
    'linkedin',
    'whatsapp',
    'instagram',
    'edit',
    'warn',
    'delete',
    'sms',
    'add',
    'export',
    'people',
    'lock',
    'calculator',
    'bank',
    'layer',
    'key',
  ];

  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly observer = inject(BreakpointObserver);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly titleService = inject(Title);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  private registerIcons() {
    this.icons.forEach((icon) => {
      this.iconRegistry.addSvgIcon(
        icon,
        this.sanitizer.bypassSecurityTrustResourceUrl(`assets/icons/${icon}.svg`),
      );
    });
  }

  @ViewChild(MatSidenav)
  sidenav!: MatSidenav;
  pageTitle!: string;
  isCollapsed = this.loadCollapsedState();

  constructor() {
    this.registerIcons();
  }

  private loadCollapsedState(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    return localStorage.getItem('sidebar-collapsed') === 'true';
  }

  private saveCollapsedState() {
    localStorage.setItem('sidebar-collapsed', String(this.isCollapsed));
  }

  ngOnInit(): void {
    RouteHelper.updateTitle(this.router, this.activatedRoute, this.titleService).subscribe(
      (title) => {
        this.pageTitle = title;
      },
    );
  }

  ngAfterViewInit() {
    this.observer.observe(['(max-width: 1024px)']).subscribe((res) => {
      if (res.matches) {
        this.sidenav.mode = 'over';
        this.sidenav.close();
        this.isCollapsed = false;
        this.saveCollapsedState();
      } else {
        this.sidenav.mode = 'side';
        this.sidenav.open();
      }
    });
  }

  toggleSideNav() {
    this.sidenav.toggle();
  }

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.saveCollapsedState();
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 300);
  }

  get currentSidenavWidth() {
    return this.isCollapsed ? this.sidenavCollapsedWidth : this.sidenavWidth;
  }
}
