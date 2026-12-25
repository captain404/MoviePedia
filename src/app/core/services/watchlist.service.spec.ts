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

  it('adds and removes movies for a guest', () => {
    watchlist.add(movie);
    expect(watchlist.movies()).toEqual([movie]);

    watchlist.add(movie);
    expect(watchlist.movies()).toHaveLength(1);

    watchlist.remove(movie.imdbID);
    expect(watchlist.movies()).toEqual([]);
  });

  it('merges the guest watchlist into the user account after login', async () => {
    watchlist.add(movie);

    await auth.signup('alice', 'secret123');
    await auth.login('alice', 'secret123');
    TestBed.tick();

    expect(watchlist.movies()).toEqual([movie]);
    expect(watchlist.movies()).toHaveLength(1);

    const stored = localStorage.getItem('moviepedia.watchlists.v1') ?? '';
    expect(stored).not.toContain('__guest__');
  });
});
