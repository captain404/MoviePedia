import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface AppConfig {
  omdbApiKey?: string;
}

const CONFIG_URL = '/config.json';

/**
 * Loads non-committed runtime configuration from `public/config.json`.
 * Keeping the API key out of source control prevents secrets from leaking
 * into git history or production bundles.
 */
@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly http = inject(HttpClient);
  private configPromise?: Promise<AppConfig>;

  async getOmdbApiKey(): Promise<string> {
    const config = await this.loadConfig();
    return config.omdbApiKey?.trim() ?? '';
  }

  private loadConfig(): Promise<AppConfig> {
    if (!this.configPromise) {
      this.configPromise = firstValueFrom(this.http.get<AppConfig>(CONFIG_URL)).catch(() => ({
        omdbApiKey: '',
      }));
    }
    return this.configPromise;
  }
}
