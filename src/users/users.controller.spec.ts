import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication, ValidationPipe } from '@nestjs/common'
import { SequelizeModule } from '@nestjs/sequelize'
import { ConfigModule } from '@nestjs/config'
import { StatusCodes } from 'http-status-codes'
import request from 'supertest'
import dotenv from 'dotenv'

import { UsersModule } from './users.module'
import { User } from './user.model'
import { UpdateUserDto } from './dto/update-user.dto'
import { CreateUserDto } from './dto/create-user.dto'
import { App } from 'supertest/types'

dotenv.config()

const INVALID_UUID = 'invalid_uuid'

const CREATE_USER_DTO: CreateUserDto = {
  email: 'example@example.com',
  password: 'Password@1234',
}

const UPDATE_USER_DTO: UpdateUserDto = {
  confirmed: true,
}

const INVALID_USER_DTO: CreateUserDto = {
  email: 'example',
  password: 'P',
}

describe('UsersController (e2e)', () => {
  let app: INestApplication
  let appServer: App
  let mockUser: User

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // environment variables configuration
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        // DB connection
        SequelizeModule.forRoot({
          dialect: 'postgres',
          host: 'localhost',
          port: Number(process.env.POSTGRES_PORT) || 5432,
          username: process.env.POSTGRES_USER,
          password: process.env.POSTGRES_PASSWORD,
          database: process.env.POSTGRES_DB,
          models: [User],
          autoLoadModels: true,
          synchronize: true,
          sync: { force: true },
          logging: false,
        }),
        // Modules
        UsersModule,
      ],
    }).compile()

    app = moduleFixture.createNestApplication()

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )

    await app.init()

    appServer = app.getHttpServer() as App
  })

  afterAll(async () => {
    await app.close()
  })

  describe('POST /users', () => {
    it('should correctly create user', async () => {
      const res = await request(appServer).post('/users').send(CREATE_USER_DTO)

      expect(res.status).toBe(StatusCodes.CREATED)

      const user = res.body as User

      expect(user.email).toBe(CREATE_USER_DTO.email)
      expect(user.password).toBe(CREATE_USER_DTO.password)

      mockUser = user
    })

    it('POST /users - should return 400 if dto is invalid', async () => {
      const invalidDtoRes = await request(appServer)
        .post('/users')
        .send(INVALID_USER_DTO)

      expect(invalidDtoRes.status).toBe(StatusCodes.BAD_REQUEST)

      const emptyDtoRes = await request(appServer).post('/users').send({})

      expect(emptyDtoRes.status).toBe(StatusCodes.BAD_REQUEST)
    })
  })

  describe('DELETE', () => {
    it('/users/:id - should delete specific user', async () => {
      const res = await request(appServer).delete(`/users/${mockUser.id}`)

      expect(res.status).toBe(StatusCodes.NO_CONTENT)
    })
    it("/users/:id - should return 400 if UUID isn't valid", async () => {
      const res = await request(appServer).delete(`/users/${INVALID_UUID}`)

      expect(res.status).toBe(StatusCodes.BAD_REQUEST)
    })
    it("/users/:id - should return 404 if user wasn't found", async () => {
      const res = await request(appServer).delete(`/users/${mockUser.id}`)

      expect(res.status).toBe(StatusCodes.NOT_FOUND)
    })
  })

  describe('PATCH', () => {
    beforeAll(async () => {
      const res = await request(appServer).post('/users').send(CREATE_USER_DTO)

      expect(res.status).toBe(StatusCodes.CREATED)

      mockUser = res.body as User
    })

    it('/users/:id - should update specific user', async () => {
      const res = await request(appServer)
        .patch(`/users/${mockUser.id}`)
        .send(UPDATE_USER_DTO)

      expect(res.status).toBe(StatusCodes.OK)
      expect(res.body).toEqual({
        ...mockUser,
        ...UPDATE_USER_DTO,
        updatedAt: expect.any(String) as string,
      })
    })

    it("/users/:id - should return 400 if UUID or dto isn't valid", async () => {
      const invalidIdRes = await request(appServer)
        .patch(`/users/test`)
        .send(UPDATE_USER_DTO)

      expect(invalidIdRes.status).toBe(StatusCodes.BAD_REQUEST)

      const invalidDtoRes = await request(appServer)
        .patch(`/users/${mockUser.id}`)
        .send(INVALID_USER_DTO)

      expect(invalidDtoRes.status).toBe(StatusCodes.BAD_REQUEST)
    })

    it("/users/:id - should return 404 if user wasn't found", async () => {
      const cleanupRes = await request(appServer).delete(
        `/users/${mockUser.id}`,
      )

      expect(cleanupRes.status).toBe(StatusCodes.NO_CONTENT)

      const res = await request(appServer)
        .patch(`/users/${mockUser.id}`)
        .send(UPDATE_USER_DTO)

      expect(res.status).toBe(StatusCodes.NOT_FOUND)
    })
  })

  describe('GET', () => {
    beforeAll(async () => {
      const res = await request(appServer).post(`/users`).send(CREATE_USER_DTO)

      expect(res.status).toBe(StatusCodes.CREATED)

      mockUser = res.body as User
    })
    it('/users - should return all users list', async () => {
      const res = await request(appServer).get('/users')

      const users = res.body as User[]
      expect(res.status).toBe(StatusCodes.OK)
      expect(users).toBeInstanceOf(Array)
      expect(users.length).toBe(1)
    })

    it('/users/:id should corectly get user by id', async () => {
      const res = await request(appServer).get(`/users/${mockUser.id}`)

      expect(res.status).toBe(StatusCodes.OK)

      const user = res.body as User
      expect(user.email).toBe(CREATE_USER_DTO.email)
    })

    it("/users/:id - should return 400 if UUID isn't valid", async () => {
      const res = await request(appServer).get(`/users/${INVALID_UUID}`)

      expect(res.status).toBe(StatusCodes.BAD_REQUEST)
    })

    it("users/:id - should return 404 if user wasn't found", async () => {
      const cleanupRes = await request(appServer).delete(
        `/users/${mockUser.id}`,
      )

      expect(cleanupRes.status).toBe(StatusCodes.NO_CONTENT)

      const res = await request(appServer).get(`/users/${mockUser.id}`)

      expect(res.status).toBe(StatusCodes.NOT_FOUND)
    })
  })
})
