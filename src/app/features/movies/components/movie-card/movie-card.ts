import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { Movie } from '../../../../core/models/movie';
import { AuthService } from '../../../../core/services/auth.service';
import { WatchlistService } from '../../../../core/services/watchlist.service';
import { handlePosterError, resolvePosterUrl } from '../../../../core/utils/poster';

@Component({
  selector: 'app-movie-card',
  templateUrl: './movie-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieCard {
  readonly movie = input.required<Movie>();
  readonly detailsRequested = output<Movie>();

  private readonly auth = inject(AuthService);
  private readonly watchlist = inject(WatchlistService);
  private readonly router = inject(Router);

  protected readonly isAuthenticated = this.auth.isAuthenticated;
  protected readonly posterUrl = computed(() => resolvePosterUrl(this.movie().Poster));
  protected readonly isAdded = computed(() =>
    this.watchlist.movies().some((movie) => movie.imdbID === this.movie().imdbID),
  );

  protected openDetails(): void {
    this.detailsRequested.emit(this.movie());
  }

  protected onCardKeydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openDetails();
    }
  }

  protected onAddClick(event: Event): void {
    event.stopPropagation();
    if (!this.isAuthenticated()) {
      void this.router.navigate(['/login']);
      return;
    }
    this.addToMyList();
  }

  private addToMyList(): void {
    this.watchlist.add(this.movie());
  }

  protected onImageError(event: Event): void {
    handlePosterError(event);
  }
}
