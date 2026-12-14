<script setup lang="ts">
defineProps<{
  name:
    | "previous"
    | "next"
    | "play"
    | "pause"
    | "wifi"
    | "battery"
    | "search"
    | "toggles"
    | "bars"
    | "folder"
    | "globe"
    | "mail"
    | "chat"
    | "terminal"
    | "gear"
    | "heart"
    | "check"
    | "arrow-right"
    | "arrow-down";
}>();
</script>

<template>
  <svg
    class="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="name === 'previous'">
      <path d="M18 6.5v11L9.5 12z" fill="currentColor" />
      <path d="M6.5 6v12" />
    </template>
    <template v-else-if="name === 'next'">
      <path d="M6 6.5v11l8.5-5.5z" fill="currentColor" />
      <path d="M17.5 6v12" />
    </template>
    <path v-else-if="name === 'play'" d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
    <template v-else-if="name === 'pause'">
      <rect x="7" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.8" y="5.5" width="3.2" height="13" rx="1" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'wifi'">
      <path d="M3.5 9.5a12 12 0 0 1 17 0" />
      <path d="M6.5 12.5a7.8 7.8 0 0 1 11 0" />
      <path d="M9.5 15.5a3.6 3.6 0 0 1 5 0" />
      <circle cx="12" cy="18.3" r="0.9" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'battery'">
      <rect x="2.5" y="7.5" width="17" height="9" rx="2.5" />
      <rect x="4.5" y="9.5" width="10" height="5" rx="1" fill="currentColor" stroke="none" />
      <path d="M21.5 10.5v3" />
    </template>
    <template v-else-if="name === 'search'">
      <circle cx="10.5" cy="10.5" r="5.5" />
      <path d="m15 15 4.5 4.5" />
    </template>
    <template v-else-if="name === 'toggles'">
      <rect x="3.5" y="5" width="17" height="6" rx="3" />
      <circle cx="17.5" cy="8" r="1.6" fill="currentColor" stroke="none" />
      <rect x="3.5" y="13" width="17" height="6" rx="3" />
      <circle cx="6.5" cy="16" r="1.6" fill="currentColor" stroke="none" />
    </template>
    <template v-else-if="name === 'bars'">
      <rect x="4.5" y="11" width="2.6" height="8" rx="1.3" fill="currentColor" stroke="none" />
      <rect x="8.7" y="5" width="2.6" height="14" rx="1.3" fill="currentColor" stroke="none" />
      <rect x="12.9" y="8.5" width="2.6" height="10.5" rx="1.3" fill="currentColor" stroke="none" />
      <rect x="17.1" y="13" width="2.6" height="6" rx="1.3" fill="currentColor" stroke="none" />
    </template>
    <path
      v-else-if="name === 'folder'"
      d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"
    />
    <template v-else-if="name === 'globe'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5s1.2-6.1 3.8-8.5" />
    </template>
    <template v-else-if="name === 'mail'">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7 7.5 6 7.5-6" />
    </template>
    <path
      v-else-if="name === 'chat'"
      d="M4 11.5c0-4 3.6-7 8-7s8 3 8 7-3.6 7-8 7c-1 0-2-.15-2.9-.45L5 19.5l1.2-3.4A6.6 6.6 0 0 1 4 11.5z"
    />
    <template v-else-if="name === 'terminal'">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="m7.5 9.5 3 2.5-3 2.5M12.5 15h4" />
    </template>
    <template v-else-if="name === 'gear'">
      <circle cx="12" cy="12" r="3" />
      <path
        d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6"
      />
    </template>
    <path
      v-else-if="name === 'heart'"
      d="M12 19.5s-7.5-4.4-7.5-10a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10-7.5 10z"
    />
    <path v-else-if="name === 'check'" d="m5.5 12.5 4 4 9-9" />
    <path v-else-if="name === 'arrow-right'" d="M5 12h14m-5-5 5 5-5 5" />
    <path v-else-if="name === 'arrow-down'" d="M12 5v14m-5-5 5 5 5-5" />
  </svg>
</template>

<style scoped>
.icon {
  display: block;
  width: 1em;
  height: 1em;
  flex: none;
}
</style>
