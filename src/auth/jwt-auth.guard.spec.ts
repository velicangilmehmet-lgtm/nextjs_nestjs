import { UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from './jwt-auth.guard.js';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let jwtService: { verifyAsync: ReturnType<typeof vi.fn> };

  const contextFor = (authorization?: string): ExecutionContext => {
    const request = { headers: { authorization } };
    return {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    jwtService = { verifyAsync: vi.fn() };
    guard = new JwtAuthGuard(jwtService as unknown as JwtService);
  });

  it('attaches the verified payload to the request', async () => {
    const payload = {
      sub: 'b6e0aabc-76ec-43c5-8607-95b3f9dcd3a5',
      username: 'reader',
    };
    jwtService.verifyAsync.mockResolvedValue(payload);
    const request = { headers: { authorization: 'Bearer token' } };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(jwtService.verifyAsync).toHaveBeenCalledWith('token');
    expect(request).toHaveProperty('user', payload);
  });

  it('rejects requests without a bearer token', async () => {
    await expect(guard.canActivate(contextFor())).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects invalid tokens', async () => {
    jwtService.verifyAsync.mockRejectedValue(new Error('invalid'));

    await expect(
      guard.canActivate(contextFor('Bearer bad-token')),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
