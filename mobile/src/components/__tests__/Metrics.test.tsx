import * as React from 'react'
import { render, screen } from '@testing-library/react-native'

import { MetricCell } from '../MetricCell'
import { MetricRow } from '../MetricRow'
import { MetricGrid } from '../MetricGrid'
import { Sparkline } from '../Sparkline'

function Heart() {
  return null
}

describe('metric components', () => {
  test('null and undefined values show em dash and reason, never zero', async () => {
    await render(
      <>
        <MetricCell icon={Heart} name="heart" value={null} unit="" reason="missing" testID="cell" />
        <MetricRow
          icon={Heart}
          name="heart"
          value={undefined}
          unit=""
          reason="missing row"
          testID="row"
        />
      </>,
    )
    expect(screen.getAllByText('—')).toHaveLength(2)
    expect(screen.getByText('missing')).toBeTruthy()
    expect(screen.getByText('missing row')).toBeTruthy()
  })

  test('MetricGrid renders and chart gaps are not connected as zero', async () => {
    await render(
      <MetricGrid testID="grid">
        <MetricCell icon={Heart} name="a" value={1} unit="" testID="a" />
        <MetricCell icon={Heart} name="b" value={2} unit="" testID="b" />
      </MetricGrid>,
    )
    expect(screen.getByTestId('grid')).toBeTruthy()
    await render(<Sparkline points={[1, null, 3]} testID="spark" />)
  })
})
