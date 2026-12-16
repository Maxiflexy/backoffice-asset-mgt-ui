import { Component, EventEmitter, inject, Input, OnInit, Output, computed } from '@angular/core';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'ngx-avatars';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthenticationService } from '../../../core/services/authentication.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, AvatarModule, MatMenuModule, MatIconModule, MatToolbarModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class HeaderComponent implements OnInit {
  @Input() opened!: boolean;
  @Input() mode!: string;
  @Output() toggleSideNav: EventEmitter<any> = new EventEmitter();
  userName: string;
  pageTitle: string | any;
  menu = ['Profile'];

  private readonly router = inject(Router);
  private readonly activatedRouter = inject(ActivatedRoute);
  public iconRegistry = inject(MatIconRegistry);
  public dialog = inject(MatDialog);
  private readonly authService = inject(AuthenticationService);

  readonly currentUser = this.authService.currentUser;

  /** Never renders "null null" when the profile is missing or partially filled. */
  readonly displayName = computed(() => {
    const user: any = this.currentUser();
    const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();
    return name || user?.email || '';
  });

  constructor() {
    this.userName = 'big-meek';
  }

  ngOnInit(): void {
    this.setPageTitle();
    this.router.events.subscribe((event) => {
      this.setPageTitle();
    });
  }

  sideNavToggle() {
    this.toggleSideNav.emit();
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 300);
  }

  setPageTitle() {
    const childRoute = this.activatedRouter.firstChild;

    if (childRoute != null && childRoute.snapshot.data['title'])
      this.pageTitle = childRoute.snapshot.data['title'];
  }

  async logout() {
    try {
      await firstValueFrom(this.authService.logout());
    } catch {
      // proceed with local logout regardless
    } finally {
      this.authService.clearSession();
      this.router
        .navigate(['/login'])
        .then((navigated) => console.log('[logout] navigate(/login) resolved:', navigated))
        .catch((err) => console.error('[logout] navigate(/login) rejected:', err));
    }
    this.authService.logout();
  }
}
