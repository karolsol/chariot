import { defineStore } from "pinia";
import { ref, markRaw, type Component } from "vue";

export const useModalStore = defineStore("modal", () => {
  const activeModal = ref<Component | null>(null);
  const modalProps = ref<Record<string, unknown>>({});
  const modalFunctions = ref<Record<string, (...args: never[]) => unknown>>({});

  type ModalPayload = {
    props?: Record<string, unknown>;
    functions?: Record<string, (...args: never[]) => unknown>;
  };

  function open(component: Component, payload: ModalPayload): void {
    activeModal.value = markRaw(component);
    modalProps.value = payload.props || {};
    modalFunctions.value = payload.functions || {};
  }

  function close(): void {
    activeModal.value = null;
    modalProps.value = {};
  }

  return { activeModal, modalProps, modalFunctions, open, close };
});
