import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '@app/redis';
import { IJwtPayload } from '@app/common/interfaces';

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly redis: RedisService,
  ) {}

  // ─── Generate Token Pair ───────────────────────────────
  async generateTokenPair(payload: Omit<IJwtPayload, 'type'>) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        { ...payload, type: 'access' },
        {
          secret: this.config.get('JWT_SECRET'),
          expiresIn: this.config.get('JWT_EXPIRES_IN', '15m'),
        },
      ),
      this.jwt.signAsync(
        { ...payload, type: 'refresh' },
        {
          secret: this.config.get('JWT_REFRESH_SECRET'),
          expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.config.get('JWT_EXPIRES_IN', '15m'),
      tokenType: 'Bearer',
    };
  }

  // ─── Verify Access Token ───────────────────────────────
  async verifyAccessToken(token: string): Promise<IJwtPayload | null> {
    try {
      // Check if blacklisted
      const isBlacklisted = await this.redis.isTokenBlacklisted(token);
      if (isBlacklisted) {
        return null;
      }

      return await this.jwt.verifyAsync<IJwtPayload>(token, {
        secret: this.config.get('JWT_SECRET'),
      });
    } catch {
      return null;
    }
  }

  // ─── Verify Refresh Token ─────────────────────────────
  async verifyRefreshToken(token: string): Promise<IJwtPayload | null> {
    try {
      const isBlacklisted = await this.redis.isTokenBlacklisted(token);
      if (isBlacklisted) {
        return null;
      }

      return await this.jwt.verifyAsync<IJwtPayload>(token, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });
    } catch {
      return null;
    }
  }

  // ─── Extract Token from Header ─────────────────────────
  extractTokenFromHeader(authHeader: string): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }
}
