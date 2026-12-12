import { useController, type Control, type FieldValues, type Path } from 'react-hook-form'

export function useFieldBinding<TValues extends FieldValues>(
  control: Control<TValues>,
  name: Path<TValues>,
) {
  const { field, fieldState } = useController({ control, name })
  const raw: unknown = field.value
  const message = fieldState.error?.message
  return {
    text: typeof raw === 'string' ? raw : '',
    checked: raw === true,
    error: typeof message === 'string' && message !== '' ? message : undefined,
    onChangeText: (text: string) => field.onChange(text),
    onChangeChecked: (next: boolean) => field.onChange(next),
  }
}
