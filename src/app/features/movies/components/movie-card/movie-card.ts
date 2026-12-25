import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Movie } from '../../../../core/models/movie';
import { WatchlistService } from '../../../../core/services/watchlist.service';
import { handlePosterError, resolvePosterUrl } from '../../../../core/utils/poster';

@Component({
  selector: 'app-movie-card',
  templateUrl: './movie-card.html',
  styleUrl: './movie-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieCard {
  readonly movie = input.required<Movie>();

  private readonly watchlist = inject(WatchlistService);

  protected readonly posterUrl = computed(() => resolvePosterUrl(this.movie().Poster));
  protected readonly isAdded = computed(() =>
    this.watchlist.movies().some((movie) => movie.imdbID === this.movie().imdbID),
  );

  protected addToMyList(): void {
    this.watchlist.add(this.movie());
  }

  protected onImageError(event: Event): void {
    handlePosterError(event);
  }
}
