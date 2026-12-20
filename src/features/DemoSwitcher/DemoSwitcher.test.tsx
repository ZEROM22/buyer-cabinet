import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { DemoSwitcher } from './DemoSwitcher'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

it('the phone list selects a state', () => {
  const onSelect = vi.fn()
  render(<DemoSwitcher current="invoiced" onSelect={onSelect} />)
  const select = screen.getByRole('combobox', { name: 'Демо-состояние' })
  expect(select).toHaveValue('invoiced')
  fireEvent.change(select, { target: { value: 'shipped' } })
  expect(onSelect).toHaveBeenCalledWith('shipped')
})

it('links to the other version in the same state', () => {
  vi.stubEnv('VITE_OTHER_VERSION_URL', '/buyer-cabinet/with-api/')
  render(<DemoSwitcher current="assembling" onSelect={() => {}} />)
  const source = screen.getByRole('group', { name: 'Источник данных' })
  expect(source.querySelector('[aria-current]')).toHaveTextContent('Файл')
  expect(screen.getByRole('link', { name: 'API' })).toHaveAttribute('href', '/buyer-cabinet/with-api/?state=assembling')
})

it('only names the source when there is no other version', () => {
  render(<DemoSwitcher current="assembling" onSelect={() => {}} />)
  expect(screen.queryByRole('link', { name: 'API' })).toBeNull()
})
