import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';
import { Persona } from './entities/persona.entity';
import { PersonaService } from './persona.service';

type MockPersonaRepository = {
  create: jest.Mock;
  save: jest.Mock;
  find: jest.Mock;
  findOneBy: jest.Mock;
  remove: jest.Mock;
};

describe('PersonaService', () => {
  let service: PersonaService;
  let repo: MockPersonaRepository;

  const mockId = '550e8400-e29b-41d4-a716-446655440000';

  const mockPersona: Persona = {
    id_persona: mockId,
    nombres: 'Marcos David',
    apellidos: 'Escobar Vela',
    identificacion: '1723456789',
    correo: 'marcos.escobar@espe.edu.ec',
    telefono: '0991234567',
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
        PersonaService,
        {
          provide: getRepositoryToken(Persona),
          useValue: repo,
        },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  // CREATE

  it('C01: crea y guarda una persona correctamente', async () => {
    // ARRANGE
    const createDto: CreatePersonaDto = {
      nombres: 'Marcos David',
      apellidos: 'Escobar Vela',
      identificacion: '1723456789',
      correo: 'marcos.escobar@espe.edu.ec',
      telefono: '0991234567',
      estado: true,
    };
    repo.create.mockReturnValue(mockPersona);
    repo.save.mockResolvedValue(mockPersona as never);

    // ACT
    const result = await service.create(createDto);

    // ASSERT
    expect(repo.create).toHaveBeenCalledTimes(1);
    expect(repo.create).toHaveBeenCalledWith(createDto);
    expect(repo.save).toHaveBeenCalledTimes(1);
    expect(repo.save).toHaveBeenCalledWith(mockPersona);
    expect(result).toEqual(mockPersona);
  });

  it('C02: propaga el error si save falla al crear una persona (ej. identificación duplicada)', async () => {
    // ARRANGE
    const createDto: CreatePersonaDto = {
      nombres: 'Keila',
      apellidos: 'Sangucho',
      identificacion: '1723456789',
      correo: 'keila@ejemplo.com',
      estado: true,
    };
    const dbError = new Error('duplicate key value violates unique constraint');
    repo.create.mockReturnValue(mockPersona);
    repo.save.mockRejectedValue(dbError as never);

    // ACT & ASSERT
    await expect(service.create(createDto)).rejects.toThrow(
      'duplicate key value violates unique constraint',
    );
    expect(repo.create).toHaveBeenCalledWith(createDto);
    expect(repo.save).toHaveBeenCalledWith(mockPersona);
  });

  // FIND ALL

  it('C03: retorna el listado completo de personas registradas', async () => {
    // ARRANGE
    const personasList: Persona[] = [
      mockPersona,
      {
        ...mockPersona,
        id_persona: '660e8400-e29b-41d4-a716-446655440001',
        nombres: 'Keila',
        identificacion: '1798765432',
      },
    ];
    repo.find.mockResolvedValue(personasList as never);

    // ACT
    const result = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual(personasList);
    expect(result).toHaveLength(3);
  });

  it('C04: retorna un arreglo vacío cuando no existen personas registradas', async () => {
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

  it('C05: retorna una persona cuando el UUID existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(mockPersona as never);

    // ACT
    const result = await service.findOne(mockId);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledTimes(1);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: mockId });
    expect(result).toEqual(mockPersona);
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
      `Persona with ID ${nonExistentId} not found`,
    );
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: nonExistentId });
  });

  // UPDATE

  it('C07: actualiza y guarda los cambios de una persona existente', async () => {
    // ARRANGE
    const updateDto: UpdatePersonaDto = {
      correo: 'nuevo.correo@espe.edu.ec',
      telefono: '0987654321',
    };
    const existingPersona: Persona = { ...mockPersona };
    const updatedPersona: Persona = { ...mockPersona, ...updateDto };

    repo.findOneBy.mockResolvedValue(existingPersona as never);
    repo.save.mockResolvedValue(updatedPersona as never);

    // ACT
    const result = await service.update(mockId, updateDto);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledTimes(1);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: mockId });
    expect(repo.save).toHaveBeenCalledTimes(1);
    expect(repo.save).toHaveBeenCalledWith(updatedPersona);
    expect(result.correo).toBe('nuevo.correo@espe.edu.ec');
    expect(result.telefono).toBe('0987654321');
  });

  it('C08: lanza NotFoundException al intentar actualizar una persona inexistente y no llama a save', async () => {
    // ARRANGE
    const nonExistentId = '00000000-0000-0000-0000-000000000000';
    const updateDto: UpdatePersonaDto = { nombres: 'Inexistente' };
    repo.findOneBy.mockResolvedValue(null as never);

    // ACT & ASSERT
    await expect(service.update(nonExistentId, updateDto)).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: nonExistentId });
    expect(repo.save).not.toHaveBeenCalled();
  });

  // REMOVE

  it('C09: elimina una persona existente correctamente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(mockPersona as never);
    repo.remove.mockResolvedValue(mockPersona as never);

    // ACT
    await expect(service.remove(mockId)).resolves.toBeUndefined();

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledTimes(1);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: mockId });
    expect(repo.remove).toHaveBeenCalledTimes(1);
    expect(repo.remove).toHaveBeenCalledWith(mockPersona);
  });

  it('C10: lanza NotFoundException al intentar eliminar una persona inexistente y no llama a remove', async () => {
    // ARRANGE
    const nonExistentId = '00000000-0000-0000-0000-000000000000';
    repo.findOneBy.mockResolvedValue(null as never);

    // ACT & ASSERT
    await expect(service.remove(nonExistentId)).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: nonExistentId });
    expect(repo.remove).not.toHaveBeenCalled();
  });
});
