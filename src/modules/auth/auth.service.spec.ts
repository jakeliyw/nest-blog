import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as argon2 from 'argon2';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let userService: {
    findByUsername: jest.Mock;
    create: jest.Mock;
    updateById: jest.Mock;
    incrementTokenVersion: jest.Mock;
  };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(async () => {
    userService = {
      findByUsername: jest.fn(),
      create: jest.fn(),
      updateById: jest.fn(),
      incrementTokenVersion: jest.fn(),
    };

    jwtService = {
      signAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('login throws unified 401 when user does not exist', async () => {
    userService.findByUsername.mockResolvedValue(null);

    await expect(service.login('a', '123456')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('login returns token when password is correct', async () => {
    const verifySpy = jest.spyOn(argon2, 'verify').mockResolvedValue(true as never);
    userService.findByUsername.mockResolvedValue({
      id: 1,
      username: 'a',
      password: '$argon2id$hash',
      tokenVersion: 0,
    });
    jwtService.signAsync.mockResolvedValue('jwt-token');

    const result = await service.login('a', '123456', '127.0.0.1');

    expect(verifySpy).toHaveBeenCalledWith('$argon2id$hash', '123456');
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      username: 'a',
      userid: 1,
      tokenVersion: 0,
    });
    expect(result).toEqual({ token: 'jwt-token' });
  });

  it('register throws when username exists', async () => {
    userService.findByUsername.mockResolvedValue({ id: 1, username: 'a' });

    await expect(service.register('a', '123456')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(userService.create).not.toHaveBeenCalled();
  });

  it('register creates user with argon2 password', async () => {
    const hashSpy = jest.spyOn(argon2, 'hash').mockResolvedValue('$argon2id$new' as never);
    userService.findByUsername.mockResolvedValue(null);
    userService.create.mockResolvedValue({ id: 1, username: 'a' });

    await service.register('a', '123456');

    expect(hashSpy).toHaveBeenCalledWith('123456');
    expect(userService.create).toHaveBeenCalledWith({
      username: 'a',
      password: '$argon2id$new',
    });
  });

  it('logout increments user tokenVersion', async () => {
    await service.logout(1);

    expect(userService.incrementTokenVersion).toHaveBeenCalledWith(1);
  });
});
