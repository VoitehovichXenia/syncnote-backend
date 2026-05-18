import { Test, TestingModule } from '@nestjs/testing'
import { UsersService } from './users.service'
import { User } from './user.model'
import { getModelToken } from '@nestjs/sequelize'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'

const CREATE_USER_DTO: CreateUserDto = {
  email: 'example@example.com',
  password: 'Password@1234',
}

const UPDATE_USER_DTO: UpdateUserDto = {
  email: 'example2@example.com',
  password: 'Password@12345',
  confirmed: true,
}

const MOCKED_USERS = [{ id: '1', ...CREATE_USER_DTO }]

describe('UsersService', () => {
  let service: UsersService
  const user = MOCKED_USERS[0]

  const mockUserModel = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User),
          useValue: mockUserModel,
        },
      ],
    }).compile()

    service = module.get<UsersService>(UsersService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should create user', async () => {
    mockUserModel.create.mockResolvedValue(user)

    const result = await service.createUser(CREATE_USER_DTO)

    expect(mockUserModel.create).toHaveBeenCalledWith(CREATE_USER_DTO)
    expect(result).toEqual({ id: '1', ...CREATE_USER_DTO })
  })

  it('should return all users', async () => {
    mockUserModel.findAll.mockResolvedValue(MOCKED_USERS)

    const result = await service.getAllUsers()

    expect(result).toEqual(MOCKED_USERS)
    expect(mockUserModel.findAll).toHaveBeenCalled()
  })

  it('should get spesific user', async () => {
    mockUserModel.findOne.mockResolvedValue(user)

    const result = await service.getUserById(user.id)

    expect(mockUserModel.findOne).toHaveBeenCalledWith({
      where: { id: user.id },
    })
    expect(result).toEqual(user)
  })

  it('should update spesific user', async () => {
    const updatedUser = { ...user, ...UPDATE_USER_DTO }
    mockUserModel.update.mockResolvedValue(updatedUser)

    const result = await service.updateUser(user.id, UPDATE_USER_DTO)

    expect(mockUserModel.update).toHaveBeenCalledWith(UPDATE_USER_DTO, {
      where: { id: user.id },
    })
    expect(result).toEqual(updatedUser)
  })

  it('should delete spesific user', async () => {
    mockUserModel.destroy.mockResolvedValue(1)

    const result = await service.deleteUser(user.id)

    expect(mockUserModel.destroy).toHaveBeenCalledWith({
      where: { id: user.id },
    })
    expect(result).toBe(1)
  })
})
