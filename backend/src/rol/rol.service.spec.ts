import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreateRolDto } from './dto/create-rol.dto';
import { UpdateRolDto } from './dto/update-rol.dto';
import { Rol } from './entities/rol.entity';
import { RolService } from './rol.service';

type MockRolRepository = {
  create: jest.Mock;
  save: jest.Mock;
  find: jest.Mock;
  findOneBy: jest.Mock;
  remove: jest.Mock;
};

describe('RolService', () => {
  let service: RolService;
  let repo: MockRolRepository;

  const mockId = '550e8400-e29b-41d4-a716-446655440000';

  const mockRol: Rol = {
    id_rol: mockId,
    nombre: 'Administrador',
    descripcion: 'Acceso total a la gestión del sistema bibliotecario',
    estado: true,
  };

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOneBy: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        {
          provide: getRepositoryToken(Rol),
          useValue: repo,
        },
      ],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  // CREATE

  it('C01: crea y guarda un rol correctamente', async () => {
    // ARRANGE
    const createDto: CreateRolDto = {
      nombre: 'Administrador',
      descripcion: 'Acceso total a la gestión del sistema bibliotecario',
      estado: true,
    };
    repo.create.mockReturnValue(mockRol);
    repo.save.mockResolvedValue(mockRol as never);

    // ACT
    const result = await service.create(createDto);

    // ASSERT
    expect(repo.create).toHaveBeenCalledTimes(1);
    expect(repo.create).toHaveBeenCalledWith(createDto);
    expect(repo.save).toHaveBeenCalledTimes(1);
    expect(repo.save).toHaveBeenCalledWith(mockRol);
    expect(result).toEqual(mockRol);
  });

  it('C02: propaga el error si save falla al crear un rol (ej. nombre duplicado)', async () => {
    // ARRANGE
    const createDto: CreateRolDto = {
      nombre: 'Administrador',
      estado: true,
    };
    const dbError = new Error('duplicate key value violates unique constraint');
    repo.create.mockReturnValue(mockRol);
    repo.save.mockRejectedValue(dbError as never);

    // ACT & ASSERT
    await expect(service.create(createDto)).rejects.toThrow(
      'duplicate key value violates unique constraint',
    );
    expect(repo.create).toHaveBeenCalledWith(createDto);
    expect(repo.save).toHaveBeenCalledWith(mockRol);
  });

  // FIND ALL

  it('C03: retorna el listado completo de roles registrados', async () => {
    // ARRANGE
    const rolesList: Rol[] = [
      mockRol,
      {
        ...mockRol,
        id_rol: '660e8400-e29b-41d4-a716-446655440001',
        nombre: 'Bibliotecario',
        descripcion: 'Gestiona préstamos y devoluciones',
      },
    ];
    repo.find.mockResolvedValue(rolesList as never);

    // ACT
    const result = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual(rolesList);
    expect(result).toHaveLength(2);
  });

  it('C04: retorna un arreglo vacío cuando no existen roles registrados', async () => {
    // ARRANGE
    repo.find.mockResolvedValue([] as never);

    // ACT
    const result = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  // FIND ONE

  it('C05: retorna un rol cuando el UUID existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(mockRol as never);

    // ACT
    const result = await service.findOne(mockId);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledTimes(1);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: mockId });
    expect(result).toEqual(mockRol);
  });

  it('C06: lanza NotFoundException cuando el UUID no existe', async () => {
    // ARRANGE
    const nonExistentId = '00000000-0000-0000-0000-000000000000';
    repo.findOneBy.mockResolvedValue(null as never);

    // ACT & ASSERT
    await expect(service.findOne(nonExistentId)).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.findOne(nonExistentId)).rejects.toThrow(
      `Rol with ID ${nonExistentId} not found`,
    );
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: nonExistentId });
  });

  // UPDATE

  it('C07: actualiza y guarda los cambios de un rol existente', async () => {
    // ARRANGE
    const updateDto: UpdateRolDto = {
      descripcion: 'Administra usuarios, roles y catálogo',
      estado: false,
    };
    const existingRol: Rol = { ...mockRol };
    const updatedRol: Rol = { ...mockRol, ...updateDto };

    repo.findOneBy.mockResolvedValue(existingRol as never);
    repo.save.mockResolvedValue(updatedRol as never);

    // ACT
    const result = await service.update(mockId, updateDto);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledTimes(1);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: mockId });
    expect(repo.save).toHaveBeenCalledTimes(1);
    expect(repo.save).toHaveBeenCalledWith(updatedRol);
    expect(result.descripcion).toBe('Administra usuarios, roles y catálogo');
    expect(result.estado).toBe(false);
  });

  it('C08: lanza NotFoundException al intentar actualizar un rol inexistente y no llama a save', async () => {
    // ARRANGE
    const nonExistentId = '00000000-0000-0000-0000-000000000000';
    const updateDto: UpdateRolDto = { nombre: 'Inexistente' };
    repo.findOneBy.mockResolvedValue(null as never);

    // ACT & ASSERT
    await expect(service.update(nonExistentId, updateDto)).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: nonExistentId });
    expect(repo.save).not.toHaveBeenCalled();
  });

  // REMOVE

  it('C09: elimina un rol existente correctamente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(mockRol as never);
    repo.remove.mockResolvedValue(mockRol as never);

    // ACT
    await expect(service.remove(mockId)).resolves.toBeUndefined();

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledTimes(1);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: mockId });
    expect(repo.remove).toHaveBeenCalledTimes(1);
    expect(repo.remove).toHaveBeenCalledWith(mockRol);
  });

  it('C10: lanza NotFoundException al intentar eliminar un rol inexistente y no llama a remove', async () => {
    // ARRANGE
    const nonExistentId = '00000000-0000-0000-0000-000000000000';
    repo.findOneBy.mockResolvedValue(null as never);

    // ACT & ASSERT
    await expect(service.remove(nonExistentId)).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: nonExistentId });
    expect(repo.remove).not.toHaveBeenCalled();
  });
});
