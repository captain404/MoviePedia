import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Movie } from '../../../core/models/movie';
import { MovieService } from '../../../core/services/movie.service';
import { MovieDetailsDialog } from '../components/movie-details-dialog/movie-details-dialog';
import { MovieList } from '../components/movie-list/movie-list';
import { SearchBar } from '../components/search-bar/search-bar';

@Component({
  selector: 'app-movie-search',
  imports: [SearchBar, MovieList, MovieDetailsDialog],
  templateUrl: './movie-search.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieSearch {
  private readonly movieService = inject(MovieService);
  private searchRequestId = 0;

  protected readonly keyword = signal('');
  protected readonly movies = signal<Movie[]>([]);
  protected readonly error = signal('');
  protected readonly isLoading = signal(false);
  protected readonly hasSearched = signal(false);
  protected readonly selectedMovie = signal<Movie | null>(null);
  protected readonly skeletons = Array.from({ length: 8 }, (_, index) => index);

  protected async handleSearch(searchTerm: string): Promise<void> {
    const requestId = ++this.searchRequestId;
    this.keyword.set(searchTerm);
    this.hasSearched.set(true);

    if (!searchTerm.trim()) {
      this.error.set('Please enter something to search.');
      this.movies.set([]);
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.error.set('');
    this.movies.set([]);

    const result = await this.movieService.searchMovies(searchTerm);
    if (requestId !== this.searchRequestId) {
      return;
    }

    if (result.movies) {
      this.movies.set(result.movies);
    } else if (result.error) {
      this.error.set(result.error);
    }
    this.isLoading.set(false);
  }

  protected openDetails(movie: Movie): void {
    this.selectedMovie.set(movie);
  }

  protected closeDetails(): void {
    this.selectedMovie.set(null);
  }
}
