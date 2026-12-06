<script setup lang="ts">
import { useData, withBase } from 'vitepress'

defineProps<{ screenMenu?: boolean }>()

const { frontmatter, lang } = useData()
</script>

<template>
  <a
    v-if="frontmatter.languageLink"
    class="language-link"
    :class="{ 'language-link--screen': screenMenu }"
    :href="withBase(frontmatter.languageLink)"
    :lang="lang === 'en-US' ? 'ru' : 'en'"
    :hreflang="lang === 'en-US' ? 'ru' : 'en'"
  >{{ lang === 'en-US' ? 'Русский' : 'English' }}</a>
</template>

<style scoped>
.language-link {
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 500;
}

.language-link:hover {
  color: var(--vp-c-brand-1);
}

.language-link--screen {
  display: block;
  border-bottom: 1px solid var(--vp-c-divider);
  padding: 12px 0 11px;
}
</style>
