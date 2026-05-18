import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/sequelize'
import { User } from './user.model'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'

@Injectable()
export class UsersService {
  constructor(@InjectModel(User) private usersTable: typeof User) {}

  async createUser(dto: CreateUserDto) {
    return await this.usersTable.create(dto)
  }

  async getAllUsers() {
    return await this.usersTable.findAll()
  }

  async getUserById(id: string) {
    const user = await this.usersTable.findOne({ where: { id } })
    if (!user) throw new NotFoundException(`User with id: ${id} wasn't found`)

    return user
  }

  async getUserByEmail(email: string) {
    return await this.usersTable.findOne({
      where: { email },
    })
  }

  async deleteUser(id: string) {
    const user = await this.getUserById(id)
    if (!user) throw new NotFoundException(`User with id: ${id} wasn't found`)

    return await this.usersTable.destroy({
      where: { id },
    })
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const user = await this.getUserById(id)
    if (!user) throw new NotFoundException(`User with id: ${id} wasn't found`)

    const updatedUser = await this.usersTable.update(dto, { where: { id } })
    if (!updatedUser || !updatedUser?.[0])
      throw new InternalServerErrorException(
        `User with id: ${id} wasn't updated`,
      )

    return this.getUserById(id)
  }
}
