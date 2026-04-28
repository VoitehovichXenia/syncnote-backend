import { ApiProperty } from '@nestjs/swagger'
import { Model, Table, Column, DataType } from 'sequelize-typescript'

interface UserCreationAttr {
  email: string
  password: string
}

@Table({ tableName: 'users' })
export class User extends Model<User, UserCreationAttr> {
  @ApiProperty({
    example: '418d00a4-9237-4fcc-99dc-b5666d527328',
    description: 'unique identifyer',
  })
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    unique: true,
    primaryKey: true,
    allowNull: false,
  })
  declare id: string

  @ApiProperty({
    example: 'example@example.com',
    description: 'unique email adress',
  })
  @Column({
    type: DataType.STRING,
    unique: true,
    allowNull: false,
  })
  declare email: string

  @ApiProperty({ example: 'super_secret_password', description: 'password' })
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare password: string

  @ApiProperty({
    example: false,
    description: 'boolean describing if user is blocked',
  })
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  })
  declare blocked: boolean

  @ApiProperty({
    example: false,
    description: 'boolean describing if user is confirmed',
  })
  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  })
  declare confirmed: boolean
}
