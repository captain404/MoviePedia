import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchBar {
  readonly keyword = model('');
  readonly loading = input(false);
  readonly search = output<string>();

  protected onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.keyword.set(input.value);
  }

  protected submit(): void {
    if (this.loading()) {
      return;
    }
    this.search.emit(this.keyword());
  }
}
