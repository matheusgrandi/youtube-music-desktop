<script setup lang="ts">
import { onMounted } from "vue";
import { installers, RELEASES } from "../lib/platform";
import { links, loadRelease, version } from "../lib/release";

onMounted(loadRelease);
</script>

<template>
  <ul class="dl-list">
    <li v-for="p in installers" :key="p.key"><a :href="links[p.key]">{{ p.label }}</a></li>
    <li><a :href="RELEASES">All downloads and release notes{{ version ? ` (${version})` : "" }}</a></li>
  </ul>
</template>
