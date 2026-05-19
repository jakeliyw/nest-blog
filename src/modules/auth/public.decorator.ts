// 使用 SetMetadata 将元数据附加到目标上。
import { SetMetadata } from "@nestjs/common"; 

export const IS_PUBLIC_KEY = 'isPublic'

// 注解（标记某些路由或控制器为"公开的"，不需要身份验证比如登录）
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true)