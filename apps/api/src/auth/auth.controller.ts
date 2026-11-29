import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { Response } from "express";
import { loadApiEnv } from "../config/env.js";
import { AuthService } from "./auth.service.js";
import {
  SessionAuthGuard,
  TrustedOriginGuard,
} from "./auth.guard.js";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  type AuthenticatedRequest,
} from "./auth.types.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private getCookieOptions() {
    return {
      httpOnly: true,
      secure: loadApiEnv().NODE_ENV === "production",
      sameSite: "strict" as const,
      path: "/",
      maxAge: SESSION_MAX_AGE_MS,
    };
  }

  @Post("register")
  @UseGuards(TrustedOriginGuard)
  async register(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.register(body);

    response.cookie(
      SESSION_COOKIE,
      result.token,
      this.getCookieOptions(),
    );

    return { user: result.user };
  }

  @Post("login")
  @UseGuards(TrustedOriginGuard)
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(body);

    response.cookie(
      SESSION_COOKIE,
      result.token,
      this.getCookieOptions(),
    );

    return { user: result.user };
  }

  @Post("logout")
  @UseGuards(TrustedOriginGuard)
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.revokeSession(
      request.cookies?.[SESSION_COOKIE],
    );

    const { maxAge: _maxAge, ...clearOptions } = this.getCookieOptions();

    response.clearCookie(SESSION_COOKIE, clearOptions);

    return { message: "Sessão encerrada." };
  }

  @Get("me")
  @UseGuards(SessionAuthGuard)
  me(@Req() request: AuthenticatedRequest) {
    return { user: request.user };
  }
}