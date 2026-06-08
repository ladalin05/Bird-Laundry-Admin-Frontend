<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useVModel } from '@vueuse/core'
import { Loader2, X, Layers, ChevronDown, MapPin, Building2 } from 'lucide-vue-next'
import { Label } from '@/components/ui/label'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Province { id: number; name: string; alt_name: string | null; feature: any }
interface District { id: number; province_id: number; name: string; feature: any }
interface Commune  { id: number; district_id: number; province_id: number; name: string; feature: any }

export interface ZoneFormData {
  id?:         string
  zone_name:   string
  province_id: number | null
  district_id: number | null
  commune_ids: number[]
  status:      number
}

// ─── Props / Emits ────────────────────────────────────────────────────────────

const props = defineProps<{ modelValue: ZoneFormData }>()
const emit  = defineEmits<{ (e: 'update:modelValue', value: ZoneFormData): void }>()
const form  = useVModel(props, 'modelValue', emit, { deep: true })

// ─── Map refs ─────────────────────────────────────────────────────────────────

const mapEl          = ref<HTMLDivElement | null>(null)
const loading        = ref(true)
const loadError      = ref('')
const hoveredCommune = ref('')

let map: any          = null
let L: any            = null
let communeLayer: any = null
const featureLayerMap: Record<number, any> = {}

// ─── GeoJSON data ─────────────────────────────────────────────────────────────

const allProvinces = ref<Province[]>([])
const allDistricts = ref<District[]>([])
const allCommunes  = ref<Commune[]>([])

const selectedProvince = ref<Province | null>(null)
const selectedDistrict = ref<District | null>(null)

// ─── Map styles ───────────────────────────────────────────────────────────────

const S = {
  commune:         { color: '#64748b', weight: 1,   fillOpacity: 0.06, fillColor: '#94a3b8' },
  communeHover:    { color: '#2563eb', weight: 2,   fillOpacity: 0.22, fillColor: '#60a5fa' },
  communeSelected: { color: '#0d9488', weight: 2,   fillOpacity: 0.45, fillColor: '#14b8a6' },
}

// ─── Filtered lists ───────────────────────────────────────────────────────────

const filteredDistricts = computed(() =>
  selectedProvince.value
    ? allDistricts.value.filter(d => d.province_id === selectedProvince.value!.id)
    : []
)

const filteredCommunes = computed(() =>
  selectedDistrict.value
    ? allCommunes.value.filter(c => c.district_id === selectedDistrict.value!.id)
    : []
)

const selectedCommuneList = computed(() =>
  form.value.commune_ids
    .map(cid => allCommunes.value.find(c => c.id === cid))
    .filter(Boolean) as Commune[]
)

// ─── Init Leaflet + load GeoJSON ──────────────────────────────────────────────

onMounted(async () => {
  if (!document.querySelector('link[href*="leaflet"]')) {
    const link = document.createElement('link')
    link.rel  = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)
  }

  if (!(window as any).L) {
    await new Promise<void>((res, rej) => {
      const s = document.createElement('script')
      s.src     = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      s.onload  = () => res()
      s.onerror = () => rej(new Error('Failed to load Leaflet'))
      document.head.appendChild(s)
    })
  }

  L   = (window as any).L
  await nextTick()

  map = L.map(mapEl.value!, { zoomControl: true }).setView([12.5, 104.9], 7)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors', maxZoom: 19,
  }).addTo(map)

  try {
    const [pRes, dRes, cRes] = await Promise.all([
      fetch('/geojson/province.json').then(r => { if (!r.ok) throw new Error(`province.json ${r.status}`); return r.json() }),
      fetch('/geojson/district.json').then(r => { if (!r.ok) throw new Error(`district.json ${r.status}`); return r.json() }),
      fetch('/geojson/commune.json').then(r  => { if (!r.ok) throw new Error(`commune.json ${r.status}`);  return r.json() }),
    ])

    allProvinces.value = (pRes.features as any[])
      .map((f: any) => ({
        id:       Number(f.properties.adm1_id),
        name:     f.properties.adm1_name     as string,
        alt_name: (f.properties.adm1_name_en ?? f.properties.alt_name ?? null) as string | null,
        feature:  f,
      }))
      .filter(p => p.name && !isNaN(p.id))
      .sort((a, b) => a.name.localeCompare(b.name))

    allDistricts.value = (dRes.features as any[])
      .map((f: any) => ({
        id:          Number(f.properties.adm2_id),
        province_id: Number(f.properties.adm1_id),
        name:        f.properties.adm2_name as string,
        feature:     f,
      }))
      .filter(d => d.name && !isNaN(d.id) && !isNaN(d.province_id))
      .sort((a, b) => a.name.localeCompare(b.name))

    allCommunes.value = (cRes.features as any[])
      .map((f: any) => {
        const cid = Number(f.properties.adm3_id)
        f._cid = cid
        return {
          id:          cid,
          district_id: Number(f.properties.adm2_id),
          province_id: Number(f.properties.adm1_id),
          name:        f.properties.adm3_name as string,
          feature:     f,
        }
      })
      .filter(c => c.name && !isNaN(c.id) && !isNaN(c.district_id) && !isNaN(c.province_id))

    if (form.value.province_id) {
      selectedProvince.value = allProvinces.value.find(p => p.id === form.value.province_id) ?? null
    }
    if (form.value.district_id) {
      selectedDistrict.value = allDistricts.value.find(d => d.id === form.value.district_id) ?? null
    }

  } catch (e: any) {
    loadError.value = e?.message ?? 'Unknown error loading GeoJSON'
  }

  loading.value = false
})

onUnmounted(() => map?.remove())

// ─── Watch province ───────────────────────────────────────────────────────────

watch(selectedProvince, (p) => {
  if (p?.id !== form.value.province_id) {
    selectedDistrict.value = null
    form.value.district_id = null
    form.value.commune_ids = []
    removeCommuneLayer()
  }

  form.value.province_id = p?.id ?? null

  if (!p || !map) return
  const feats = allDistricts.value.filter(d => d.province_id === p.id).map(d => d.feature)
  if (feats.length) {
    map.fitBounds(
      L.geoJSON({ type: 'FeatureCollection', features: feats }).getBounds(),
      { padding: [30, 30] }
    )
  }
})

// ─── Watch district → draw commune polygons on map ───────────────────────────

watch(selectedDistrict, (d) => {
  if (d?.id !== form.value.district_id) {
    form.value.commune_ids = []
    removeCommuneLayer()
  }

  form.value.district_id = d?.id ?? null

  if (!d || !map) return

  map.fitBounds(L.geoJSON(d.feature).getBounds(), { padding: [25, 25] })

  const communes = allCommunes.value.filter(c => c.district_id === d.id)
  if (!communes.length) return

  communeLayer = L.geoJSON(
    { type: 'FeatureCollection', features: communes.map(c => c.feature) },
    {
      style: (feature: any) =>
        form.value.commune_ids.includes(feature._cid) ? S.communeSelected : S.commune,

      onEachFeature: (feature: any, layer: any) => {
        const cid = feature._cid as number
        featureLayerMap[cid] = layer

        layer.on('mouseover', () => {
          hoveredCommune.value = communes.find(c => c.id === cid)?.name ?? ''
          if (!form.value.commune_ids.includes(cid)) layer.setStyle(S.communeHover)
        })
        layer.on('mouseout', () => {
          hoveredCommune.value = ''
          if (!form.value.commune_ids.includes(cid)) layer.setStyle(S.commune)
        })
        layer.on('click', (e: any) => {
          L.DomEvent.stopPropagation(e)
          toggleCommune(cid)
        })
      },
    }
  ).addTo(map)

  form.value.commune_ids.forEach(cid => {
    featureLayerMap[cid]?.setStyle(S.communeSelected)
  })
})

function removeCommuneLayer() {
  if (communeLayer) { map?.removeLayer(communeLayer); communeLayer = null }
  Object.keys(featureLayerMap).forEach(k => delete featureLayerMap[Number(k)])
}

// ─── Commune toggle ───────────────────────────────────────────────────────────

function toggleCommune(cid: number) {
  const ids = form.value.commune_ids
  const idx = ids.indexOf(cid)
  if (idx >= 0) {
    ids.splice(idx, 1)
    featureLayerMap[cid]?.setStyle(S.commune)
  } else {
    ids.push(cid)
    featureLayerMap[cid]?.setStyle(S.communeSelected)
  }
}

function removeCommune(cid: number) {
  const idx = form.value.commune_ids.indexOf(cid)
  if (idx >= 0) form.value.commune_ids.splice(idx, 1)
  featureLayerMap[cid]?.setStyle(S.commune)
}

function selectAll() {
  filteredCommunes.value.forEach(c => {
    if (!form.value.commune_ids.includes(c.id)) form.value.commune_ids.push(c.id)
    featureLayerMap[c.id]?.setStyle(S.communeSelected)
  })
}

function clearAll() {
  form.value.commune_ids.forEach(cid => featureLayerMap[cid]?.setStyle(S.commune))
  form.value.commune_ids = []
}
</script>

<template>
  <div class="flex h-[620px] w-full overflow-hidden rounded-xl border border-slate-200">

    <!-- ── Sidebar ─────────────────────────────────────────────────────────── -->
    <aside class="w-72 flex-shrink-0 flex flex-col bg-white border-r border-slate-200 overflow-hidden">

      <!-- Header -->
      <div class="px-4 py-3 border-b border-slate-100 flex items-center gap-2.5">
        <div class="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0">
          <Layers class="w-3.5 h-3.5 text-indigo-500" />
        </div>
        <div>
          <p class="text-xs font-semibold text-slate-700">Zone Map Selector</p>
          <p class="text-[10px] text-slate-400">Pick province → district → communes</p>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto px-4 py-4 space-y-4">

        <!-- Loading -->
        <div v-if="loading" class="flex items-center gap-2 text-xs text-slate-400 py-8 justify-center">
          <Loader2 class="w-3.5 h-3.5 animate-spin" /> Loading map data…
        </div>

        <!-- Error -->
        <div v-if="loadError" class="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-600">
          <p class="font-semibold mb-1">Failed to load files</p>
          <p class="text-red-400 font-mono text-[10px] leading-5">
            public/geojson/province.json<br/>
            public/geojson/district.json<br/>
            public/geojson/commune.json
          </p>
        </div>

        <template v-if="!loading && !loadError">

          <!-- Zone Name -->
          <div class="space-y-1.5">
            <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Zone Name <span class="text-red-500">*</span>
            </Label>
            <input
              v-model="form.zone_name"
              type="text"
              placeholder="e.g. Phnom Penh North Zone"
              class="w-full h-9 px-3 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 transition-colors placeholder:text-slate-300"
            />
          </div>

          <!-- Status -->
          <div class="space-y-1.5">
            <Label class="text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Status <span class="text-red-500">*</span>
            </Label>
            <div class="flex gap-2">
              <button
                v-for="opt in [{ label: 'Active', value: 1 }, { label: 'Inactive', value: 0 }]"
                :key="opt.value"
                type="button"
                @click="form.status = opt.value"
                :class="[
                  'flex-1 h-9 rounded-xl text-sm font-medium border transition-all',
                  form.status === opt.value
                    ? opt.value === 1
                      ? 'bg-teal-50 border-teal-300 text-teal-700 shadow-sm'
                      : 'bg-red-50 border-red-300 text-red-600 shadow-sm'
                    : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-500'
                ]"
              >
                <span class="flex items-center justify-center gap-1.5">
                  <span
                    :class="[
                      'w-1.5 h-1.5 rounded-full',
                      form.status === opt.value
                        ? opt.value === 1 ? 'bg-teal-500' : 'bg-red-400'
                        : 'bg-slate-300'
                    ]"
                  />
                  {{ opt.label }}
                </span>
              </button>
            </div>
          </div>

          <!-- ① Province -->
          <div class="space-y-1.5">
            <label class="flex items-center gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <span class="w-4 h-4 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[9px] font-bold flex-shrink-0">1</span>
              Province
            </label>
            <div class="relative">
              <select
                :value="selectedProvince?.id ?? ''"
                @change="selectedProvince = allProvinces.find(p => p.id === Number(($event.target as HTMLSelectElement).value)) ?? null"
                class="w-full h-9 pl-3 pr-8 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-300 transition-colors"
              >
                <option value="">Select province…</option>
                <option v-for="p in allProvinces" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
              <ChevronDown class="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div v-if="selectedProvince" class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 border border-indigo-100">
              <MapPin class="w-3 h-3 text-indigo-400 flex-shrink-0" />
              <div class="flex-1 min-w-0">
                <span class="text-xs text-indigo-700 font-medium truncate block">{{ selectedProvince.name }}</span>
                <span class="text-[10px] text-indigo-400">ID: {{ selectedProvince.id }}</span>
              </div>
              <button type="button" @click="selectedProvince = null" class="text-indigo-300 hover:text-indigo-500 transition-colors">
                <X class="w-3 h-3" />
              </button>
            </div>
          </div>

          <!-- ② District -->
          <div class="space-y-1.5">
            <label class="flex items-center gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <span :class="['w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0',
                selectedProvince ? 'bg-cyan-100 text-cyan-600' : 'bg-slate-100 text-slate-400']">2</span>
              District
            </label>
            <div class="relative">
              <select
                :value="selectedDistrict?.id ?? ''"
                @change="selectedDistrict = filteredDistricts.find(d => d.id === Number(($event.target as HTMLSelectElement).value)) ?? null"
                :disabled="!selectedProvince"
                class="w-full h-9 pl-3 pr-8 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-cyan-400/30 focus:border-cyan-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <option value="">{{ selectedProvince ? 'Select district…' : 'Select province first' }}</option>
                <option v-for="d in filteredDistricts" :key="d.id" :value="d.id">{{ d.name }}</option>
              </select>
              <ChevronDown class="w-3 h-3 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div v-if="selectedDistrict" class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-50 border border-cyan-100">
              <Building2 class="w-3 h-3 text-cyan-400 flex-shrink-0" />
              <div class="flex-1 min-w-0">
                <span class="text-xs text-cyan-700 font-medium truncate block">{{ selectedDistrict.name }}</span>
                <span class="text-[10px] text-cyan-400">ID: {{ selectedDistrict.id }}</span>
              </div>
              <button type="button" @click="selectedDistrict = null" class="text-cyan-300 hover:text-cyan-500 transition-colors">
                <X class="w-3 h-3" />
              </button>
            </div>
          </div>

          <!-- ③ Communes -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="flex items-center gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <span :class="['w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0',
                  selectedDistrict ? 'bg-teal-100 text-teal-600' : 'bg-slate-100 text-slate-400']">3</span>
                Communes
                <span v-if="selectedDistrict" class="normal-case font-normal text-slate-400">
                  {{ form.commune_ids.length }}/{{ filteredCommunes.length }}
                </span>
              </label>
              <div v-if="selectedDistrict && filteredCommunes.length" class="flex gap-2">
                <button type="button" @click="selectAll" class="text-[11px] text-teal-600 hover:underline font-medium">All</button>
                <button type="button" @click="clearAll"  class="text-[11px] text-slate-400 hover:underline">Clear</button>
              </div>
            </div>

            <!-- Empty hints -->
            <div v-if="!selectedDistrict"
              class="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-4 text-center">
              <p class="text-[11px] text-slate-400">Select a district to see communes on the map</p>
            </div>
            <div v-else-if="form.commune_ids.length === 0"
              class="rounded-xl border border-dashed border-teal-200 bg-teal-50/50 px-4 py-3 text-center">
              <p class="text-[11px] text-teal-600 font-medium">Click commune polygons on the map</p>
              <p class="text-[11px] text-teal-400 mt-0.5">Hover to preview · click to select</p>
            </div>

            <!-- Selected commune tags -->
            <div v-if="selectedCommuneList.length > 0"
              class="rounded-xl border border-teal-100 bg-teal-50/40 p-2 flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
              <span
                v-for="c in selectedCommuneList" :key="c.id"
                class="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full bg-white border border-teal-200 text-teal-800 text-[11px] font-medium shadow-sm"
              >
                {{ c.name }}
                <button
                  type="button"
                  @click="removeCommune(c.id)"
                  class="w-3.5 h-3.5 rounded-full bg-teal-100 hover:bg-teal-200 flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <X class="w-2 h-2 text-teal-600" />
                </button>
              </span>
            </div>
          </div>

        </template>
      </div>
    </aside>

    <!-- ── Map ────────────────────────────────────────────────────────────── -->
    <div class="flex-1 relative">
      <div ref="mapEl" class="w-full h-full" />

      <!-- Hovered commune label -->
      <Transition
        enter-active-class="transition-all duration-150"
        enter-from-class="opacity-0 -translate-y-1"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-100"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="hoveredCommune"
          class="absolute top-3 left-1/2 -translate-x-1/2 bg-white/96 backdrop-blur-sm border border-slate-200 rounded-full px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-md pointer-events-none z-[1000]"
        >
          {{ hoveredCommune }}
        </div>
      </Transition>

      <!-- Bottom hint -->
      <div class="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none z-[1000]">
        <div v-if="!selectedDistrict"
          class="flex items-center gap-2 px-4 py-2 rounded-full text-xs bg-white/90 backdrop-blur-sm border border-slate-200 text-slate-500 shadow-sm">
          Select a province and district to start
        </div>
        <div v-else
          class="flex items-center gap-2 px-4 py-2 rounded-full text-xs bg-teal-50/95 backdrop-blur-sm border border-teal-200 text-teal-700 font-medium shadow-sm">
          <span class="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse flex-shrink-0" />
          Click commune polygons to select · {{ form.commune_ids.length }} selected
        </div>
      </div>
    </div>

  </div>
</template>