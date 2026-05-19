import { Controller, Post, Body, Get, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './create-user-dto'
import { wrapperResponse } from '../../utils/index'

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Get('info')
  getUserByToken(@Req() request) {
    return wrapperResponse(this.userService.findByUsername(request['user'].username), '获取用户信息成功')
  }

  @Post()
  create(@Body() user: CreateUserDto) {
    return this.userService.create(user)
  }
}
