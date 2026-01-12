import { PartDefinition } from './types';
import { 
  DoorOpen, 
  Route, 
  BedDouble, 
  Zap, 
  Sprout, 
  Cross, 
  Box, 
  Droplets,
  Sun,
  Package,
  BatteryCharging
} from 'lucide-react';

export const SHELTER_PARTS: PartDefinition[] = [
  {
    type: 'airlock',
    label: 'Airlock Principal',
    width: 4,
    height: 4,
    cost: 500,
    description: 'Entrada segura reforçada.',
    icon: DoorOpen
  },
  {
    type: 'corridor',
    label: 'Corredor',
    width: 2,
    height: 2,
    cost: 50,
    description: 'Conecta salas.',
    icon: Route
  },
  {
    type: 'bunk',
    label: 'Dormitório',
    width: 4,
    height: 4,
    cost: 200,
    description: 'Alojamento para 4 pessoas.',
    icon: BedDouble
  },
  {
    type: 'generator',
    label: 'Gerador Nuclear',
    width: 3,
    height: 3,
    cost: 800,
    description: 'Energia vital.',
    icon: Zap
  },
  {
    type: 'solar',
    label: 'Painel Solar',
    width: 4,
    height: 4,
    cost: 100,
    description: 'Energia renovável. Deve conectar à Airlock.',
    icon: Sun
  },
  {
    type: 'battery',
    label: 'Banco Baterias',
    width: 2,
    height: 2,
    cost: 300,
    description: '+10% estabilidade energética.',
    icon: BatteryCharging
  },
  {
    type: 'water',
    label: 'Tratamento Água',
    width: 3,
    height: 3,
    cost: 400,
    description: 'Purificação de água.',
    icon: Droplets
  },
  {
    type: 'farm',
    label: 'Hidroponia',
    width: 6,
    height: 4,
    cost: 350,
    description: 'Produção de alimentos.',
    icon: Sprout
  },
  {
    type: 'ration_storage',
    label: 'Depósito Rações',
    width: 2,
    height: 2,
    cost: 150,
    description: '+20% Segurança Alimentar.',
    icon: Package
  },
  {
    type: 'medbay',
    label: 'Enfermaria',
    width: 4,
    height: 3,
    cost: 600,
    description: 'Cuidados médicos básicos.',
    icon: Cross
  },
  {
    type: 'storage',
    label: 'Depósito Geral',
    width: 2,
    height: 2,
    cost: 100,
    description: 'Armazenamento de suprimentos.',
    icon: Box
  }
];