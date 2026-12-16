import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, Subscription, fromEvent, interval, merge } from 'rxjs';
import { throttle } from 'rxjs';
import { ConfigService } from '../../config.service';

@Injectable({
  providedIn: 'root',
})
export class IdleService implements OnDestroy {
  private idleSubject = new Subject<boolean>();
  private timeout = 0;
  private lastActivity: number = Date.now();
  private idleCheckInterval = 10 * 1000; // 10 seconds
  private idleSubscription!: Subscription;
  private activitySubscription!: Subscription;

  get idleState(): Observable<boolean> {
    return this.idleSubject.asObservable();
  }

  constructor(private config: ConfigService) {
    this.timeout = this.config.appTimeout;
    this.setupActivityListeners();
    this.startWatching();
  }

  private setupActivityListeners() {
    // List of user interaction events
    const events = ['mousemove', 'keydown', 'click', 'touchstart'];

    // Create an observable for each event and merge them
    this.activitySubscription = merge(
      ...events.map((event) => fromEvent(document, event)),
    ).subscribe(() => this.resetTimer());
  }

  private startWatching() {
    this.idleSubscription = interval(this.idleCheckInterval).subscribe(() => {
      const now = Date.now();
      if (now - this.lastActivity > this.timeout * 1000) {
        this.idleSubject.next(true); // User is idle
      }
    });
  }

  resetTimer() {
    this.lastActivity = Date.now();
    this.idleSubject.next(false); // User is active
  }

  stopWatching() {
    this.idleSubscription?.unsubscribe();
    this.activitySubscription?.unsubscribe();
  }

  ngOnDestroy(): void {
    this.stopWatching();
  }
}
