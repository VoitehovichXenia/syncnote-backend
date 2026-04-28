import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  InternalServerErrorException,
  Delete,
  HttpCode,
} from '@nestjs/common'
import { CreateUserDto } from './dto/create-user.dto'
import { UsersService } from './users.service'
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { User } from './user.model'
import { UpdateUserDto } from './dto/update-user.dto'

@ApiTags('Users')
@Controller('/users')
export class UsersController {
  constructor(private userService: UsersService) {}

  @ApiOperation({ summary: 'Get all users records' })
  @ApiResponse({
    status: 200,
    type: [User],
    description: 'Successfull response',
  })
  @Get()
  getAll() {
    return this.userService.getAllUsers()
  }

  @ApiOperation({ summary: 'Get specific user record by id' })
  @ApiOkResponse({ type: User, description: 'Successfull response' })
  @ApiBadRequestResponse({ description: 'Invalid id have been passed' })
  @ApiNotFoundResponse({ description: 'User was not found' })
  @Get(':id')
  async get(@Param('id', new ParseUUIDPipe()) id: string) {
    const user = await this.userService.getUser(id)
    if (!user) throw new NotFoundException(`User with id: ${id} wasn't found`)

    return user
  }

  @ApiOperation({ summary: 'Create user record' })
  @ApiResponse({
    status: 201,
    type: User,
    description: 'User has been successfully created',
  })
  @Post()
  create(@Body() userDto: CreateUserDto) {
    return this.userService.createUser(userDto)
  }

  @ApiOperation({ summary: 'Update specific user record by id' })
  @ApiOkResponse({ type: User, description: 'Successfull response' })
  @ApiBadRequestResponse({
    description: 'Invalid id or payload have been passed',
  })
  @ApiNotFoundResponse({ description: 'User was not found' })
  @Patch(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() userDto: UpdateUserDto,
  ) {
    if (!Object.keys(userDto).length) {
      throw new BadRequestException('Empty update payload')
    }

    const user = await this.userService.getUser(id)
    if (!user) throw new NotFoundException(`User with id: ${id} wasn't found`)

    const isUserUpdated = await this.userService.updateUser(id, userDto)
    if (!isUserUpdated || !isUserUpdated?.[0])
      throw new InternalServerErrorException(
        `User with id: ${id} wasn't updated`,
      )

    return await this.userService.getUser(id)
  }

  @ApiOperation({ summary: 'Update specific user record by id' })
  @ApiResponse({ status: 204, description: 'User was successfully deleted' })
  @ApiBadRequestResponse({ description: 'Invalid id have been passed' })
  @ApiNotFoundResponse({ description: 'User was not found' })
  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id', new ParseUUIDPipe()) id: string) {
    const user = await this.userService.getUser(id)
    if (!user) throw new NotFoundException(`User with id: ${id} wasn't found`)

    const isDeleted = await this.userService.deleteUser(id)
    if (!isDeleted)
      throw new InternalServerErrorException(
        `User with id: ${id} wasn't deleted`,
      )

    return
  }
}
