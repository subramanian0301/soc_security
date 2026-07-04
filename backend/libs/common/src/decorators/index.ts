import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';

// ─── Current User Decorator ─────────────────────────────
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);

// ─── Roles Decorator ─────────────────────────────────────
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

// ─── Permissions Decorator ───────────────────────────────
export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

// ─── Public Route Decorator ──────────────────────────────
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// ─── API Response Message ────────────────────────────────
export const API_RESPONSE_MESSAGE = 'api_response_message';
export const ResponseMessage = (message: string) =>
  SetMetadata(API_RESPONSE_MESSAGE, message);
