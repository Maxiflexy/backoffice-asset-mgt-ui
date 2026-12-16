import { inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';

/**
 * Drives a top-of-page route loading indicator (progress bar + "slow" pill).
 *
 * It listens to router navigation events and exposes signals that a
 * component (e.g. a loader bar in the app shell) can bind to:
 *  - `isLoading`          -> whether the loader should be mounted/visible
 *  - `progress`           -> bar width as a percentage (0-100)
 *  - `showSlowIndicator`  -> true when navigation takes longer than expected
 *  - `isFadingOut`        -> true during the fade-out after completion
 */
@Injectable({ providedIn: 'root' })
export class RouteLoaderService {
  private readonly router = inject(Router);

  /** True from navigation start until the fade-out has finished. */
  readonly isLoading = signal(false);

  /** Current bar width in percent. Trickles to 95%, then jumps to 100% on completion. */
  readonly progress = signal(0);

  /** Shown only if navigation (e.g. lazy chunk loading) takes longer than 250ms. */
  readonly showSlowIndicator = signal(false);

  /** Lets the template apply a fade-out transition after the bar hits 100%. */
  readonly isFadingOut = signal(false);

  /** Interval that simulates incremental progress while navigating. */
  private trickleId?: ReturnType<typeof setInterval>;

  /** All pending one-off timers (slow indicator, completion, reset), cleared together. */
  private timeoutIds: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    // takeUntilDestroyed() auto-unsubscribes if the service is ever destroyed
    // (a no-op for providedIn: 'root', but keeps this safe if scoping changes).
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        // NavigationStart fires before lazy route chunks load, so it also
        // covers route config loading. No need to listen to RouteConfigLoad* events.
        this.start();
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Every navigation ends in exactly one of these three events.
        this.complete();
      }
    });
  }

  /** Resets state and begins the loading animation. */
  start() {
    // Cancel anything left over from a previous navigation so timers never stack.
    this.clearTimers();

    this.isFadingOut.set(false);
    this.showSlowIndicator.set(false);
    this.isLoading.set(true);
    this.progress.set(12); // Start with a small head start so the bar is immediately visible.

    // Fake progress: fast at first, slower as it nears the end, never past 95%
    // (the last stretch is reserved for the real completion in `complete()`).
    this.trickleId = setInterval(() => {
      const current = this.progress();
      if (current >= 95) return;

      const increment =
        current < 35
          ? Math.random() * 10 + 6 // 0-35%:  large steps
          : current < 65
            ? Math.random() * 5 + 3 // 35-65%: medium steps
            : current < 85
              ? Math.random() * 3 + 1 // 65-85%: small steps
              : 0.5; // 85-95%: crawl

      this.progress.set(Math.min(95, current + increment));
    }, 180);

    // If navigation is still pending after 250ms (slow network or chunk load),
    // reveal the "slow" indicator. It is cancelled by clearTimers() if navigation
    // finishes first, so no extra isLoading check is needed.
    this.later(() => this.showSlowIndicator.set(true), 250);
  }

  /** Finishes the bar at 100%, fades it out, then resets all state. */
  complete() {
    this.clearTimers();
    this.progress.set(100);

    // Wait briefly so the 100% width transition can render before fading.
    this.later(() => {
      this.isFadingOut.set(true);
      this.showSlowIndicator.set(false);

      // Once the fade-out transition is done, return to the idle state.
      this.later(() => {
        this.isLoading.set(false);
        this.isFadingOut.set(false);
        this.progress.set(0);
      }, 250);
    }, 180);
  }

  /** Schedules a timeout and tracks its id so `clearTimers()` can cancel it. */
  private later(fn: () => void, ms: number) {
    this.timeoutIds.push(setTimeout(fn, ms));
  }

  /** Stops the trickle interval and cancels every pending timeout. */
  private clearTimers() {
    clearInterval(this.trickleId);
    this.timeoutIds.forEach(clearTimeout);
    this.timeoutIds = [];
  }
}
