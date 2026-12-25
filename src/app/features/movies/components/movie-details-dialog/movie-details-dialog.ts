import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Movie, MovieDetails } from '../../../../core/models/movie';
import { MovieService } from '../../../../core/services/movie.service';
import { handlePosterError, resolvePosterUrl } from '../../../../core/utils/poster';

@Component({
  selector: 'app-movie-details-dialog',
  templateUrl: './movie-details-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovieDetailsDialog implements OnInit {
  readonly movie = input.required<Movie>();
  readonly closed = output<void>();

  private readonly movieService = inject(MovieService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  protected readonly details = signal<MovieDetails | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly error = signal('');
  protected readonly posterUrl = computed(() =>
    resolvePosterUrl(this.details()?.Poster ?? this.movie().Poster),
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      document.body.style.overflow = '';
    });
    afterNextRender(() => {
      this.closeButton()?.nativeElement.focus();
    });
  }

  ngOnInit(): void {
    document.body.style.overflow = 'hidden';
    void this.loadDetails();
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.close();
  }

  protected close(): void {
    this.closed.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  protected onImageError(event: Event): void {
    handlePosterError(event);
  }

  private async loadDetails(): Promise<void> {
    this.isLoading.set(true);
    this.error.set('');
    const result = await this.movieService.getMovieDetails(this.movie().imdbID);

    if (result.details) {
      this.details.set(result.details);
    } else {
      this.error.set(result.error ?? 'Unable to load movie details.');
    }
    this.isLoading.set(false);
  }
}
