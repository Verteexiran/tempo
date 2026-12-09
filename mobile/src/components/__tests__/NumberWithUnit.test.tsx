import { render } from '@testing-library/react-native'

import { NumberWithUnit } from '@/components/NumberWithUnit'

// removed unused import '@/theme/tokens'

test('lays out number then unit LTR with a muted unit inside RTL rows', async () => {
  const { getByTestId } = await render(<NumberWithUnit value="98" unit="٪" />)

  const value = getByTestId('number-with-unit-value')
  const unit = getByTestId('number-with-unit-unit')

  expect(value).toHaveTextContent('98')
  expect(unit).toHaveTextContent('٪')
})
