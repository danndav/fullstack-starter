import { Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';

const COST = 12;
// A real hash of a random string: comparing against it when the email is unknown takes as long as a real
// check, so response times don't reveal which emails have accounts.
const DUMMY_HASH = '$2b$12$4O3/avqQveIomZZeaxbPBuex2FtyT7yIMscGTXmNWHEotHqiYZ2v6';

@Injectable()
export class PasswordHasher {
  hash(password: string): Promise<string> {
    return bcrypt.hash(password, COST);
  }

  async verify(password: string, hash: string | null | undefined): Promise<boolean> {
    const matches = await bcrypt.compare(password, hash ?? DUMMY_HASH);
    return Boolean(hash) && matches;
  }
}
