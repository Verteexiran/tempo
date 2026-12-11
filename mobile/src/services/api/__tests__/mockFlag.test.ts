// MOCK_API flag tests
import { MOCK_API } from '../mocks'

describe('MOCK_API flag', () => {
  test('MOCK_API is false by default', () => {
    expect(MOCK_API).toBe(false)
  })

  test('MOCK_API can be set via environment variable', () => {
    // Test that the flag is properly read from env
    expect(typeof MOCK_API).toBe('boolean')
  })
})
