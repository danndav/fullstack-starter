'use client';

import { Button } from '@/components/ui/button';
import { Form, Input, Textarea } from '@/components/ui/form';
import { useNotifications } from '@/components/ui/notifications';

import { createNoteInputSchema, useCreateNote } from '../api/create-note';

export const CreateNote = () => {
  const { addNotification } = useNotifications();
  const createNote = useCreateNote();

  return (
    <Form
      schema={createNoteInputSchema}
      options={{ defaultValues: { title: '', body: '' } }}
      onSubmit={(values, { reset }) =>
        createNote.mutate(
          { data: values },
          {
            onSuccess: () => {
              reset();
              addNotification({ type: 'success', title: 'Note saved' });
            },
          },
        )
      }
      className="rounded-lg border border-border p-4"
    >
      {({ register, formState }) => (
        <>
          <Input label="Title" error={formState.errors.title} registration={register('title')} />
          <Textarea
            label="Note"
            rows={3}
            error={formState.errors.body}
            registration={register('body')}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={createNote.isPending}>
              Add note
            </Button>
          </div>
        </>
      )}
    </Form>
  );
};
