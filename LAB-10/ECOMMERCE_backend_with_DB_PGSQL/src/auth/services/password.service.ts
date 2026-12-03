import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

@Injectable()
export class PasswordService {
  hash(password: string): Promise<{ hash: string; salt: string }> {
    const salt = randomBytes(16).toString('hex');
    return new Promise((resolve, reject) => {
      scrypt(password, salt, 64, (error, key) => {
        if (error) return reject(error);
        resolve({ hash: key.toString('hex'), salt });
      });
    });
  }

  matches(password: string, hash: string, salt: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      scrypt(password, salt, 64, (error, key) => {
        if (error) return reject(error);
        const actual = Buffer.from(hash, 'hex');
        resolve(actual.length === key.length && timingSafeEqual(actual, key));
      });
    });
  }
}
