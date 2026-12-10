import { t } from '@/i18n'

test('a valid nested key translates', () => {
  expect(t('common.appName')).toBe('تمپو')
  expect(t('status.pending')).toBe('در انتظار…')
  expect(t('tabs.health')).toBe('سلامت')
})

test('unknown translation keys fail type-check', () => {
  // @ts-expect-error - 'common.doesNotExist' is not a valid key
  void t('common.doesNotExist')
})
