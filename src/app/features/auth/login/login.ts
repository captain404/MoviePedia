import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly form = this.formBuilder.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });
  protected readonly errorMessage = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly showPassword = signal(false);

  protected async onSubmit(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Username and password are required.');
      return;
    }

    this.isSubmitting.set(true);
    const { username, password } = this.form.getRawValue();
    const result = await this.auth.login(username, password);

    if (result.ok) {
      await this.router.navigate(['/profile']);
      this.isSubmitting.set(false);
    } else {
      this.isSubmitting.set(false);
      this.errorMessage.set(result.error);
    }
  }
}
