import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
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

  protected async onSubmit(): Promise<void> {
    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Username and password are required.');
      return;
    }

    this.isSubmitting.set(true);
    const { username, password } = this.form.getRawValue();
    const result = await this.auth.login(username, password);
    this.isSubmitting.set(false);

    if (result.ok) {
      await this.router.navigate(['/profile']);
    } else {
      this.errorMessage.set(result.error);
    }
  }
}
