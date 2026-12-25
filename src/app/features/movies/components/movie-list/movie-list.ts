import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Movie } from '../../../../core/models/movie';
import { MovieCard } from '../movie-card/movie-card';

@Component({
  selector: 'app-movie-list',
  imports: [MovieCard],
  templateUrl: './movie-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieList {
  readonly movies = input.required<Movie[]>();
  readonly movieSelected = output<Movie>();
}
