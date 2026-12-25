import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Movie } from '../../../../core/models/movie';
import { MovieCard } from '../movie-card/movie-card';

@Component({
  selector: 'app-movie-list',
  imports: [MovieCard],
  templateUrl: './movie-list.html',
  styleUrl: './movie-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieList {
  readonly movies = input.required<Movie[]>();
}
