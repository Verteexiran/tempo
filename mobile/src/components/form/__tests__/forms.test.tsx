import * as React from 'react'
import { Text as RNText } from 'react-native'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { z } from 'zod'

import {
  FormCheckbox,
  FormPhoneField,
  FormSelect,
  FormTextField,
  useFormSubmit,
  useZodForm,
} from '@/components/form'
import { Button } from '@/components/Button'
import { fa } from '@/i18n/fa'
import { displayNameSchema, iranianMobileSchema } from '@/utils/validators'

const schema = z.object({
  name: displayNameSchema,
  phone: iranianMobileSchema,
  agree: z.boolean().refine((value) => value, { message: fa.errors.invalidInput }),
})
type Values = z.infer<typeof schema>

function Harness({
  submit,
}: {
  submit: (values: Values, signal: AbortSignal) => Promise<unknown>
}) {
  const form = useZodForm<Values>(schema, { name: '', phone: '', agree: false })
  const { onSubmit, status, isBusy } = useFormSubmit(form, submit)
  return (
    <>
      <FormTextField control={form.control} name="name" label="name" testID="name" />
      <FormPhoneField control={form.control} name="phone" label="phone" testID="phone" />
      <FormCheckbox control={form.control} name="agree" label="agree" testID="agree" />
      <Button label="go" onPress={onSubmit} pending={isBusy} testID="submit" />
      <RNText testID="status">{status}</RNText>
    </>
  )
}

async function fillValid() {
  await fireEvent.changeText(screen.getByTestId('name-input'), 'Ali Rezaei')
  await fireEvent.changeText(screen.getByTestId('phone-input'), '۰۹۱۲۱۲۳۴۵۶۷')
  await fireEvent.press(screen.getByTestId('agree'))
}

function statusText(): unknown {
  return screen.getByTestId('status').props.children as unknown
}

describe('form kit', () => {
  test('invalid input never calls submit', async () => {
    const submit = jest.fn(async () => undefined)
    await render(<Harness submit={submit} />)
    await fireEvent.press(screen.getByTestId('submit'))
    await waitFor(() => {
      expect(screen.getAllByText(fa.errors.invalidInput).length).toBe(3)
    })
    expect(submit).not.toHaveBeenCalled()
  })

  test('phone digits normalize and submit receives clean values once', async () => {
    const received: Values[] = []
    await render(
      <Harness
        submit={async (values) => {
          received.push(values)
        }}
      />,
    )
    await fillValid()
    expect(screen.getByDisplayValue('09121234567')).toBeTruthy()
    await fireEvent.press(screen.getByTestId('submit'))
    await waitFor(() => expect(statusText()).toBe('succeeded'))
    expect(received).toEqual([{ name: 'Ali Rezaei', phone: '09121234567', agree: true }])
  })

  test('double press is ignored until success resolves', async () => {
    let resolve: () => void = () => undefined
    const gate = new Promise<void>((res) => {
      resolve = res
    })
    const submit = jest.fn(() => gate)
    await render(<Harness submit={submit} />)
    await fillValid()
    await fireEvent.press(screen.getByTestId('submit'))
    await fireEvent.press(screen.getByTestId('submit'))
    await waitFor(() => expect(statusText()).toBe('pending'))
    expect(submit).toHaveBeenCalledTimes(1)
    await act(async () => {
      resolve()
      await gate
    })
    await waitFor(() => expect(statusText()).toBe('succeeded'))
  })

  test('server fieldErrors mark only the field safely', async () => {
    await render(
      <Harness
        submit={async () => {
          throw { code: 'validation_error', status: 422, fieldErrors: { phone: ['SERVER TEXT'] } }
        }}
      />,
    )
    await fillValid()
    await fireEvent.press(screen.getByTestId('submit'))
    await waitFor(() => expect(statusText()).toBe('failed'))
    expect(screen.getAllByText(fa.errors.invalidInput).length).toBe(1)
    expect(screen.queryByText('SERVER TEXT')).toBeNull()
  })

  test('network failure remains retryable', async () => {
    await render(
      <Harness
        submit={async () => {
          throw { name: 'NetworkError', message: 'offline', retryable: true }
        }}
      />,
    )
    await fillValid()
    await fireEvent.press(screen.getByTestId('submit'))
    await waitFor(() => expect(statusText()).toBe('retryable'))
  })

  test('FormSelect updates value and blocks empty submit', async () => {
    const selectSchema = z.object({
      choice: z.string().refine((value) => value !== '', { message: fa.errors.invalidInput }),
    })
    type SelectValues = z.infer<typeof selectSchema>
    const submit = jest.fn(async () => undefined)
    function SelectHarness() {
      const form = useZodForm<SelectValues>(selectSchema, { choice: '' })
      const { onSubmit } = useFormSubmit(form, submit)
      return (
        <>
          <FormSelect
            control={form.control}
            name="choice"
            label="choice"
            testID="choice"
            options={[
              { value: 'one', label: 'one', testID: 'choice-one' },
              { value: 'two', label: 'two', testID: 'choice-two' },
            ]}
          />
          <Button label="go" onPress={onSubmit} testID="select-submit" />
        </>
      )
    }
    await render(<SelectHarness />)
    await fireEvent.press(screen.getByTestId('select-submit'))
    await waitFor(() => expect(screen.getAllByText(fa.errors.invalidInput).length).toBe(1))
    expect(submit).not.toHaveBeenCalled()
    await fireEvent.press(screen.getByTestId('choice-one'))
    await fireEvent.press(screen.getByTestId('select-submit'))
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1))
  })
})
