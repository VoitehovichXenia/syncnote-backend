import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { CreateUserDto } from '../users/dto/create-user.dto'
import { UsersService } from '../users/users.service'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { User } from '../users/user.model'

@Injectable()
export class AuthService {
  constructor(
    private userService: UsersService,
    private jwtService: JwtService,
  ) {}

  private async validateUser(userDto: CreateUserDto): Promise<User> {
    const user = await this.userService.getUserByEmail(userDto.email)
    const isPasswordEqual = await bcrypt.compare(
      userDto.password,
      user?.password || '',
    )
    if (user && isPasswordEqual) return user

    throw new UnauthorizedException({ message: 'Incorrect email or password' })
  }

  generateToken(user: User) {
    const payload = { email: user.email, id: user.id }

    return {
      token: this.jwtService.sign(payload),
    }
  }

  async login(userDto: CreateUserDto) {
    const user = await this.validateUser(userDto)

    return this.generateToken(user)
  }

  async register(userDto: CreateUserDto): Promise<boolean> {
    const existingUser = await this.userService.getUserByEmail(userDto.email)
    if (existingUser)
      throw new BadRequestException('User with such email already exists')

    const hashedPassword = await bcrypt.hash(
      userDto.password,
      Number(process.env.SALT_ROUNDS) || 5,
    )
    await this.userService.createUser({ ...userDto, password: hashedPassword })

    return true
  }
}
