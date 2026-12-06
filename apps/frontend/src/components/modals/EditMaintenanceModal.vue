<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { onMounted, type PropType, ref } from "vue";
import MaintenanceForm from "../MaintenanceForm.vue";
import type { IMaintenance, IVehicle } from "@chariot/shared";

const emits = defineEmits<{
  (e: "close"): void;
  (e: "submit", id: string, maintenance: Partial<IMaintenance>): void;
}>();

const props = defineProps({
  maintenance: {
    type: Object as PropType<IMaintenance>,
    required: true,
  },
  vehicles: {
    type: Array as PropType<IVehicle[]>,
    required: true,
  },
});

const form = ref<Partial<IMaintenance>>({} as Partial<IMaintenance>);
const editedId = ref<string>("");
const formRef = ref<InstanceType<typeof MaintenanceForm> | null>(null);

const handleSubmit = async () => {
  if (formRef.value) {
    const isValid = await formRef.value.validateForm();
    if (!isValid) return;
  }
  const rest = { ...form.value };
  delete rest.vehicleId;
  emits("submit", editedId.value, rest);
};

const handleClose = () => {
  emits("close");
};

onMounted(() => {
  form.value = { ...props.maintenance };
  delete form.value.id;
  delete form.value.vehicle;
  delete form.value.userId;
  delete form.value.user;
  form.value.date = new Date(props.maintenance.date);
  editedId.value = props.maintenance.id;
});
</script>

<template>
  <div class="modal-header">
    <Icon
      icon="bi:pencil-square"
      class="fs-4 me-3 text-primary"
    />
    <h5 class="modal-title mb-0">
      Edit maintenance
    </h5>
    <button
      type="button"
      class="btn-close"
      @click="handleClose"
    />
  </div>
  <div class="modal-body">
    <MaintenanceForm
      ref="formRef"
      v-model="form"
      :vehicles="props.vehicles"
      :is-edit="true"
    />
  </div>
  <div class="modal-footer">
    <button
      type="button"
      class="btn btn-outline-secondary btn-sm"
      @click="handleClose"
    >
      Cancel
    </button>
    <button
      type="submit"
      class="btn btn-success btn-sm"
      @click="handleSubmit"
    >
      <Icon
        icon="bi:check-circle"
        class="me-1"
      />
      Apply
    </button>
  </div>
</template>
