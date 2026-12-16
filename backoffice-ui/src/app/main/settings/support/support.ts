import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { MatIconModule } from '@angular/material/icon';
import { AddContact } from './components/add-contact/add-contact';
import { MatDialog } from '@angular/material/dialog';
import { AddSocialLink } from './components/add-social-link/add-social-link';
import { SupportSettingsStore } from '../../../store/support-settings/support-settings.store';
import { SupportSettings } from '../../../core/models/class/support-settings.model';

@Component({
  selector: 'app-support',
  imports: [CustomBackButtonComponent, CustomButtonComponent, MatIconModule],
  templateUrl: './support.html',
  styleUrl: './support.scss',
})
export class Support implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly supportSettingsStore = inject(SupportSettingsStore);

  readonly settings = signal<SupportSettings | null>(null);

  readonly contact = computed(() => this.settings()?.contact ?? null);

  readonly supportEmail = computed(() => this.contact()?.emailAddress ?? '');

  readonly socialLinks = computed(() => {
    const links = this.settings()?.socialLinks;

    return [
      {
        name: 'X (formerly Twitter)',
        icon: 'twitter',
        link: links?.twitter ?? '',
        class: 'theme-fill',
      },
      { name: 'Instagram', icon: 'instagram', link: links?.instagram ?? '', class: 'theme-fill' },
      { name: 'LinkedIn', icon: 'linkedin', link: links?.linkedin ?? '', class: 'theme-stroke' },
      { name: 'Facebook', icon: 'facebook', link: links?.facebook ?? '', class: 'theme-fill' },
      { name: 'WhatsApp', icon: 'whatsapp', link: links?.whatsapp ?? '', class: 'theme-fill' },
    ];
  });

  constructor() {
    effect(() => {
      if (this.supportSettingsStore.success()) {
        this.settings.set(this.supportSettingsStore.response());
        this.supportSettingsStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.supportSettingsStore.getSupportSettings();
  }

  addContact() {
    this.dialog.open(AddContact, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      autoFocus: false,
      data: { contact: this.contact() },
    });
  }

  addSocialLink() {
    this.dialog.open(AddSocialLink, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      autoFocus: false,
      data: { socialLinks: this.settings()?.socialLinks },
    });
  }
}
