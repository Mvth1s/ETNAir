import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import RoomCard from '../../src/components/RoomCard.vue'

// Mock vue-router useRouter
vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }) }))

const toggleSpy = vi.fn()
// Mock favorites store with accessible spy
vi.mock('../../src/stores/favorites', () => ({
  useFavoritesStore: () => ({
    isFavorite: () => false,
    toggleFavorite: toggleSpy
  })
}))

describe('RoomCard', () => {
  const room = {
    id: '42',
    title: 'Charmant appartement',
    city: 'Paris',
    country: 'France',
    price: 120,
    averageRate: 4.5,
    reviewCount: 12
  }

  it('affiche les informations principales', () => {
    const wrapper = mount(RoomCard, { props: { room } })

    expect(wrapper.text()).toContain('Charmant appartement')
    expect(wrapper.text()).toContain('Paris')
    expect(wrapper.text()).toContain('€')
  })

  it('clique sur le bouton favoris appelle toggleFavorite', async () => {
    toggleSpy.mockClear()
    const wrapper = mount(RoomCard, { props: { room } })
    await wrapper.find('.favorite-button').trigger('click')

    expect(toggleSpy).toHaveBeenCalledWith('42', room)
  })
})
