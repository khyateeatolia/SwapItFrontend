<template>
  <div class="school-selector">
    <label for="school-select" class="school-label">
      <span class="school-icon">🎓</span>
      Select Your School
    </label>
    
    <div class="select-wrapper">
      <select 
        id="school-select"
        v-model="selectedSchool" 
        @change="onSchoolChange"
        class="school-dropdown"
      >
        <option value="">Choose your institution...</option>
        <option value="MIT">MIT - Massachusetts Institute of Technology</option>
        <option value="Wellesley">Wellesley College</option>
        <option value="Harvard">Harvard University</option>
        <option value="Boston University">Boston University</option>
        <option value="Northeastern">Northeastern University</option>
      </select>
    </div>
    
    <div v-if="selectedSchool" class="school-info">
      <p class="domain-info">
        You'll need an <strong>@{{ getSchoolDomain(selectedSchool) }}</strong> email address
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const selectedSchool = ref('');
const emit = defineEmits(['school-selected']);

const schoolDomains: Record<string, string> = {
  'MIT': 'mit.edu',
  'Wellesley': 'wellesley.edu',
  'Harvard': 'harvard.edu',
  'Boston University': 'bu.edu',
  'Northeastern': 'northeastern.edu'
};

function getSchoolDomain(school: string): string {
  return schoolDomains[school] || '';
}

function onSchoolChange() {
  if (selectedSchool.value) {
    emit('school-selected', {
      school: selectedSchool.value,
      domain: getSchoolDomain(selectedSchool.value)
    });
  }
}
</script>

<style scoped>
.school-selector {
  width: 100%;
}

.school-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gray-700);
  margin-bottom: 0.75rem;
}

.school-icon {
  font-size: 1.25rem;
}

.select-wrapper {
  position: relative;
  width: 100%;
}

.school-dropdown {
  width: 100%;
  padding: 0.875rem 2.5rem 0.875rem 1rem;
  font-size: 1rem;
  color: var(--gray-700);
  background-color: var(--white, #fff);
  border: 1px solid var(--gray-300);
  border-radius: var(--radius-md, 0.75rem);
  cursor: pointer;
  appearance: none;
  transition: all 0.2s;
  font-family: inherit;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236B7280' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10l-5 5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
}

.school-dropdown:hover {
  border-color: var(--primary-color, #4F46E5);
}

.school-dropdown:focus {
  outline: none;
  border-color: var(--primary-color, #4F46E5);
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.school-info {
  margin-top: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: #EEF2FF;
  border: 1px solid #C7D2FE;
  border-radius: var(--radius-md, 0.75rem);
}

.domain-info {
  margin: 0;
  font-size: 0.875rem;
  color: var(--gray-700);
}

.domain-info strong {
  color: var(--primary-color, #4F46E5);
  font-weight: 600;
}
</style>
