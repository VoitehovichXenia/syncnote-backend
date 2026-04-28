import { Injectable } from '@nestjs/common'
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

  async getUser(id: string) {
    return await this.usersTable.findOne({
      where: { id },
    })
  }

  async deleteUser(id: string) {
    return await this.usersTable.destroy({
      where: { id },
    })
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    return await this.usersTable.update(dto, { where: { id } })
  }
}
