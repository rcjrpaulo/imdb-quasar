import { installQuasarPlugin } from '@quasar/quasar-app-extension-testing-unit-vitest'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import DetalhesFilme from '@/components/DetalhesFilme.vue'

installQuasarPlugin()

const filme = {
  id: 11,
  title: 'Guerra nas Estrelas',
  overview: 'Uma princesa, um fazendeiro e um contrabandista contra o Império.'
}

describe('cartão de detalhes do filme', () => {
  it('mostra o título e a sinopse do filme', () => {
    const wrapper = mount(DetalhesFilme, { props: { filme } })

    expect(wrapper.find('.text-h6').text()).toBe('Guerra nas Estrelas')
    expect(wrapper.text()).toContain(filme.overview)
  })

  it('tem um botão de fechar que explica o que faz ao passar o mouse', async () => {
    const wrapper = mount(DetalhesFilme, { props: { filme }, attachTo: document.body })

    const fechar = wrapper.find('button')
    expect(fechar.text()).toBe('close') // nome do ícone
    fechar.element.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))

    await vi.waitFor(() => {
      expect(document.body.querySelector('.q-tooltip').textContent).toBe('Close')
    })
  })
})
