import {
  Body,
  Controller,
  Post,
  Req,
  UnauthorizedException,
  UseFilters,
} from '@nestjs/common';
import { Request } from 'express';
import { HttpExceptionFilter } from '../../exception/http-exception.filter';
import { success, wrapperResponse } from '../../utils';
import { Public } from './public.decorator';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Public()
  @Post('login')
  @UseFilters(new HttpExceptionFilter())
  async login(
    @Body() params: { username: string; password: string },
    @Req() req: Request,
  ) {
    if (!params?.username || !params?.password) {
      throw new UnauthorizedException('登录失败，请提供用户名和密码');
    }

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const data = await this.authService.login(params.username, params.password, ip);
    return success(data, '登录成功');
  }

  @Public()
  @Post('register')
  @UseFilters(new HttpExceptionFilter())
  register(@Body() params: { username: string; password: string }) {
    return wrapperResponse(
      this.authService.register(params.username, params.password),
      '注册成功',
    );
  }

  @Post('logout')
  @UseFilters(new HttpExceptionFilter())
  async logout(@Req() req: Request & { user?: { userid?: number } }) {
    const userId = req.user?.userid;
    if (!userId) {
      throw new UnauthorizedException();
    }

    await this.authService.logout(userId);
    return success(null, '退出成功');
  }
}

