// TEMPO: FormSelect component tests
import * as React from 'react'
import { render, fireEvent, screen, waitFor } from '@testing-library/react-native'
import { z } from 'zod'

import { FormSelect } from '@/components/form/FormSelect'
import { useZodForm, useFormSubmit } from '@/components/form'
import { Button } from '@/components/Button'

const schema = z.object({
  choice: z.string().refine((value) => value !== '', { message: 'فیلد الزامی است' }),
})

type Values = z.infer<typeof schema>

function SelectHarness({
  options,
  testID = 'choice',
}: {
  options: ReadonlyArray<{ value: string; label: string; testID?: string }>
  testID?: string
}) {
  const form = useZodForm<Values>(schema, { choice: '' })
  const { onSubmit } = useFormSubmit(form, async () => undefined)
  return (
    <>
      <FormSelect
        control={form.control}
        name="choice"
        label="choice"
        testID={testID}
        options={options}
      />
      <Button label="go" onPress={onSubmit} testID="submit" />
    </>
  )
}

describe('FormSelect', () => {
  test('renders label and options testIDs', async () => {
    const options = [
      { value: 'one', label: 'one', testID: 'choice-one' },
      { value: 'two', label: 'two', testID: 'choice-two' },
    ]
    await render(<SelectHarness options={options} testID="choice" />)

    expect(screen.getByTestId('choice-label')).toBeDefined()
    expect(screen.getByTestId('choice-one')).toBeDefined()
    expect(screen.getByTestId('choice-two')).toBeDefined()
  })

  test('selecting an option then submitting calls submit once', async () => {
    const submit = jest.fn(async () => undefined)
    const options = [
      { value: 'one', label: 'one', testID: 'choice-one' },
      { value: 'two', label: 'two', testID: 'choice-two' },
    ]

    function HarnessWithSubmit() {
      const form = useZodForm<Values>(schema, { choice: '' })
      const { onSubmit } = useFormSubmit(form, submit)
      return (
        <>
          <FormSelect
            control={form.control}
            name="choice"
            label="choice"
            testID="choice"
            options={options}
          />
          <Button label="go" onPress={onSubmit} testID="submit" />
        </>
      )
    }

    await render(<HarnessWithSubmit />)
    await fireEvent.press(screen.getByTestId('choice-one'))
    await fireEvent.press(screen.getByTestId('submit'))
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1))
  })

  test('empty submit shows field error and does not call submit', async () => {
    const submit = jest.fn(async () => undefined)
    const options = [{ value: 'one', label: 'one', testID: 'choice-one' }]

    function HarnessWithSubmit() {
      const form = useZodForm<Values>(schema, { choice: '' })
      const { onSubmit } = useFormSubmit(form, submit)
      return (
        <>
          <FormSelect
            control={form.control}
            name="choice"
            label="choice"
            testID="choice"
            options={options}
          />
          <Button label="go" onPress={onSubmit} testID="submit" />
        </>
      )
    }

    await render(<HarnessWithSubmit />)
    await fireEvent.press(screen.getByTestId('submit'))
    expect(submit).not.toHaveBeenCalled()
    expect(screen.getByTestId('choice-error')).toBeDefined()
  })
})
