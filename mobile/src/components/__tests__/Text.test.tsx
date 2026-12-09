import { render } from '@testing-library/react-native'

import { Text } from '@/components/Text'
import { theme, TypographyVariant } from '@/theme/tokens'

const expected: Record<TypographyVariant, { fontFamily: string; color: string }> = {
  h1: { fontFamily: theme.fontFamily[700], color: theme.colors.white },
  hero: { fontFamily: theme.fontFamily[700], color: theme.colors.white },
  title: { fontFamily: theme.fontFamily[700], color: theme.colors.white },
  h2: { fontFamily: theme.fontFamily[700], color: theme.colors.white },
  rowName: { fontFamily: theme.fontFamily[500], color: theme.colors.white },
  body: { fontFamily: theme.fontFamily[500], color: theme.colors.white },
  caption: { fontFamily: theme.fontFamily[400], color: theme.colors.white },
  note: { fontFamily: theme.fontFamily[400], color: theme.colors.white },
  navLabel: { fontFamily: theme.fontFamily[400], color: theme.colors.white },
}

const variants: TypographyVariant[] = [
  'h1',
  'hero',
  'title',
  'h2',
  'rowName',
  'body',
  'caption',
  'note',
  'navLabel',
] as TypographyVariant[]

for (const variant of variants) {
  test(`renders ${variant} variant with the right font family and color`, async () => {
    const { getByTestId } = await render(
      <Text variant={variant} testID="text">
        {String(variant)}
      </Text>,
    )
    const element = getByTestId('text')
    expect(element.props.style.fontFamily).toBe(expected[variant].fontFamily)
    expect(element.props.style.color).toBe(expected[variant].color)
  })
}
