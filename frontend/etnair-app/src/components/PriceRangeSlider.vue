<template>
  <div class="double-slider-container">
    <div class="slider-track" :style="trackStyle"></div>
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      v-model.number="localMin"
      @input="updateMin"
      class="slider-input min-slider"
      :style="{ zIndex: localMin >= max - 50 ? 3 : 2 }"
    />
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      v-model.number="localMax"
      @input="updateMax"
      class="slider-input max-slider"
      :style="{ zIndex: localMax <= min + 50 ? 3 : 2 }"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  min: { type: Number, default: 0 },
  max: { type: Number, default: 500 },
  step: { type: Number, default: 5 },
  modelMin: { type: Number, required: true },
  modelMax: { type: Number, required: true },
});

const emit = defineEmits(['update:modelMin', 'update:modelMax']);

const localMin = ref(props.modelMin);
const localMax = ref(props.modelMax);

watch(() => props.modelMin, (newVal) => {
  localMin.value = newVal;
});

watch(() => props.modelMax, (newVal) => {
  localMax.value = newVal;
});

const trackStyle = computed(() => {
  const minPercent = ((localMin.value - props.min) / (props.max - props.min)) * 100;
  const maxPercent = ((localMax.value - props.min) / (props.max - props.min)) * 100;
  return {
    left: `${minPercent}%`,
    right: `${100 - maxPercent}%`,
  };
});

function updateMin() {
  if (localMin.value > localMax.value) {
    localMin.value = localMax.value;
  }
  emit('update:modelMin', localMin.value);
}

function updateMax() {
  if (localMax.value < localMin.value) {
    localMax.value = localMin.value;
  }
  emit('update:modelMax', localMax.value);
}
</script>

<style scoped>
.double-slider-container {
  position: relative;
  width: 100%;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  margin: 1.5rem 0;
}

.slider-track {
  position: absolute;
  height: 100%;
  background: #7c3aed;
  border-radius: 3px;
  z-index: 1;
}

.slider-input {
  position: absolute;
  width: 100%;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  pointer-events: none;
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
  z-index: 2;
}

.slider-input::-webkit-slider-thumb {
  pointer-events: auto;
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #7c3aed;
  border: 2px solid #ffffff;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.slider-input::-moz-range-thumb {
  pointer-events: auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #7c3aed;
  border: 2px solid #ffffff;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
