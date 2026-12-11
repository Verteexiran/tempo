import { apiFetch } from '../client'

describe('API Client', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('maps problem+json to ApiError', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 'bad_request',
          detail: 'Invalid input',
          fieldErrors: { phone: ['Invalid format'] },
        }),
        { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )

    await expect(apiFetch('/test')).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      detail: 'Invalid input',
      fieldErrors: { phone: ['Invalid format'] },
    })
  })

  test('normalizes network failures', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('offline'))
    await expect(apiFetch('/test')).rejects.toMatchObject({
      name: 'NetworkError',
      retryable: true,
    })
  })
})
