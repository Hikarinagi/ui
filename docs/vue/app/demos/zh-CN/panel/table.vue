<script setup lang="ts">
  import {
    Panel,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@hina-ui/vue'

  const releases = [
    { version: '1.7.16', date: '10 月 19 日', changes: 3 },
    { version: '1.7.15', date: '10 月 18 日', changes: 5 },
    { version: '1.7.14', date: '10 月 17 日', changes: 2 },
  ]
</script>

<template>
  <Panel title="版本" :count="releases.length" :padded="false" class="w-96">
    <Table variant="secondary">
      <TableHeader>
        <TableRow>
          <TableHead>版本号</TableHead>
          <TableHead>日期</TableHead>
          <TableHead align="end">改动</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="release in releases" :key="release.version">
          <TableCell>{{ release.version }}</TableCell>
          <TableCell>{{ release.date }}</TableCell>
          <TableCell align="end">{{ release.changes }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </Panel>
</template>
