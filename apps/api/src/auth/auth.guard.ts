import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { isAllowedOrigin } from "../config/env.js";
import { AuthService } from "./auth.service.js";
import { SESSION_COOKIE, type AuthenticatedRequest } from "./auth.types.js";

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.cookies?.[SESSION_COOKIE];

    if (typeof token !== "string") {
      throw new UnauthorizedException("Autenticacao necessaria.");
    }

    const user = await this.authService.getSessionUser(token);

    if (!user) {
      throw new UnauthorizedException("Sessao invalida ou expirada.");
    }

    request.user = user;
    return true;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (request.user?.role !== "ADMIN") {
      throw new ForbiddenException("Acesso restrito a administradores.");
    }

    return true;
  }
}

@Injectable()
export class TrustedOriginGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.headers.origin;

    if (typeof origin !== "string") {
      throw new ForbiddenException("Origem da requisicao nao informada.");
    }

    if (!isAllowedOrigin(origin)) {
      throw new ForbiddenException("Origem da requisicao nao permitida.");
    }

    return true;
  }
}
