import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { IS_PUBLIC_KEY } from "./public.decorator";
import { Reflector } from "@nestjs/core";

const jwtErrorNames = new Set([
  "TokenExpiredError",
  "JsonWebTokenError",
  "NotBeforeError",
]);

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    return super.canActivate(context);
  }

  handleRequest<TUser = unknown>(
    err: unknown,
    user: TUser,
    info: unknown,
  ): TUser {
    if (
      [err, info].some(
        (error) => error instanceof Error && jwtErrorNames.has(error.name),
      )
    ) {
      throw new UnauthorizedException("Invalid or expired access token");
    }

    if (err !== null && err !== undefined) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error("Authentication failed", { cause: err });
    }
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
