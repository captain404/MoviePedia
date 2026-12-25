import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './signup.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Signup {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private redirectTimer?: ReturnType<typeof setTimeout>;

  protected readonly form = this.formBuilder.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  });
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly showConfirmPassword = signal(false);

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.redirectTimer) {
        clearTimeout(this.redirectTimer);
      }
    });
  }

  protected async onSubmit(): Promise<void> {
    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');

    const { username, password, confirmPassword } = this.form.getRawValue();

    if (!username.trim() || !password || !confirmPassword) {
      this.form.markAllAsTouched();
      this.errorMessage.set('All fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      this.errorMessage.set('Password must be at least 6 characters long.');
      return;
    }

    this.isSubmitting.set(true);
    const result = await this.auth.signup(username, password);

    if (!result.ok) {
      this.isSubmitting.set(false);
      this.errorMessage.set(result.error);
      return;
    }

    this.form.reset();
    this.successMessage.set('Signup successful! Redirecting to login...');
    this.redirectTimer = setTimeout(() => {
      void this.router.navigate(['/login']);
    }, 2000);
  }
}
