import * as React from 'react'

import { Card } from './Card'
import { Divider } from './Divider'

interface GroupProps {
  children: React.ReactNode
  testID?: string
}

export function Group({ children, testID }: GroupProps) {
  const items = React.Children.toArray(children)
  const elements: React.ReactNode[] = []
  items.forEach((child, index) => {
    if (index > 0) {
      elements.push(<Divider key={`group-divider-${index}`} />)
    }
    elements.push(child)
  })
  return <Card testID={testID}>{elements}</Card>
}
