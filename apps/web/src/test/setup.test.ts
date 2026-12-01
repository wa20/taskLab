import { expect, test } from 'vitest'

test('provides a DOM for web tests', () => {
  expect(document.body).toBeInTheDocument()
})
