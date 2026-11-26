import { useCallback, useState } from 'react';
import {
  createPerson,
  deletePerson,
  restorePerson as restorePersonRecord,
  updatePerson,
} from '@/services/people.service';
import type { Person, PersonInput } from '@/types';

export function usePersonActions() {
  const [saving, setSaving] = useState(false);

  const savePerson = useCallback(async (
    values: Record<string, string>,
    editing: Person | null,
  ): Promise<Person> => {
    const cleanName = values.name.trim();
    const cleanLastName = values.lastName.trim();
    const payload: PersonInput = {
      ubigeoCode: values.ubigeoCode.trim(),
      name: cleanName,
      lastName: cleanLastName,
      documentType: values.documentType.trim(),
      documentNumber: values.documentNumber.trim(),
      phone: values.phone?.trim() || null,
      email: values.email?.trim() || null,
      role: values.role.trim(),
      street: values.street?.trim() || null,
    };
    if (values.password) payload.password = values.password;

    setSaving(true);
    try {
      return editing
        ? await updatePerson(editing.id, payload)
        : await createPerson(payload);
    } finally {
      setSaving(false);
    }
  }, []);

  const removePerson = useCallback((id: string) => deletePerson(id), []);
  const restorePerson = useCallback((id: string) => restorePersonRecord(id), []);

  return { saving, savePerson, removePerson, restorePerson };
}
