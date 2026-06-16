import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  // Try to use Argon2, fall back to bcrypt if not available
  try {
    const { hash } = await import('@node-rs/argon2');
    return await hash(password, {
      memoryCost: parseInt(process.env.ARGON2_MEMORY_COST || '65540'),
      timeCost: parseInt(process.env.ARGON2_TIME_COST || '3'),
      parallelism: parseInt(process.env.ARGON2_PARALLELISM || '4'),
    });
  } catch {
    // Fallback to bcrypt
    return await bcrypt.hash(password, SALT_ROUNDS);
  }
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // Try Argon2 first
  if (hash.startsWith('$argon2')) {
    try {
      const { verify } = await import('@node-rs/argon2');
      return await verify(hash, password);
    } catch {
      return false;
    }
  }

  // Fall back to bcrypt
  return await bcrypt.compare(password, hash);
}
