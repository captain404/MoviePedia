import { TestBed } from '@angular/core/testing';
import { Movie } from '../models/movie';
import { AuthService } from './auth.service';
import { WatchlistService } from './watchlist.service';

const movie: Movie = {
  imdbID: 'tt0000001',
  Title: 'Test Movie',
  Year: '2024',
  Poster: 'N/A',
  Type: 'movie',
};

describe('WatchlistService', () => {
  let auth: AuthService;
  let watchlist: WatchlistService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
    watchlist = TestBed.inject(WatchlistService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('does not allow guests to add or remove movies', () => {
    watchlist.add(movie);

    expect(watchlist.movies()).toEqual([]);
    expect(localStorage.getItem('moviepedia.watchlists.v1')).toBeNull();
  });

  it('adds and removes movies for a logged-in user', async () => {
    await auth.signup('alice', 'secret123');
    await auth.login('alice', 'secret123');

    watchlist.add(movie);
    expect(watchlist.movies()).toEqual([movie]);

    watchlist.add(movie);
    expect(watchlist.movies()).toHaveLength(1);

    watchlist.remove(movie.imdbID);
    expect(watchlist.movies()).toEqual([]);
  });

  it('keeps watchlists separate per user', async () => {
    await auth.signup('alice', 'secret123');
    await auth.signup('bob', 'secret456');

    await auth.login('alice', 'secret123');
    watchlist.add(movie);

    auth.logout();
    await auth.login('bob', 'secret456');
    expect(watchlist.movies()).toEqual([]);

    auth.logout();
    await auth.login('alice', 'secret123');
    expect(watchlist.movies()).toEqual([movie]);
  });
});
