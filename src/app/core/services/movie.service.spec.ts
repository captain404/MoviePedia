import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ConfigService } from './config.service';
import { MovieService } from './movie.service';

async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe('MovieService', () => {
  let service: MovieService;
  let httpMock: HttpTestingController;
  let apiKey = 'test-key';

  beforeEach(() => {
    apiKey = 'test-key';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ConfigService,
          useValue: { getOmdbApiKey: async () => apiKey },
        },
      ],
    });
    service = TestBed.inject(MovieService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('returns mapped movies for a successful search', async () => {
    const promise = service.searchMovies('batman');
    await flushMicrotasks();

    const request = httpMock.expectOne(
      (req) =>
        req.url === 'https://www.omdbapi.com/' &&
        req.params.get('apikey') === 'test-key' &&
        req.params.get('s') === 'batman',
    );
    request.flush({
      Response: 'True',
      Search: [
        {
          Title: 'Batman',
          Year: '1989',
          imdbID: 'tt0096895',
          Type: 'movie',
          Poster: 'https://example.com/poster.jpg',
        },
      ],
    });

    await expect(promise).resolves.toEqual({
      movies: [
        {
          Title: 'Batman',
          Year: '1989',
          imdbID: 'tt0096895',
          Type: 'movie',
          Poster: 'https://example.com/poster.jpg',
        },
      ],
    });
  });

  it('returns an error when the API key is missing', async () => {
    apiKey = '';
    await expect(service.searchMovies('batman')).resolves.toEqual({
      error:
        'OMDb API key is not configured. Copy public/config.example.json to public/config.json and add your key.',
    });
  });

  it('returns the API error for an unsuccessful response', async () => {
    const promise = service.searchMovies('not-a-real-movie');
    await flushMicrotasks();

    const request = httpMock.expectOne((req) => req.url === 'https://www.omdbapi.com/');
    request.flush({ Response: 'False', Error: 'Movie not found!' });

    await expect(promise).resolves.toEqual({ error: 'Movie not found!' });
  });
});
