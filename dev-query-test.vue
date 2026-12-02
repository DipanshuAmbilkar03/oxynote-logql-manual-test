<script setup lang="ts">
import { TimeRangePreset } from "~/utils/time-range"

const query = ref("")
const { setEditable } = useEditorMeta()

onMounted(() => setEditable(true))
</script>

<template>
	<div class="mx-auto max-w-3xl p-8">
		<h1 class="mb-2 text-xl font-semibold">LogQL completion manual test</h1>
		<p class="mb-6 text-sm text-muted-foreground">
			Real QueryEditor · stubbed Loki data source
		</p>
		<ClientOnly>
			<EditorBlocksConfigModalUtilsQueryEditor
				v-model="query"
				data-source-id="ds1"
				:time-range="TimeRangePreset.Last5Minutes"
			/>
		</ClientOnly>
	</div>
</template>
