import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Movie } from '../../core/models/movie';
import { AuthService } from '../../core/services/auth.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { handlePosterError, resolvePosterUrl } from '../../core/utils/poster';

@Component({
  selector: 'app-profile',
  imports: [RouterLink],
  templateUrl: './profile.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  private readonly auth = inject(AuthService);
  private readonly watchlist = inject(WatchlistService);
  private readonly router = inject(Router);

  protected readonly currentUser = this.auth.currentUser;
  protected readonly movies = this.watchlist.movies;

  protected initial(username: string): string {
    return username.charAt(0).toUpperCase();
  }

  protected posterUrl(movie: Movie): string {
    return resolvePosterUrl(movie.Poster);
  }

  protected onImageError(event: Event): void {
    handlePosterError(event);
  }

  protected removeFromList(imdbID: string): void {
    this.watchlist.remove(imdbID);
  }

  protected logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }

  protected deleteAccount(): void {
    const user = this.currentUser();
    if (!user) {
      return;
    }

    const confirmed = window.confirm(
      'Are you absolutely sure you want to delete your account? This action cannot be undone and will remove all your data.',
    );
    if (!confirmed) {
      return;
    }

    this.watchlist.clearForUser(user.username);
    const result = this.auth.deleteAccount();
    if (result.ok) {
      void this.router.navigate(['/signup']);
    }
  }
}
