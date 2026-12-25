import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Movie } from '../../../core/models/movie';
import { MovieService } from '../../../core/services/movie.service';
import { MovieList } from '../components/movie-list/movie-list';
import { SearchBar } from '../components/search-bar/search-bar';

@Component({
  selector: 'app-movie-search',
  imports: [SearchBar, MovieList],
  templateUrl: './movie-search.html',
  styleUrl: './movie-search.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieSearch {
  private readonly movieService = inject(MovieService);

  protected readonly keyword = signal('');
  protected readonly movies = signal<Movie[]>([]);
  protected readonly error = signal('');
  protected readonly isLoading = signal(false);
  protected readonly hasSearched = signal(false);

  protected async handleSearch(searchTerm: string): Promise<void> {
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
    if (result.movies) {
      this.movies.set(result.movies);
    } else if (result.error) {
      this.error.set(result.error);
    }
    this.isLoading.set(false);
  }
}
