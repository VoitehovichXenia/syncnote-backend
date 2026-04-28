import { ApiProperty } from '@nestjs/swagger'
import {
  IsEmail,
  IsString,
  MinLength,
  IsBoolean,
  IsOptional,
} from 'class-validator'

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  @ApiProperty({
    example: 'example@example.com',
    description: 'unique user email adress',
  })
  declare readonly email?: string

  @IsOptional()
  @IsString()
  @MinLength(8)
  @ApiProperty({ example: 'super_secret_password', description: 'password' })
  declare readonly password?: string

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    example: false,
    description: 'boolean describing if user is blocked',
  })
  declare readonly blocked?: boolean

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    example: false,
    description: 'boolean describing if user is confirmed',
  })
  declare readonly confirmed?: boolean
}
