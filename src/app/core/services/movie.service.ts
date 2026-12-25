import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Movie, OmdbSearchResponse } from '../models/movie';
import { ConfigService } from './config.service';

const OMDB_BASE_URL = 'https://www.omdbapi.com/';

export interface MovieSearchResult {
  movies?: Movie[];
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
      return {
        error:
          'OMDb API key is not configured. Copy public/config.example.json to public/config.json and add your key.',
      };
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
}
