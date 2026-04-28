import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsString, MinLength } from 'class-validator'

export class CreateUserDto {
  @IsEmail()
  @ApiProperty({
    example: 'example@example.com',
    description: 'unique user email adress',
  })
  declare readonly email: string

  @IsString()
  @MinLength(8)
  @ApiProperty({ example: 'super_secret_password', description: 'password' })
  declare readonly password: string
}
