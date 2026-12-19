import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthService } from './auth.service.js';
import { hashPassword, verifyPassword } from './password.util.js';
import { User } from './user.entity.js';

describe('AuthService', () => {
  let service: AuthService;
  let repository: {
    findOne: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };
  let jwtService: { signAsync: ReturnType<typeof vi.fn> };

  const user = Object.assign(new User(), {
    id: 'b6e0aabc-76ec-43c5-8607-95b3f9dcd3a5',
    username: 'reader',
    password: 'stored-hash',
  });

  beforeEach(async () => {
    repository = {
      findOne: vi.fn(),
      findOneBy: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
    };
    jwtService = { signAsync: vi.fn().mockResolvedValue('signed-token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: repository },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('register hashes the password and returns a token', async () => {
    repository.findOne.mockResolvedValue(null);
    repository.create.mockImplementation((value: Partial<User>) =>
      Object.assign(new User(), value, user),
    );
    repository.save.mockImplementation((value: User) =>
      Promise.resolve(value),
    );

    const result = await service.register({
      username: 'reader',
      password: 'password123',
    });

    expect(result.access_token).toBe('signed-token');
    expect(result.token_type).toBe('Bearer');
    expect(result.user).toEqual({
      id: user.id,
      username: 'reader',
    });

    const created = repository.create.mock.calls[0][0] as Partial<User>;
    expect(created.password).not.toBe('password123');
    await expect(
      verifyPassword('password123', created.password as string),
    ).resolves.toBe(true);
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      username: 'reader',
    });
  });

  it('register rejects an existing username', async () => {
    repository.findOne.mockResolvedValue(user);

    await expect(
      service.register({
        username: 'reader',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('login returns a token for valid credentials', async () => {
    const password = 'password123';
    const stored = Object.assign(new User(), user, {
      password: await hashPassword(password),
    });
    repository.findOne.mockResolvedValue(stored);

    const result = await service.login({
      username: 'reader',
      password,
    });

    expect(result.access_token).toBe('signed-token');
    expect(result.user).toEqual({ id: user.id, username: 'reader' });
    expect(repository.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { username: 'reader' } }),
    );
  });

  it('login rejects invalid credentials', async () => {
    repository.findOne.mockResolvedValue(user);

    await expect(
      service.login({
        username: 'reader',
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('findPublicUser returns the user without the password', async () => {
    repository.findOneBy.mockResolvedValue(user);

    await expect(service.findPublicUser(user.id)).resolves.toEqual({
      id: user.id,
      username: 'reader',
    });
  });

  it('findPublicUser throws when the user does not exist', async () => {
    repository.findOneBy.mockResolvedValue(null);

    await expect(
      service.findPublicUser('00000000-0000-0000-0000-000000000000'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
