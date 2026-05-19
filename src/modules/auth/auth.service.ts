import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import * as md5 from 'md5';
import { UserService } from '../user/user.service';

type LoginLimitRecord = {
  count: number;
  windowStart: number;
  blockUntil: number;
};

const LOGIN_WINDOW_MS = 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_BLOCK_MS = 10 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly loginLimitMap = new Map<string, LoginLimitRecord>();

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) { }

  async login(username: string, password: string, ip = 'unknown') {
    const loginKey = this.getLoginLimitKey(username, ip);
    this.checkLoginRateLimit(loginKey);

    const user = await this.userService.findByUsername(username);
    if (!user) {
      this.recordLoginFailure(loginKey);
      throw new UnauthorizedException('用户不存在，请检查用户名是否正确');
    }

    const passwordMatched = await this.verifyPassword(user.password, password);
    if (!passwordMatched) {
      this.recordLoginFailure(loginKey);
      throw new UnauthorizedException('密码不正确，请检查密码是否正确');
    }

    // Legacy md5 hashes are upgraded to argon2 on successful login.
    if (!this.isArgon2Hash(user.password)) {
      const hashedPassword = await argon2.hash(password);
      await this.userService.updateById(user.id, {
        password: hashedPassword,
      });
    }

    this.clearLoginFailures(loginKey);

    const payload = {
      username: user.username,
      userid: user.id,
      tokenVersion: user.tokenVersion ?? 0,
    };

    return {
      token: await this.jwtService.signAsync(payload),
    };
  }

  async register(username: string, password: string) {
    const user = await this.userService.findByUsername(username);
    if (user) {
      throw new ConflictException('该用户已存在');
    }

    const hashedPassword = await argon2.hash(password);
    return this.userService.create({
      username,
      password: hashedPassword,
    });
  }

  async logout(userId: number) {
    await this.userService.incrementTokenVersion(userId);
    return null;
  }

  private async verifyPassword(storedPassword: string, plainPassword: string) {
    if (this.isArgon2Hash(storedPassword)) {
      return argon2.verify(storedPassword, plainPassword);
    }

    const md5Password = md5(plainPassword).toUpperCase();
    return storedPassword === md5Password;
  }

  private isArgon2Hash(password: string) {
    return password.startsWith('$argon2');
  }

  private getLoginLimitKey(username: string, ip: string) {
    return `${username || 'unknown'}:${ip || 'unknown'}`;
  }

  private checkLoginRateLimit(key: string) {
    const now = Date.now();
    const record = this.loginLimitMap.get(key);
    if (!record) {
      return;
    }

    if (record.blockUntil > now) {
      throw new HttpException('登录失败次数过多，请稍后再试', HttpStatus.TOO_MANY_REQUESTS);
    }

    if (now - record.windowStart > LOGIN_WINDOW_MS) {
      this.loginLimitMap.delete(key);
    }
  }

  private recordLoginFailure(key: string) {
    const now = Date.now();
    const record = this.loginLimitMap.get(key);

    if (!record || now - record.windowStart > LOGIN_WINDOW_MS) {
      this.loginLimitMap.set(key, {
        count: 1,
        windowStart: now,
        blockUntil: 0,
      });
      return;
    }

    const nextCount = record.count + 1;
    const nextRecord: LoginLimitRecord = {
      count: nextCount,
      windowStart: record.windowStart,
      blockUntil: nextCount >= LOGIN_MAX_ATTEMPTS ? now + LOGIN_BLOCK_MS : 0,
    };
    this.loginLimitMap.set(key, nextRecord);
  }

  private clearLoginFailures(key: string) {
    this.loginLimitMap.delete(key);
  }
}

