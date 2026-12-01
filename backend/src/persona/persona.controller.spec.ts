import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';
import { Persona } from './entities/persona.entity';
import { PersonaController } from './persona.controller';
import { PersonaService } from './persona.service';

describe('PersonaController', () => {
  let controller: PersonaController;
  let service: {
    create: jest.Mock;
    findAll: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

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
    service = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PersonaController],
      providers: [
        {
          provide: PersonaService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<PersonaController>(PersonaController);
  });

  it('debe crear una persona delegando en PersonaService.create', async () => {
    const dto: CreatePersonaDto = {
      nombres: 'Marcos David',
      apellidos: 'Escobar Vela',
      identificacion: '1723456789',
      correo: 'marcos.escobar@espe.edu.ec',
      telefono: '0991234567',
      estado: true,
    };
    service.create.mockResolvedValue(mockPersona as never);

    const result = await controller.create(dto);

    expect(service.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockPersona);
  });

  it('debe listar todas las personas delegando en PersonaService.findAll', async () => {
    service.findAll.mockResolvedValue([mockPersona] as never);

    const result = await controller.findAll();

    expect(service.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([mockPersona]);
  });

  it('debe obtener una persona por ID delegando en PersonaService.findOne', async () => {
    service.findOne.mockResolvedValue(mockPersona as never);

    const result = await controller.findOne(mockId);

    expect(service.findOne).toHaveBeenCalledWith(mockId);
    expect(result).toEqual(mockPersona);
  });

  it('debe actualizar una persona delegando en PersonaService.update', async () => {
    const dto: UpdatePersonaDto = { nombres: 'Marcos' };
    const updated = { ...mockPersona, ...dto };
    service.update.mockResolvedValue(updated as never);

    const result = await controller.update(mockId, dto);

    expect(service.update).toHaveBeenCalledWith(mockId, dto);
    expect(result).toEqual(updated);
  });

  it('debe eliminar una persona delegando en PersonaService.remove', async () => {
    service.remove.mockResolvedValue(undefined as never);

    await expect(controller.remove(mockId)).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith(mockId);
  });
});
