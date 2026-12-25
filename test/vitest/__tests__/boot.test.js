import { mount } from '@vue/test-utils'
import axios from 'axios'
import { describe, expect, it } from 'vitest'
import bootAxios, { axios as axiosDoBoot } from '@/boot/axios.js'
import bootI18n, { i18n } from '@/boot/i18n.js'
import mensagens from '@/i18n'

// what Quasar does with a boot file: calls it with the app being created
function montaComBoot (boot, componente) {
  return mount(componente, {
    global: {
      plugins: [{ install: app => boot({ app }) }]
    }
  })
}

describe('boot do axios', () => {
  it('deixa o axios disponível nos componentes como this.$axios', () => {
    const wrapper = montaComBoot(bootAxios, { template: '<div />' })

    expect(wrapper.vm.$axios).toBe(axios)
    expect(axiosDoBoot).toBe(axios)
  })
})

describe('boot do i18n', () => {
  it('registra as traduções em inglês (en-us) e o $t nos componentes', () => {
    const wrapper = montaComBoot(bootI18n, {
      template: '<p>{{ $t("failed") }} / {{ $t("success") }}</p>'
    })

    expect(wrapper.text()).toBe('Action failed / Action was successful')
    expect(i18n.global.locale.value).toBe('en-us')
    expect(i18n.global.fallbackLocale.value).toBe('en-us')
  })

  it('as mensagens ficam em src/i18n, uma pasta por idioma', () => {
    expect(Object.keys(mensagens)).toEqual(['en-us'])
    expect(mensagens['en-us']).toEqual({
      failed: 'Action failed',
      success: 'Action was successful'
    })
  })
})
