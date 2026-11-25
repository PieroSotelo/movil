import { get, patch, post, put } from './api';
import type { Person, PersonInput } from '@/types';
import { decodePerson, decodePeople, decodeVoid } from '@/utils/api-validation';

const PEOPLE_PATH = '/api/person';

export function getPeople(): Promise<Person[]> {
  return get(PEOPLE_PATH, decodePeople);
}

export function createPerson(data: PersonInput): Promise<Person> {
  return post(`${PEOPLE_PATH}/save`, data, decodePerson);
}

export function updatePerson(id: string, data: PersonInput): Promise<Person> {
  return put(`${PEOPLE_PATH}/update/${id}`, data, decodePerson);
}

export function deletePerson(id: string): Promise<void> {
  return patch(`${PEOPLE_PATH}/delete/${id}`, undefined, decodeVoid);
}

export function restorePerson(id: string): Promise<void> {
  return patch(`${PEOPLE_PATH}/restore/${id}`, undefined, decodeVoid);
}
