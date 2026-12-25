import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Movie, MovieDetails, OmdbSearchResponse } from '../models/movie';
import { ConfigService } from './config.service';

const OMDB_BASE_URL = 'https://www.omdbapi.com/';
const MISSING_API_KEY_ERROR =
  'OMDb API key is not configured. Copy public/config.example.json to public/config.json and add your key.';

export interface MovieSearchResult {
  movies?: Movie[];
  error?: string;
}

export interface MovieDetailsResult {
  details?: MovieDetails;
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ConfigService);

  async searchMovies(keyword: string): Promise<MovieSearchResult> {
    const query = keyword.trim();
    if (!query) {
      return { error: 'Please enter a search term.' };
    }

    const apiKey = await this.config.getOmdbApiKey();
    if (!apiKey) {
      return { error: MISSING_API_KEY_ERROR };
    }

    try {
      const data = await firstValueFrom(
        this.http.get<OmdbSearchResponse>(OMDB_BASE_URL, {
          params: { apikey: apiKey, s: query },
        }),
      );

      if (data.Response === 'True' && data.Search) {
        const movies: Movie[] = data.Search.map((result) => ({
          imdbID: result.imdbID,
          Title: result.Title,
          Year: result.Year,
          Poster: result.Poster,
          Type: result.Type,
        }));
        return { movies };
      }

      return { error: data.Error || 'No results found.' };
    } catch (error) {
      console.error('Failed to fetch movies:', error);
      const message = error instanceof Error ? error.message : 'An unknown error occurred.';
      return { error: `Failed to fetch movies. ${message}` };
    }
  }

  /**
   * Fetches the full OMDb record for a single IMDb ID (`i` parameter with `plot=full`).
   * OMDb returns plot, cast, ratings, awards, box office, and other detail fields here.
   */
  async getMovieDetails(imdbID: string): Promise<MovieDetailsResult> {
    const id = imdbID.trim();
    if (!id) {
      return { error: 'No movie ID was provided.' };
    }

    const apiKey = await this.config.getOmdbApiKey();
    if (!apiKey) {
      return { error: MISSING_API_KEY_ERROR };
    }

    try {
      const data = await firstValueFrom(
        this.http.get<MovieDetails>(OMDB_BASE_URL, {
          params: { apikey: apiKey, i: id, plot: 'full' },
        }),
      );

      if (data.Response === 'False') {
        return { error: data.Error || 'Movie details not found.' };
      }

      return { details: data };
    } catch (error) {
      console.error('Failed to fetch movie details:', error);
      const message = error instanceof Error ? error.message : 'An unknown error occurred.';
      return { error: `Failed to fetch movie details. ${message}` };
    }
  }
}
