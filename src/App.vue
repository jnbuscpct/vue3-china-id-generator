<script setup>
import { ref, computed, watch } from 'vue';
import regions from './data/regions.json';
import { generateIDs } from './utils/idGenerator';

const selectedProvince = ref('');
const selectedCity = ref('');
const gender = ref('any');
const age = ref(18);
const count = ref(10);
const generatedIDs = ref([]);
const copiedIndex = ref(-1);

// Parse regions into hierarchy
const provinceOptions = computed(() => {
  const options = [];
  for (const [code, name] of Object.entries(regions)) {
    if (code.endsWith('0000')) {
      options.push({ code, name });
    }
  }
  return options;
});

const cityOptions = computed(() => {
  if (!selectedProvince.value) return [];
  
  const prefix = selectedProvince.value.substring(0, 2);
  const isMunicipality = ['11', '12', '31', '50'].includes(prefix);
  const options = [];
  
  for (const [code, name] of Object.entries(regions)) {
    if (code.startsWith(prefix) && code !== selectedProvince.value) {
      if (isMunicipality) {
        // For municipalities, show 3rd level (Districts) and skip "City Districts" virtual node (ends with 00)
        // Actually, "City Districts" is 110100. Districts are 110101.
        // We want to show 110101, 110102 etc.
        // So we exclude endsWith('00') for municipalities?
        // Wait, 110100 is "市辖区". We don't want to show that if we show districts.
        // But we also don't want to show "County" virtual nodes if they exist.
        // Let's just show everything that is NOT ending in 00 for municipalities.
        if (!code.endsWith('00')) {
           options.push({ code, name });
        }
      } else {
        // For normal provinces, show 2nd level (Cities), which end with 00
        if (code.endsWith('00')) {
           options.push({ code, name });
        }
      }
    }
  }
  return options;
});

// Reset city when province changes
watch(selectedProvince, () => {
  selectedCity.value = '';
});

const generate = () => {
  // Use city if selected, otherwise province, otherwise empty (random)
  const regionCode = selectedCity.value || selectedProvince.value || '';
  
  generatedIDs.value = generateIDs({
    regionCode,
    gender: gender.value === 'any' ? undefined : gender.value,
    age: parseInt(age.value),
    count: parseInt(count.value)
  });
  copiedIndex.value = -1;
};

const copyToClipboard = async (text, index) => {
  try {
    await navigator.clipboard.writeText(text);
    copiedIndex.value = index;
    setTimeout(() => {
      copiedIndex.value = -1;
    }, 2000);
  } catch (err) {
    console.error('Failed to copy:', err);
  }
};
</script>

<template>
  <div class="container">
    <h1>身份证号生成器</h1>
    
    <div class="controls">
      <div class="control-group">
        <label>省份 (Province)</label>
        <select v-model="selectedProvince">
          <option value="">随机 (Random)</option>
          <option v-for="p in provinceOptions" :key="p.code" :value="p.code">
            {{ p.name }}
          </option>
        </select>
      </div>

      <div class="control-group">
        <label>城市 (City)</label>
        <select v-model="selectedCity" :disabled="!selectedProvince">
          <option value="">{{ selectedProvince ? '随机 (Random)' : '请先选择省份' }}</option>
          <option v-for="c in cityOptions" :key="c.code" :value="c.code">
            {{ c.name }}
          </option>
        </select>
      </div>

      <div class="control-group">
        <label>性别 (Gender)</label>
        <select v-model="gender">
          <option value="any">随机 (Random)</option>
          <option value="male">男 (Male)</option>
          <option value="female">女 (Female)</option>
        </select>
      </div>

      <div class="control-group">
        <label>年龄 (Age)</label>
        <input type="number" v-model="age" min="0" max="150">
      </div>

      <div class="control-group">
        <label>数量 (Quantity)</label>
        <input type="number" v-model="count" min="1" max="100">
      </div>
    </div>

    <button @click="generate">生成 (Generate)</button>

    <div class="results" v-if="generatedIDs.length > 0">
      <div class="result-item" v-for="(id, index) in generatedIDs" :key="index">
        <span class="id-number">{{ id }}</span>
        <button class="copy-btn" @click="copyToClipboard(id, index)">
          {{ copiedIndex === index ? '已复制 (Copied)' : '复制 (Copy)' }}
        </button>
      </div>
    </div>

    <footer class="copyright">
      版权所有 (C) 春有百花秋有月，夏有凉风冬有雪 保留所有权利。
    </footer>
  </div>
</template>

<style scoped>
.copyright {
  margin-top: 3rem;
  font-size: 0.9rem;
  color: rgba(22, 22, 22, 0.301);
  font-family: 'Kaiti', 'STKaiti', serif; /* Use a serif/calligraphic font for the poem */
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}
</style>
