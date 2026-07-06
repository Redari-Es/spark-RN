import { RitualType } from '../types';

export const RITUAL_TYPE_CONFIG: Record<RitualType, {
  label: string;
  icon: string;
  color: string;
  lightColor: string;
}> = {
  knowledge: {
    label: '知识',
    icon: '📚',
    color: '#4A90D9',
    lightColor: '#E8F0FE',
  },
  creation: {
    label: '创造',
    icon: '✨',
    color: '#E8913A',
    lightColor: '#FFF3E8',
  },
  record: {
    label: '记录',
    icon: '📝',
    color: '#5DBE8C',
    lightColor: '#E8F8F0',
  },
  thinking: {
    label: '思考',
    icon: '🤔',
    color: '#9B6DD1',
    lightColor: '#F3E8FF',
  },
};

export const COLORS = {
  primary: '#1A1A1A',
  secondary: '#666666',
  tertiary: '#999999',
  background: '#FFFFFF',
  surface: '#F5F5F5',
  border: '#E5E5E5',
};
