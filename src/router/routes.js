
const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MyLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/Index.vue') }
    ]
  },

  // Always leave this as last one
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/Error404.vue')
  }
]

export default routes
