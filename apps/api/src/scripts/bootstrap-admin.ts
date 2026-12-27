import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AuthService } from '../auth/auth.service';

/**
 * Secure CLI bootstrap for creating the first Super Administrator account.
 * Usage:
 *   ADMIN_EMAIL="admin@yourdomain.lk" ADMIN_PASSWORD="StrongPassword!" npm run admin:bootstrap
 */
async function bootstrapAdminCli() {
  const email = process.env.ADMIN_EMAIL || process.argv[2];
  const password = process.env.ADMIN_PASSWORD || process.argv[3];
  const firstName = process.env.ADMIN_FIRST_NAME;
  const lastName = process.env.ADMIN_LAST_NAME;
  const phone = process.env.ADMIN_PHONE;

  if (!email || !password) {
    console.error(
      'Usage: ADMIN_EMAIL=<email> ADMIN_PASSWORD=<password> npm run admin:bootstrap',
    );
    process.exit(1);
  }

  if (password.length < 10) {
    console.error('Administrator password must be at least 10 characters long.');
    process.exit(1);
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const authService = app.get(AuthService);
    const result = await authService.bootstrapAdmin(email, password, {
      firstName,
      lastName,
      phone,
    });
    console.log(`✅ ${result.message} (userId: ${result.userId})`);
  } catch (err) {
    console.error(
      '❌ Failed to bootstrap administrator:',
      err instanceof Error ? err.message : String(err),
    );
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

bootstrapAdminCli();
