import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateRolDto } from './dto/create-rol.dto';
import { UpdateRolDto } from './dto/update-rol.dto';
import { Rol } from './entities/rol.entity';
import { RolController } from './rol.controller';
import { RolService } from './rol.service';

describe('RolController', () => {
  let controller: RolController;
  let service: {
    create: jest.Mock;
    findAll: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  const mockId = '550e8400-e29b-41d4-a716-446655440000';
  const mockRol: Rol = {
    id_rol: mockId,
    nombre: 'Administrador',
    descripcion: 'Acceso total a la gestión del sistema bibliotecario',
    estado: true,
  };

  beforeEach(async () => {
    service = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolController],
      providers: [
        {
          provide: RolService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<RolController>(RolController);
  });

  it('debe crear un rol delegando en RolService.create', async () => {
    const dto: CreateRolDto = {
      nombre: 'Administrador',
      descripcion: 'Acceso total a la gestión del sistema bibliotecario',
      estado: true,
    };
    service.create.mockResolvedValue(mockRol as never);

    const result = await controller.create(dto);

    expect(service.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockRol);
  });

  it('debe listar todos los roles delegando en RolService.findAll', async () => {
    service.findAll.mockResolvedValue([mockRol] as never);

    const result = await controller.findAll();

    expect(service.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([mockRol]);
  });

  it('debe obtener un rol por ID delegando en RolService.findOne', async () => {
    service.findOne.mockResolvedValue(mockRol as never);

    const result = await controller.findOne(mockId);

    expect(service.findOne).toHaveBeenCalledWith(mockId);
    expect(result).toEqual(mockRol);
  });

  it('debe actualizar un rol delegando en RolService.update', async () => {
    const dto: UpdateRolDto = { nombre: 'Bibliotecario' };
    const updated = { ...mockRol, ...dto };
    service.update.mockResolvedValue(updated as never);

    const result = await controller.update(mockId, dto);

    expect(service.update).toHaveBeenCalledWith(mockId, dto);
    expect(result).toEqual(updated);
  });

  it('debe eliminar un rol delegando en RolService.remove', async () => {
    service.remove.mockResolvedValue(undefined as never);

    await expect(controller.remove(mockId)).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith(mockId);
  });
});
